//! Event-driven four-state simulator with deterministic delta cycles.

use crate::logic::{and2, not1, or2, resolve_drivers, xor2, Logic, xnor2};
use crate::netlist::{Gate, GateId, GateKind, Netlist, NodeId};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet, VecDeque};

const MAX_DELTA: u32 = 10_000;

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SimError {
    pub kind: String,
    pub message: String,
    pub node: Option<String>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
pub struct StepResult {
    pub deltas: u32,
    pub changed: Vec<String>,
    pub oscillation: bool,
    pub values: BTreeMap<String, char>,
}

pub struct Engine {
    netlist: Netlist,
    /// Current resolved node values.
    values: BTreeMap<String, Logic>,
    /// Per-gate output drive (before resolve).
    drives: BTreeMap<String, BTreeMap<String, Logic>>, // node -> gateId -> logic
    /// Fanout: node -> gates that read it.
    fanout: BTreeMap<String, Vec<usize>>,
    /// Dirty gates queue (indices).
    queue: VecDeque<usize>,
    in_queue: BTreeSet<usize>,
}

impl Engine {
    pub fn new(netlist: Netlist) -> Self {
        let mut values = BTreeMap::new();
        for n in &netlist.nodes {
            values.insert(n.0.clone(), Logic::X);
        }
        let mut fanout: BTreeMap<String, Vec<usize>> = BTreeMap::new();
        for (i, g) in netlist.gates.iter().enumerate() {
            for inp in &g.inputs {
                fanout.entry(inp.0.clone()).or_default().push(i);
            }
            // Input gates have no inputs but still need scheduling
            if g.kind == GateKind::Input {
                fanout.entry(format!("__seed_{}", g.id.0)).or_default();
            }
        }
        let mut eng = Self {
            netlist,
            values,
            drives: BTreeMap::new(),
            fanout,
            queue: VecDeque::new(),
            in_queue: BTreeSet::new(),
        };
        // schedule all gates initially
        for i in 0..eng.netlist.gates.len() {
            eng.enqueue(i);
        }
        eng
    }

    fn enqueue(&mut self, idx: usize) {
        if self.in_queue.insert(idx) {
            self.queue.push_back(idx);
        }
    }

    pub fn set_input(&mut self, gate_id: &str, value: Logic) -> Result<(), SimError> {
        let idx = self
            .netlist
            .gates
            .iter()
            .position(|g| g.id.0 == gate_id)
            .ok_or_else(|| SimError {
                kind: "unknown_gate".into(),
                message: format!("no gate {gate_id}"),
                node: None,
            })?;
        let g = &mut self.netlist.gates[idx];
        if g.kind != GateKind::Input {
            return Err(SimError {
                kind: "not_input".into(),
                message: format!("gate {gate_id} is not an Input"),
                node: None,
            });
        }
        g.drive = Some(value);
        self.enqueue(idx);
        Ok(())
    }

    pub fn get(&self, node: &str) -> Logic {
        self.values.get(node).copied().unwrap_or(Logic::X)
    }

    pub fn preload_node(&mut self, node: &str, value: Logic) {
        self.values.insert(node.to_owned(), value);
    }

    pub fn values_map(&self) -> BTreeMap<String, char> {
        self.values
            .iter()
            .map(|(k, v)| (k.clone(), v.as_char()))
            .collect()
    }

    /// Run until quiescent or oscillation/delta limit.
    pub fn settle(&mut self) -> StepResult {
        let mut deltas = 0u32;
        let mut changed_all = BTreeSet::new();
        let mut oscillation = false;

        while !self.queue.is_empty() {
            if deltas >= MAX_DELTA {
                oscillation = true;
                break;
            }
            // one delta: drain current queue snapshot
            let batch: Vec<usize> = self.queue.drain(..).collect();
            self.in_queue.clear();
            let mut batch_changed = false;

            for idx in batch {
                if let Some(ch) = self.eval_gate(idx) {
                    for node in ch {
                        changed_all.insert(node.clone());
                        batch_changed = true;
                        if let Some(fans) = self.fanout.get(&node).cloned() {
                            for gidx in fans {
                                self.enqueue(gidx);
                            }
                        }
                    }
                }
            }
            deltas += 1;
            if !batch_changed && self.queue.is_empty() {
                break;
            }
        }

        StepResult {
            deltas,
            changed: changed_all.into_iter().collect(),
            oscillation,
            values: self.values_map(),
        }
    }

    fn eval_gate(&mut self, idx: usize) -> Option<Vec<String>> {
        let gate = self.netlist.gates[idx].clone();
        let out_val = match gate.kind {
            GateKind::Input => gate.drive.unwrap_or(Logic::X),
            GateKind::Output | GateKind::Buf => {
                if gate.inputs.is_empty() {
                    Logic::X
                } else {
                    self.get(&gate.inputs[0].0)
                }
            }
            GateKind::Not => {
                if gate.inputs.is_empty() {
                    Logic::X
                } else {
                    not1(self.get(&gate.inputs[0].0))
                }
            }
            GateKind::And => reduce_bin(&gate, &self.values, and2),
            GateKind::Or => reduce_bin(&gate, &self.values, or2),
            GateKind::Xor => reduce_bin(&gate, &self.values, xor2),
            GateKind::Xnor => reduce_bin(&gate, &self.values, xnor2),
        };

        // record drive from this gate
        let node = gate.output.0.clone();
        let gate_key = gate.id.0.clone();
        let entry = self.drives.entry(node.clone()).or_default();
        let prev_drive = entry.insert(gate_key, out_val);

        // resolve all drivers on node
        let drivers: Vec<Logic> = self
            .drives
            .get(&node)
            .map(|m| m.values().copied().collect())
            .unwrap_or_default();
        let resolved = resolve_drivers(&drivers);
        let prev = self.values.insert(node.clone(), resolved);

        if prev != Some(resolved) || prev_drive != Some(out_val) {
            Some(vec![node])
        } else {
            None
        }
    }
}

fn reduce_bin(
    gate: &Gate,
    values: &BTreeMap<String, Logic>,
    f: fn(Logic, Logic) -> Logic,
) -> Logic {
    if gate.inputs.is_empty() {
        return Logic::X;
    }
    let mut acc = values
        .get(&gate.inputs[0].0)
        .copied()
        .unwrap_or(Logic::X);
    for inp in gate.inputs.iter().skip(1) {
        let v = values.get(&inp.0).copied().unwrap_or(Logic::X);
        acc = f(acc, v);
    }
    acc
}

/// Build a tiny netlist: A -> NOT -> Y  plus optional second path.
pub fn demo_not_chain() -> Netlist {
    let mut n = Netlist::new();
    n.add_gate(Gate {
        id: GateId("in_a".into()),
        kind: GateKind::Input,
        inputs: vec![],
        output: NodeId("a".into()),
        drive: Some(Logic::Zero),
    });
    n.add_gate(Gate {
        id: GateId("g_not".into()),
        kind: GateKind::Not,
        inputs: vec![NodeId("a".into())],
        output: NodeId("n1".into()),
        drive: None,
    });
    n.add_gate(Gate {
        id: GateId("out_y".into()),
        kind: GateKind::Output,
        inputs: vec![NodeId("n1".into())],
        output: NodeId("y".into()),
        drive: None,
    });
    n
}

pub fn demo_and2() -> Netlist {
    let mut n = Netlist::new();
    n.add_gate(Gate {
        id: GateId("in_a".into()),
        kind: GateKind::Input,
        inputs: vec![],
        output: NodeId("a".into()),
        drive: Some(Logic::One),
    });
    n.add_gate(Gate {
        id: GateId("in_b".into()),
        kind: GateKind::Input,
        inputs: vec![],
        output: NodeId("b".into()),
        drive: Some(Logic::One),
    });
    n.add_gate(Gate {
        id: GateId("g_and".into()),
        kind: GateKind::And,
        inputs: vec![NodeId("a".into()), NodeId("b".into())],
        output: NodeId("y".into()),
        drive: None,
    });
    n
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn not_inverts() {
        let mut eng = Engine::new(demo_not_chain());
        let r = eng.settle();
        assert!(!r.oscillation);
        assert_eq!(eng.get("a"), Logic::Zero);
        assert_eq!(eng.get("y"), Logic::One);

        eng.set_input("in_a", Logic::One).unwrap();
        eng.settle();
        assert_eq!(eng.get("y"), Logic::Zero);
    }

    #[test]
    fn and_gate() {
        let mut eng = Engine::new(demo_and2());
        eng.settle();
        assert_eq!(eng.get("y"), Logic::One);
        eng.set_input("in_b", Logic::Zero).unwrap();
        eng.settle();
        assert_eq!(eng.get("y"), Logic::Zero);
    }

    #[test]
    fn x_propagation() {
        let n = demo_and2();
        // find in_a and set X via engine
        let mut eng = Engine::new(n);
        eng.set_input("in_a", Logic::X).unwrap();
        eng.set_input("in_b", Logic::One).unwrap();
        eng.settle();
        assert_eq!(eng.get("y"), Logic::X);
    }
}
