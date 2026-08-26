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
    /// One-bit full adder. Inputs are A, B, CIN. Primary output is SUM;
    /// the first positional extra output carries COUT.
    ///
    /// Four-state rules (authored clean-room semantics, IEEE-1364 style):
    /// - SUM = A xor B xor CIN: any X/Z operand leaves SUM unknown.
    /// - COUT = majority(A,B,CIN) computed with AND/OR dominance, so a
    ///   controlling value resolves the carry (e.g. A=1,B=1 forces COUT=1
    ///   even if CIN is X; A=0,B=1,CIN=X yields COUT=X).
    Adder,
    /// N-input odd parity. Output is 1 when an odd number of inputs is 1,
    /// 0 when an even number is 1. Any X or Z input makes parity
    /// undecidable, so the output is X.
    OddParity,
    /// 1-to-2 demultiplexer. Inputs are D, S. Outputs are out0 (=Y0 when
    /// S=0), then positional extras: out1.
    ///
    /// Four-state rules (authored clean-room semantics):
    /// - S=0: out0=D, out1=0. S=1: out0=0, out1=D.
    /// - S=X or S=Z: both outputs are X — the select cannot resolve which
    ///   leg is driven, so neither output may claim a value.
    Demux,
    /// Scalar magnitude comparator. Inputs are A, B. Primary output is EQ;
    /// positional extras carry GT, LT in that order.
    ///
    /// Four-state rules (authored clean-room semantics):
    /// - A=B known and equal: EQ=1, GT=0, LT=0. A≠B known: GT/LT flag the
    ///   larger side, EQ=0.
    /// - Any input X or Z: all three outputs X. Unlike a bit-serial packed
    ///   comparator there is no other bit to disprove equality, so equality
    ///   is never decidable under an unknown operand.
    Comparator,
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
    /// Positional auxiliary outputs after `output` for multi-output gates
    /// (Demux: out1; Comparator: GT, LT).
    #[serde(default)]
    pub extra_outputs: Vec<NodeId>,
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
        for i in &gate.extra_outputs {
            self.ensure_node(i.0.clone());
        }
        self.gates.push(gate);
    }
}
