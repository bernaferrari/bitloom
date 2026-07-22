//! WASM API for the clean-room simulator.

use simulator_core::{
    demo_and2, demo_not_chain, Engine, Gate, GateId, GateKind, Logic, Netlist, NodeId, StepResult,
};
use wasm_bindgen::prelude::*;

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
        let netlist: Netlist = serde_json::from_str(json).map_err(|e| JsError::new(&e.to_string()))?;
        Ok(SimEngine {
            inner: Engine::new(netlist),
        })
    }

    /// Set input gate drive: value is '0'|'1'|'X'|'Z'
    #[wasm_bindgen(js_name = setInput)]
    pub fn set_input(&mut self, gate_id: &str, value: &str) -> Result<(), JsError> {
        let ch = value.chars().next().ok_or_else(|| JsError::new("empty value"))?;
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
        },
        GateId("x".into()),
        GateKind::Buf,
        NodeId("y".into()),
    )
}
