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
    /// Logisim Controlled Buffer (tri-state buffer). Inputs are IN (index 0)
    /// and EN (index 1); the output is OUT.
    ///
    /// Four-state rules (authored clean-room semantics):
    /// - EN=1 drives OUT=IN (any IN value, including X, is passed through).
    /// - EN=0 presents high impedance: OUT=Z. The resolved net value comes
    ///   from `resolve_drivers`, so a lone disabled buffer leaves the net Z
    ///   while a strong co-driver wins over Z.
    /// - EN=X or EN=Z: the control cannot resolve whether the buffer drives,
    ///   so OUT=X — never a silent pass-through or silent disable.
    ControlledBuffer,
    /// Rising-edge D flip-flop. Inputs are D, CLK, optional synchronous RESET.
    Dff,
    /// Rising-edge T flip-flop. Inputs are T, CLK.
    Tff,
    /// Rising-edge JK flip-flop. Inputs are J, K, CLK.
    Jkff,
    /// Level-sensitive D latch. Inputs are D, EN.
    Latch,
    /// Level-sensitive SR latch. Inputs are S, R. Output is Q.
    ///
    /// Four-state rules (authored clean-room semantics, mirroring the JS
    /// engine's committed `SR` arm):
    /// - S=1, R=0 sets; S=0, R=1 resets; S=0, R=0 holds (power-up 0).
    /// - S=1, R=1 is the forbidden pair and resolves to X, never to a
    ///   silent last-wins choice.
    /// - A known control dominates an unknown partner: R=1 resets even with
    ///   S=X/Z; S=1 sets even with R=X/Z. An unknown control is otherwise
    ///   treated as inactive (the latch holds), and a hold resolves an
    ///   unknown stored bit to the power-up value 0.
    Sr,
    /// Four-word combinational ROM. Inputs are A1, A0. Contents default to
    /// 1010; a gate `contents` string of exactly four 0/1 chars overrides
    /// it (word i = char i, LSB-address first).
    ///
    /// Four-state rules: any X or Z address bit makes the addressed word
    /// undecidable, so the output is X.
    Rom4,
    /// Four-word programmable truth table (Logisim PLA, scalar subset:
    /// exactly two input bits, one output bit). Inputs are A1, A0. The
    /// lookup is identical to Rom4: word i of the `contents` table (four
    /// 0/1 chars, LSB-address first; `None` keeps the 1010 default) drives
    /// the output for address i.
    ///
    /// Four-state rules: any X or Z address bit makes the addressed word
    /// undecidable, so the output is X.
    Pla,
    /// Eight-word, one-bit RAM. Inputs are A2,A1,A0,WE,D.
    /// Exactly eight 0/1 `contents` chars seed words in address order once;
    /// missing/invalid contents seed zeros. Subsequent writes are retained.
    ///
    /// Four-state rules (authored clean-room semantics):
    /// - Any X/Z address bit: output X, no write (the cell cannot be named).
    /// - WE=X or Z: output X, no write.
    /// - WE=1 with X/Z data: the addressed cell becomes X and reads X until
    ///   overwritten with a known value.
    Ram8,
    /// Two-bit saturating edge counter. Input is CLK (index 0); the primary
    /// output is Q0 (LSB) and the first extra output is Q1 (MSB). State
    /// lives in the engine memory (cells 0 and 1).
    ///
    /// Four-state rules: only a 0->1 clock transition increments; the count
    /// saturates at 3 (no wraparound). An X or Z clock never produces an
    /// edge, so the count holds.
    Counter,
    /// Four-bit serial-in shift register shifting left on the rising clock
    /// edge. Inputs are D (index 0) and CLK (index 1); the primary output is
    /// Q0 (LSB) and positional extras carry Q1..Q3. State lives in the
    /// engine memory (cells 0..3).
    ///
    /// Four-state rules: on a 0->1 clock edge Q0 samples D, Q1..Q3 take the
    /// previous Q0..Q2 (X serial data makes exactly Q0 unknown). An X or Z
    /// clock never produces an edge, so the register holds.
    ShiftReg4,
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
    /// Logisim Splitter, common even-split case. `width` is the combined-end
    /// (trunk) bit width and `fanout` the number of legs; leg j carries trunk
    /// bits [j*w, (j+1)*w) where w = width / fanout. Inputs are the trunk
    /// bits LSB first (inputs[i] = bit i); the primary output plus positional
    /// extras are the legs LSB first. Any X/Z trunk bit lands on
    /// exactly its own leg. Wider legs evaluate to X on every leg (fail
    /// closed): the packed layers (`packed_split`) are the honest evaluator
    /// for multi-bit legs, and the scalar engine must not approximate them.
    Splitter {
        width: u32,
        fanout: u32,
    },
    /// Logisim Bit Extender. Widens an `in_width`-bit value to `out_width`
    /// bits. Inputs are the input bits LSB first; the primary output plus
    /// positional extras are the output bits LSB first. Bits below in_width
    /// pass through; bits at or above in_width fill with 0 (zero extension)
    /// or with the sign bit inputs[in_width - 1] when `sign` is set.
    ///
    /// Four-state rules: an X/Z sign bit taints exactly the extension bits;
    /// X/Z passthrough bits keep their own value on their own bit only.
    BitExtender {
        in_width: u32,
        out_width: u32,
        sign: bool,
    },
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
    /// ROM4/PLA: four 0/1 chars, word i = char i (LSB-address first). `None`
    /// keeps the 1010 default table.
    #[serde(default)]
    pub contents: Option<String>,
    /// Positional auxiliary outputs after `output` for multi-output gates
    /// (Demux: out1; Comparator: GT, LT; Splitter: legs 1..; BitExtender:
    /// output bits 1..; Counter: Q1; ShiftReg4: Q1..Q3).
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
