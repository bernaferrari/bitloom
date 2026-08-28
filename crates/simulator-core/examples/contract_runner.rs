use serde_json::{json, Value};
use simulator_core::{Engine, Gate, GateId, GateKind, Logic, Netlist, NodeId};
use std::{
    collections::{BTreeMap, BTreeSet},
    env, fs,
};

fn kind(value: &str) -> GateKind {
    match value {
        "AND" => GateKind::And,
        "OR" => GateKind::Or,
        "NOT" => GateKind::Not,
        "XOR" => GateKind::Xor,
        "XNOR" => GateKind::Xnor,
        "NAND" => GateKind::Nand,
        "NOR" => GateKind::Nor,
        "MUX2" => GateKind::Mux2,
        "INPUT" => GateKind::Input,
        "OUTPUT" => GateKind::Output,
        "BUF" => GateKind::Buf,
        "DFF" => GateKind::Dff,
        "TFF" => GateKind::Tff,
        "JKFF" => GateKind::Jkff,
        "LATCH" => GateKind::Latch,
        "ROM4" => GateKind::Rom4,
        "RAM8" => GateKind::Ram8,
        other => panic!("unsupported executable gate {other}"),
    }
}

fn step_json(result: &simulator_core::StepResult) -> Value {
    json!({
        "values": result.values,
        "deltas": result.deltas,
        "oscillation": result.oscillation,
        "timePs": result.time_ps,
        "transitions": result.transitions.iter().map(|transition| json!({
            "timePs": transition.time_ps,
            "gateId": transition.gate_id,
            "node": transition.node,
            "value": transition.value
        })).collect::<Vec<_>>()
    })
}

fn elaborate_hierarchy(ir: &Value) -> Value {
    fn visit(
        modules: &serde_json::Map<String, Value>,
        module_name: &str,
        path: &str,
        external: &BTreeMap<String, String>,
        nodes: &mut BTreeSet<String>,
        gates: &mut Vec<Value>,
    ) {
        let module = modules.get(module_name).expect("hierarchy module");
        let mut port_nodes = BTreeMap::new();
        if let Some(ports) = module.get("ports").and_then(Value::as_object) {
            for (port, node) in ports {
                if let Some(mapped) = external.get(port) {
                    port_nodes.insert(node.as_str().expect("port node").to_owned(), mapped.clone());
                }
            }
        }
        let resolve = |node: &str| {
            port_nodes
                .get(node)
                .cloned()
                .unwrap_or_else(|| format!("{path}.{node}"))
        };
        for node in module["nodes"].as_array().expect("module nodes") {
            nodes.insert(resolve(node.as_str().expect("node")));
        }
        for raw_gate in module["gates"].as_array().expect("module gates") {
            let mut gate = raw_gate.as_object().expect("gate").clone();
            let local_id = gate["id"].as_str().expect("gate id");
            gate.insert("id".into(), Value::String(format!("{path}/{local_id}")));
            gate.insert(
                "inputs".into(),
                Value::Array(
                    gate["inputs"]
                        .as_array()
                        .expect("inputs")
                        .iter()
                        .map(|node| Value::String(resolve(node.as_str().expect("input"))))
                        .collect(),
                ),
            );
            gate.insert(
                "output".into(),
                Value::String(resolve(gate["output"].as_str().expect("output"))),
            );
            gates.push(Value::Object(gate));
        }
        if let Some(instances) = module.get("instances").and_then(Value::as_array) {
            for instance in instances {
                let mut connections = BTreeMap::new();
                for (port, node) in instance["connections"].as_object().expect("connections") {
                    connections.insert(
                        port.clone(),
                        resolve(node.as_str().expect("connection node")),
                    );
                }
                let instance_id = instance["id"].as_str().expect("instance id");
                visit(
                    modules,
                    instance["module"].as_str().expect("instance module"),
                    &format!("{path}/{instance_id}"),
                    &connections,
                    nodes,
                    gates,
                );
            }
        }
    }

    assert_eq!(ir["version"], "hierarchical-netlist-v1");
    let modules = ir["modules"].as_object().expect("modules");
    let top = ir["top"].as_str().expect("top module");
    let mut nodes = BTreeSet::new();
    let mut gates = Vec::new();
    visit(modules, top, top, &BTreeMap::new(), &mut nodes, &mut gates);
    json!({ "nodes": nodes, "gates": gates })
}

