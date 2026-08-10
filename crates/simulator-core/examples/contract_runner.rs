use serde_json::{json, Value};
use simulator_core::{Engine, Gate, GateId, GateKind, Logic, Netlist, NodeId};
use std::{env, fs};

fn kind(value: &str) -> GateKind {
    match value {
        "AND" => GateKind::And,
        "OR" => GateKind::Or,
        "NOT" => GateKind::Not,
        "XOR" => GateKind::Xor,
        "XNOR" => GateKind::Xnor,
        "INPUT" => GateKind::Input,
        "OUTPUT" => GateKind::Output,
        "BUF" => GateKind::Buf,
        other => panic!("unsupported executable gate {other}"),
    }
}

fn main() {
    let path = env::args().nth(1).expect("contract vector path");
    let document: Value = serde_json::from_str(&fs::read_to_string(path).expect("read vectors"))
        .expect("parse vectors");
    let mut results = serde_json::Map::new();
    for vector in document["vectors"].as_array().expect("vectors") {
        if vector["support"]["rust"] != "executable" {
            continue;
        }
        let raw = &vector["netlist"];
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
                drive: raw_gate
                    .get("drive")
                    .and_then(Value::as_str)
                    .and_then(|value| value.chars().next())
                    .and_then(Logic::from_char),
            });
        }
        let mut engine = Engine::new(netlist);
        let mut result = None;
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
                    "settle" => result = Some(engine.settle()),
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
                "oscillation": result.oscillation
            }),
        );
    }
    println!("{}", Value::Object(results));
}
