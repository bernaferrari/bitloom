//! Hierarchical-flat netlist for event-driven simulation.

use crate::logic::Logic;
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct NodeId(pub String);

#[derive(Clone, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct GateId(pub String);

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "UPPERCASE")]
pub enum GateKind {
    And,
    Or,
    Not,
    Xor,
    /// Equality / XNOR.
    Xnor,
    /// NAND.
    Nand,
    /// NOR.
    Nor,
    /// Two-input mux. Inputs are A, B, S.
    Mux2,
    /// Constant / driven input pin (value set externally).
    Input,
    /// Output probe (no drive).
    Output,
    /// Buffer / wire passthrough.
    Buf,
    /// Rising-edge D flip-flop. Inputs are D, CLK, optional synchronous RESET.
    Dff,
    /// Rising-edge T flip-flop. Inputs are T, CLK.
    Tff,
    /// Rising-edge JK flip-flop. Inputs are J, K, CLK.
    Jkff,
    /// Level-sensitive D latch. Inputs are D, EN.
    Latch,
    /// Four-word combinational ROM. Inputs are A1, A0. Contents default to 1010.
    Rom4,
    /// Eight-word, one-bit RAM. Inputs are A2,A1,A0,WE,D.
    Ram8,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Gate {
    pub id: GateId,
    pub kind: GateKind,
    pub inputs: Vec<NodeId>,
    pub output: NodeId,
    /// For Input gates, the forced drive value.
    #[serde(default)]
    pub drive: Option<Logic>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
pub struct Netlist {
    pub gates: Vec<Gate>,
    pub nodes: Vec<NodeId>,
}

impl Netlist {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn ensure_node(&mut self, id: impl Into<String>) -> NodeId {
        let n = NodeId(id.into());
        if !self.nodes.iter().any(|x| x == &n) {
            self.nodes.push(n.clone());
        }
        n
    }

    pub fn add_gate(&mut self, gate: Gate) {
        self.ensure_node(gate.output.0.clone());
        for i in &gate.inputs {
            self.ensure_node(i.0.clone());
        }
        self.gates.push(gate);
    }
}
