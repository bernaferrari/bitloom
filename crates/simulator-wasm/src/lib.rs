//! WASM API for the clean-room simulator.

use simulator_core::{
    demo_and2, demo_not_chain, elaborate_packed_netlist_v2, Engine, Gate, GateId, GateKind,
    HierarchicalPackedNetlistV2, Logic, Netlist, NodeId, PackedEngineV2, PackedLogic,
    PackedTimedEngineV2, StepResult,
};
use wasm_bindgen::prelude::*;

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct WebNetlist {
    gates: Vec<WebGate>,
    nodes: Vec<String>,
}

#[wasm_bindgen]
pub struct PackedSimEngine {
    inner: PackedEngineV2,
}

#[wasm_bindgen]
impl PackedSimEngine {
    #[wasm_bindgen(js_name = fromNetlistJson)]
    pub fn from_netlist_json(json: &str) -> Result<PackedSimEngine, JsError> {
        let hierarchy: HierarchicalPackedNetlistV2 =
            serde_json::from_str(json).map_err(|error| JsError::new(&error.to_string()))?;
        let flat = elaborate_packed_netlist_v2(&hierarchy).map_err(|error| JsError::new(&error))?;
        Ok(PackedSimEngine {
            inner: PackedEngineV2::new(flat).map_err(|error| JsError::new(&error))?,
        })
    }

    #[wasm_bindgen(js_name = setInputJson)]
    pub fn set_input_json(&mut self, gate_id: &str, value_json: &str) -> Result<(), JsError> {
        let value: PackedLogic =
            serde_json::from_str(value_json).map_err(|error| JsError::new(&error.to_string()))?;
        self.inner
            .set_input(gate_id, value)
            .map_err(|error| JsError::new(&error))
    }

    #[wasm_bindgen(js_name = settleJson)]
    pub fn settle_json(&mut self) -> Result<String, JsError> {
        let result = self.inner.settle().map_err(|error| JsError::new(&error))?;
        serde_json::to_string(&result).map_err(|error| JsError::new(&error.to_string()))
    }
}

#[wasm_bindgen]
pub struct PackedTimedSimEngine {
    inner: PackedTimedEngineV2,
}

#[wasm_bindgen]
impl PackedTimedSimEngine {
    #[wasm_bindgen(js_name = fromNetlistJson)]
    pub fn from_netlist_json(
        json: &str,
        default_delay_ps: u64,
    ) -> Result<PackedTimedSimEngine, JsError> {
        let hierarchy: HierarchicalPackedNetlistV2 =
            serde_json::from_str(json).map_err(|error| JsError::new(&error.to_string()))?;
        let flat = elaborate_packed_netlist_v2(&hierarchy).map_err(|error| JsError::new(&error))?;
        Ok(PackedTimedSimEngine {
            inner: PackedTimedEngineV2::new(flat, default_delay_ps)
                .map_err(|error| JsError::new(&error))?,
        })
    }

    #[wasm_bindgen(js_name = scheduleInputJson)]
    pub fn schedule_input_json(
        &mut self,
        gate_id: &str,
        value_json: &str,
        time_ps: u64,
    ) -> Result<(), JsError> {
        let value: PackedLogic =
            serde_json::from_str(value_json).map_err(|error| JsError::new(&error.to_string()))?;
        self.inner
            .schedule_input(gate_id, value, time_ps)
            .map_err(|error| JsError::new(&error))
    }

    #[wasm_bindgen(js_name = settleTimedJson)]
    pub fn settle_timed_json(&mut self) -> Result<String, JsError> {
        let result = self
            .inner
            .settle_timed()
            .map_err(|error| JsError::new(&error))?;
        serde_json::to_string(&result).map_err(|error| JsError::new(&error.to_string()))
    }
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct WebGate {
    id: String,
    kind: GateKind,
    inputs: Vec<String>,
    output: String,
    drive: Option<String>,
    delay_ps: Option<u64>,
    /// ROM4 contents: four 0/1 chars; omitted keeps the 1010 default table.
    contents: Option<String>,
}

#[wasm_bindgen(start)]
pub fn init() {
    console_error_panic_hook::set_once();
}

/// Opaque engine handle for JS.
#[wasm_bindgen]
pub struct SimEngine {
    inner: Engine,
}

#[wasm_bindgen]
impl SimEngine {
    #[wasm_bindgen(constructor)]
    pub fn new_empty() -> SimEngine {
        SimEngine {
            inner: Engine::new(Netlist::new()),
        }
    }

    #[wasm_bindgen(js_name = fromDemoNot)]
    pub fn from_demo_not() -> SimEngine {
        SimEngine {
            inner: Engine::new(demo_not_chain()),
        }
    }

    #[wasm_bindgen(js_name = fromDemoAnd)]
    pub fn from_demo_and() -> SimEngine {
        SimEngine {
            inner: Engine::new(demo_and2()),
        }
    }

    /// Build engine from JSON netlist.
    #[wasm_bindgen(js_name = fromNetlistJson)]
    pub fn from_netlist_json(json: &str) -> Result<SimEngine, JsError> {
        let web: WebNetlist =
            serde_json::from_str(json).map_err(|e| JsError::new(&e.to_string()))?;
        let mut netlist = Netlist::new();
        for node in web.nodes {
            netlist.ensure_node(node);
        }
        let delays = web
            .gates
            .iter()
            .filter_map(|gate| gate.delay_ps.map(|delay| (gate.id.clone(), delay)))
            .collect::<Vec<_>>();
        for gate in web.gates {
            let drive = gate
                .drive
                .as_deref()
                .and_then(|value| value.chars().next())
                .and_then(Logic::from_char);
            netlist.add_gate(Gate {
                id: GateId(gate.id),
                kind: gate.kind,
                inputs: gate.inputs.into_iter().map(NodeId).collect(),
                output: NodeId(gate.output),
                drive,
                extra_outputs: Vec::new(),
                contents: gate.contents,
            });
        }
        let mut inner = Engine::new(netlist);
        for (gate_id, delay) in delays {
            inner.set_gate_delay(&gate_id, delay);
        }
        Ok(SimEngine { inner })
    }