fn main() {
    let path = env::args().nth(1).expect("contract vector path");
    let document: Value = serde_json::from_str(&fs::read_to_string(path).expect("read vectors"))
        .expect("parse vectors");
    assert_eq!(document["contract"], "SimulationContractV1");
    assert_eq!(document["signalModel"], "scalar-four-state");
    let mut results = serde_json::Map::new();
    for vector in document["vectors"].as_array().expect("vectors") {
        if vector["support"]["rust"] != "executable" {
            continue;
        }
        let elaborated = vector.get("hierarchicalIr").map(elaborate_hierarchy);
        let raw = elaborated.as_ref().unwrap_or(&vector["netlist"]);
        let mut netlist = Netlist::new();
        for node in raw["nodes"].as_array().expect("nodes") {
            netlist.ensure_node(node.as_str().expect("node"));
        }
        for raw_gate in raw["gates"].as_array().expect("gates") {
            netlist.add_gate(Gate {
                id: GateId(raw_gate["id"].as_str().expect("gate id").into()),
                kind: kind(raw_gate["kind"].as_str().expect("gate kind")),
                inputs: raw_gate["inputs"]
                    .as_array()
                    .expect("inputs")
                    .iter()
                    .map(|node| NodeId(node.as_str().expect("input").into()))
                    .collect(),
                output: NodeId(raw_gate["output"].as_str().expect("output").into()),
                extra_outputs: raw_gate
                    .get("outputs")
                    .and_then(Value::as_array)
                    .map(|nodes| {
                        nodes
                            .iter()
                            .map(|node| NodeId(node.as_str().expect("extra output").into()))
                            .collect()
                    })
                    .unwrap_or_default(),
                drive: raw_gate
                    .get("drive")
                    .and_then(Value::as_str)
                    .and_then(|value| value.chars().next())
                    .and_then(Logic::from_char),
                contents: raw_gate
                    .get("contents")
                    .and_then(Value::as_str)
                    .map(str::to_owned),
            });
        }
        let mut engine = Engine::new(netlist);
        for raw_gate in raw["gates"].as_array().expect("gates") {
            if let Some(delay_ps) = raw_gate.get("delayPs").and_then(Value::as_u64) {
                engine.set_gate_delay(raw_gate["id"].as_str().expect("gate id"), delay_ps);
            }
        }
        let mut result = None;
        let mut checkpoints = Vec::new();
        if let Some(actions) = vector.get("actions").and_then(Value::as_array) {
            for action in actions {
                match action["type"].as_str().expect("action type") {
                    "preload" => {
                        let value = action["value"]
                            .as_str()
                            .and_then(|value| value.chars().next())
                            .and_then(Logic::from_char)
                            .expect("preload value");
                        engine.preload_node(action["node"].as_str().expect("preload node"), value);
                    }
                    "setInput" => {
                        let value = action["value"]
                            .as_str()
                            .and_then(|value| value.chars().next())
                            .and_then(Logic::from_char)
                            .expect("input value");
                        engine
                            .set_input(action["gateId"].as_str().expect("gate id"), value)
                            .expect("set input");
                    }
                    "scheduleInput" => {
                        let value = action["value"]
                            .as_str()
                            .and_then(|value| value.chars().next())
                            .and_then(Logic::from_char)
                            .expect("scheduled input value");
                        engine
                            .schedule_input(
                                action["gateId"].as_str().expect("gate id"),
                                value,
                                action["timePs"].as_u64().expect("scheduled time"),
                            )
                            .expect("schedule input");
                    }
                    "settle" => {
                        result = Some(engine.settle());
                        checkpoints.push(step_json(result.as_ref().expect("settle result")));
                    }
                    "settleTimed" => {
                        let default_delay_ps = vector
                            .get("options")
                            .and_then(|options| options.get("defaultDelayPs"))
                            .and_then(Value::as_u64)
                            .unwrap_or(0);
                        result = Some(engine.settle_timed(default_delay_ps));
                        checkpoints.push(step_json(result.as_ref().expect("timed settle result")));
                    }
                    other => panic!("unsupported executable action {other}"),
                }
            }
        }
        let result = result.unwrap_or_else(|| engine.settle());
        results.insert(
            vector["id"].as_str().expect("id").into(),
            json!({
                "values": result.values,
                "deltas": result.deltas,
                "oscillation": result.oscillation,
                "timePs": result.time_ps,
                "checkpoints": checkpoints
            }),
        );
    }
    println!("{}", Value::Object(results));
}