    /// Set input gate drive: value is '0'|'1'|'X'|'Z'
    #[wasm_bindgen(js_name = setInput)]
    pub fn set_input(&mut self, gate_id: &str, value: &str) -> Result<(), JsError> {
        let ch = value
            .chars()
            .next()
            .ok_or_else(|| JsError::new("empty value"))?;
        let logic = Logic::from_char(ch).ok_or_else(|| JsError::new("invalid logic char"))?;
        self.inner
            .set_input(gate_id, logic)
            .map_err(|e| JsError::new(&e.message))
    }

    /// Settle delta cycles; returns JSON StepResult.
    pub fn settle(&mut self) -> Result<JsValue, JsError> {
        let r: StepResult = self.inner.settle();
        serde_wasm_bindgen::to_value(&r).map_err(|e| JsError::new(&e.to_string()))
    }

    #[wasm_bindgen(js_name = settleTimed)]
    pub fn settle_timed(&mut self, default_delay_ps: u64) -> Result<JsValue, JsError> {
        let result = self.inner.settle_timed(default_delay_ps);
        serde_wasm_bindgen::to_value(&result).map_err(|error| JsError::new(&error.to_string()))
    }

    /// Read node value as char string.
    #[wasm_bindgen(js_name = getNode)]
    pub fn get_node(&self, node: &str) -> String {
        self.inner.get(node).as_char().to_string()
    }

    /// All values as JSON object map.
    #[wasm_bindgen(js_name = valuesJson)]
    pub fn values_json(&self) -> Result<String, JsError> {
        serde_json::to_string(&self.inner.values_map()).map_err(|e| JsError::new(&e.to_string()))
    }

    /// Causal why payload for a node, as JSON NodeExplanation.
    #[wasm_bindgen(js_name = explainNodeJson)]
    pub fn explain_node_json(&self, node: &str) -> Result<String, JsError> {
        serde_json::to_string(&self.inner.explain(node)).map_err(|e| JsError::new(&e.to_string()))
    }
}

#[wasm_bindgen(js_name = simulationCapabilitiesJson)]
pub fn simulation_capabilities_json() -> String {
    serde_json::json!({
        "contract": "SimulationContractV1",
        "signalModel": "scalar-four-state",
        "irVersion": "flat-netlist-v1",
        "gateKinds": ["AND", "OR", "NOT", "XOR", "XNOR", "NAND", "NOR", "MUX2", "INPUT", "OUTPUT", "BUF", "DFF", "TFF", "JKFF", "LATCH", "ROM4", "RAM8"],
        "actions": ["setInput", "settle", "settleTimed"],
        "fourState": true,
        "timing": "transport-delay-v1"
    })
    .to_string()
}

#[wasm_bindgen(js_name = simulationCapabilitiesV2Json)]
pub fn simulation_capabilities_v2_json() -> String {
    serde_json::json!({
        "contract": "SimulationContractV2",
        "profiles": ["packed-netlist-v1"],
        "signalModel": "packed-four-state",
        "bitOrder": "msb-first",
        "widthPolicy": "exact",
        "maxWidth": 4096,
        "maxMemoryBits": 1048576,
        "timing": "transport",
        "hierarchy": true,
        "provenance": true,
        "sequential": true,
        "memory": true,
        "explanation": false,
        "gateKinds": ["input", "unary", "binary", "mux", "decoder", "concat", "slice", "split", "shift", "resolve", "register", "counter", "ram"],
        "binaryOps": ["and", "or", "xor", "add", "sub", "equal", "unsigned-less-than"],
        "actions": ["setInput", "settle", "scheduleInput", "settleTimed"]
    })
    .to_string()
}

/// Helper: build AND netlist JSON for tests.
#[wasm_bindgen(js_name = demoAndNetlistJson)]
pub fn demo_and_netlist_json() -> String {
    serde_json::to_string(&demo_and2()).unwrap_or_else(|_| "{}".into())
}

/// Evaluate a single gate kind for pure JS unit tests without full engine.
#[wasm_bindgen(js_name = evalGate)]
pub fn eval_gate(kind: &str, a: &str, b: &str) -> String {
    let la = Logic::from_char(a.chars().next().unwrap_or('X')).unwrap_or(Logic::X);
    let lb = Logic::from_char(b.chars().next().unwrap_or('X')).unwrap_or(Logic::X);
    let out = match kind {
        "AND" => simulator_core::and2(la, lb),
        "OR" => simulator_core::or2(la, lb),
        "XOR" => simulator_core::xor2(la, lb),
        "XNOR" => simulator_core::xnor2(la, lb),
        "NOT" => simulator_core::not1(la),
        _ => Logic::X,
    };
    out.as_char().to_string()
}

// silence unused imports in non-wasm builds of helpers
#[allow(dead_code)]
fn _types() -> (Gate, GateId, GateKind, NodeId) {
    (
        Gate {
            id: GateId("x".into()),
            kind: GateKind::Buf,
            inputs: vec![],
            output: NodeId("y".into()),
            drive: None,
            extra_outputs: vec![],
            contents: None,
        },
        GateId("x".into()),
        GateKind::Buf,
        NodeId("y".into()),
    )
}
