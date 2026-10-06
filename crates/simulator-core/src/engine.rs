//! Event-driven four-state simulator with deterministic delta cycles.

use crate::logic::{and2, not1, or2, resolve_drivers, xnor2, xor2, Logic};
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
    #[serde(skip_serializing_if = "Option::is_none")]
    pub time_ps: Option<u64>,
    #[serde(skip_serializing_if = "Vec::is_empty", default)]
    pub transitions: Vec<TimedTransition>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct TimedTransition {
    pub time_ps: u64,
    pub gate_id: String,
    pub node: String,
    pub value: char,
}
/// Causal why payload for signal interrogation (Rust port of JsEngine.explain).
#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NodeInputValue {
    pub node: String,
    pub value: String,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DriverEntry {
    pub gate_id: String,
    pub kind: String,
    pub contribution: String,
    pub drive: String,
    /// Fan-in nets for causal walk.
    pub inputs: Vec<NodeInputValue>,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NodeExplanation {
    pub summary: String,
    pub value: String,
    pub node: String,
    pub drivers: Vec<DriverEntry>,
    pub fanout_gate_ids: Vec<String>,
}

#[derive(Clone, Debug)]
struct TimedDrive {
    gate_id: String,
    node: String,
    value: Logic,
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
    prev_clk: BTreeMap<String, Logic>,
    dff_samples: BTreeMap<String, Logic>,
    memory: BTreeMap<String, [Logic; 8]>,
    gate_delays: BTreeMap<String, u64>,
    time_ps: u64,
    timed_events: BTreeMap<u64, Vec<TimedDrive>>,
}

impl Engine {
    pub fn new(netlist: Netlist) -> Self {
        let mut values = BTreeMap::new();
        for n in &netlist.nodes {
            values.insert(n.0.clone(), Logic::X);
        }
        for gate in &netlist.gates {
            if matches!(
                gate.kind,
                GateKind::Dff
                    | GateKind::Tff
                    | GateKind::Jkff
                    | GateKind::Latch
                    | GateKind::Sr
                    | GateKind::Ram8
                    | GateKind::Counter
                    | GateKind::ShiftReg4
            ) {
                values.insert(gate.output.0.clone(), Logic::Zero);
            }
            if matches!(gate.kind, GateKind::Counter | GateKind::ShiftReg4) {
                for extra in &gate.extra_outputs {
                    values.insert(extra.0.clone(), Logic::Zero);
                }
            }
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
            prev_clk: BTreeMap::new(),
            dff_samples: BTreeMap::new(),
            memory: BTreeMap::new(),
            gate_delays: BTreeMap::new(),
            time_ps: 0,
            timed_events: BTreeMap::new(),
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

    fn kind_str(kind: GateKind) -> String {
        match kind {
            GateKind::And => "AND",
            GateKind::Or => "OR",
            GateKind::Not => "NOT",
            GateKind::Xor => "XOR",
            GateKind::Xnor => "XNOR",
            GateKind::Nand => "NAND",
            GateKind::Nor => "NOR",
            GateKind::Mux2 => "MUX2",
            GateKind::Input => "INPUT",
            GateKind::Output => "OUTPUT",
            GateKind::Buf => "BUF",
            GateKind::ControlledBuffer => "CONTROLLEDBUFFER",
            GateKind::Dff => "DFF",
            GateKind::Tff => "TFF",
            GateKind::Jkff => "JKFF",
            GateKind::Latch => "LATCH",
            GateKind::Sr => "SR",
            GateKind::Rom4 => "ROM4",
            GateKind::Pla => "PLA",
            GateKind::Ram8 => "RAM8",
            GateKind::Counter => "COUNTER",
            GateKind::ShiftReg4 => "SHIFTREG4",
            GateKind::Adder => "ADDER",
            GateKind::OddParity => "ODDPARITY",
            GateKind::Demux => "DEMUX",
            GateKind::Comparator => "COMPARATOR",
            GateKind::Splitter { .. } => "SPLITTER",
            GateKind::BitExtender { .. } => "BITEXTENDER",
        }
        .to_string()
    }

    /// Causal "why does this net have this value?" — drive resolution + driving gates.
    /// Mirrors `JsEngine.explain` in packages/simulator-js; summary is English and
    /// the UI localizes/humanizes for display.
    pub fn explain(&self, node: &str) -> NodeExplanation {
        let value = self.get(node);
        let mut drivers: Vec<DriverEntry> = Vec::new();
        for g in &self.netlist.gates {
            // An aliased OUTPUT observes this net; it never drives it.
            if g.kind == GateKind::Output && g.inputs.first() == Some(&g.output) {
                continue;
            }
            let writes_node = g.output.0 == node || g.extra_outputs.iter().any(|o| o.0 == node);
            if !writes_node {
                continue;
            }
            // contribution: current drive this gate pushes onto the net
            let contribution = match g.kind {
                GateKind::Input => g.drive.unwrap_or_else(|| self.get(&g.output.0)),
                GateKind::Output | GateKind::Buf => {
                    g.inputs.first().map(|n| self.get(&n.0)).unwrap_or(Logic::X)
                }
                _ => self.get(&g.output.0),
            };
            drivers.push(DriverEntry {
                gate_id: g.id.0.clone(),
                kind: Self::kind_str(g.kind),
                contribution: contribution.as_char().to_string(),
                drive: contribution.as_char().to_string(),
                inputs: g
                    .inputs
                    .iter()
                    .map(|n| NodeInputValue {
                        node: n.0.clone(),
                        value: self.get(&n.0).as_char().to_string(),
                    })
                    .collect(),
            });
        }
        // Surface gates recorded in the drives map but not yet listed.
        if let Some(drive_map) = self.drives.get(node) {
            for (gate_id, contribution) in drive_map {
                if drivers.iter().any(|d| &d.gate_id == gate_id) {
                    continue;
                }
                let g = self.netlist.gates.iter().find(|x| x.id.0 == *gate_id);
                if g.is_some_and(|gate| {
                    gate.kind == GateKind::Output && gate.inputs.first() == Some(&gate.output)
                }) {
                    continue;
                }
                let kind = g
                    .map(|x| Self::kind_str(x.kind))
                    .unwrap_or_else(|| "?".into());
                drivers.push(DriverEntry {
                    gate_id: gate_id.clone(),
                    kind,
                    contribution: contribution.as_char().to_string(),
                    drive: contribution.as_char().to_string(),
                    inputs: g
                        .map(|x| {
                            x.inputs
                                .iter()
                                .map(|n| NodeInputValue {
                                    node: n.0.clone(),
                                    value: self.get(&n.0).as_char().to_string(),
                                })
                                .collect()
                        })
                        .unwrap_or_default(),
                });
            }
        }

        let list = |pred: &dyn Fn(&DriverEntry) -> bool| -> String {
            drivers
                .iter()
                .filter(|d| pred(d))
                .map(|d| format!("{}:{}", d.kind, d.gate_id))
                .collect::<Vec<_>>()
                .join(", ")
        };
        let value_ch = value.as_char();
        let mut summary = if drivers.is_empty() {
            if value == Logic::Z || value == Logic::X {
                format!(
                    "{node} is {value_ch} with no recorded drivers — floating or not yet settled."
                )
            } else {
                format!("{node} is {value_ch} but no gate output maps to this net.")
            }
        } else if value == Logic::One {
            let who = list(&|d| d.contribution == "1");
            if !who.is_empty() {
                format!("{node} is 1. Strong-1 driver(s): {who}.")
            } else {
                format!(
                    "{node} is 1 after resolution among {} driver(s): {}.",
                    drivers.len(),
                    drivers
                        .iter()
                        .map(|d| format!("{}={}", d.kind, d.contribution))
                        .collect::<Vec<_>>()
                        .join(", ")
                )
            }
        } else if value == Logic::Zero {
            let who = list(&|d| d.contribution == "0");
            if !who.is_empty() {
                format!("{node} is 0. Driver(s) holding low: {who}.")
            } else {
                format!(
                    "{node} is 0 after resolution among {} driver(s): {}.",
                    drivers.len(),
                    drivers
                        .iter()
                        .map(|d| format!("{}={}", d.kind, d.contribution))
                        .collect::<Vec<_>>()
                        .join(", ")
                )
            }
        } else if value == Logic::X {
            let highs = list(&|d| d.contribution == "1");
            let lows = list(&|d| d.contribution == "0");
            if !highs.is_empty() && !lows.is_empty() {
                format!(
                    "{node} is X — contention: strong-1 ({highs}) fights strong-0 ({lows}). \
                     Remove or isolate one driver; two gates may not legally fight on one net."
                )
            } else {
                format!(
                    "{node} is X (contention or unknown). Drivers: {}.",
                    drivers
                        .iter()
                        .map(|d| format!("{}:{}={}", d.kind, d.gate_id, d.contribution))
                        .collect::<Vec<_>>()
                        .join(", ")
                )
            }
        } else {
            format!("{node} is Z (undriven/high-Z). Check wires into this net.")
        };

        // Gate-aware pedagogy for a single producer.
        if drivers.len() == 1 {
            let d = &drivers[0];
            if let Some(g) = self.netlist.gates.iter().find(|x| x.id.0 == d.gate_id) {
                let ins = g
                    .inputs
                    .iter()
                    .map(|n| format!("{}={}", n.0, self.get(&n.0).as_char()))
                    .collect::<Vec<_>>()
                    .join(", ");
                let ins = if ins.is_empty() {
                    "…".to_string()
                } else {
                    ins
                };
                summary = match g.kind {
                    GateKind::Xnor => format!(
                        "{node} is {value_ch} from XNOR({ins}). Equality: Y=1 iff inputs match."
                    ),
                    GateKind::Xor => format!(
                        "{node} is {value_ch} from XOR({ins}). Parity: Y=1 iff inputs differ."
                    ),
                    GateKind::And | GateKind::Nand => format!(
                        "{node} is {value_ch} from {}({ins}). AND needs all inputs 1 to rise.",
                        Self::kind_str(g.kind)
                    ),
                    GateKind::Or | GateKind::Nor => format!(
                        "{node} is {value_ch} from {}({ins}). OR rises if any input is 1.",
                        Self::kind_str(g.kind)
                    ),
                    GateKind::Not => {
                        format!("{node} is {value_ch} from NOT({ins}). Inverted input.")
                    }
                    _ => summary,
                };
            }
        }

        let fanout_gate_ids = self
            .netlist
            .gates
            .iter()
            .filter(|gate| gate.inputs.iter().any(|n| n.0 == node))
            .map(|gate| gate.id.0.clone())
            .collect();
        NodeExplanation {
            summary,
            value: value_ch.to_string(),
            node: node.to_owned(),
            drivers,
            fanout_gate_ids,
        }
    }

    pub fn set_gate_delay(&mut self, gate_id: &str, delay_ps: u64) {
        self.gate_delays.insert(gate_id.to_owned(), delay_ps);
    }

    pub fn schedule_input(
        &mut self,
        gate_id: &str,
        value: Logic,
        time_ps: u64,
    ) -> Result<(), SimError> {
        let gate = self
            .netlist
            .gates
            .iter()
            .find(|gate| gate.id.0 == gate_id && gate.kind == GateKind::Input)
            .ok_or_else(|| SimError {
                kind: "invalid_input".into(),
                message: format!("gate {gate_id} is not INPUT"),
                node: None,
            })?;
        self.timed_events
            .entry(time_ps)
            .or_default()
            .push(TimedDrive {
                gate_id: gate_id.to_owned(),
                node: gate.output.0.clone(),
                value,
            });
        Ok(())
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

            // Sample every edge-triggered element before any Q output mutates.
            // This gives a batch nonblocking semantics independent of gate order.
            for idx in &batch {
                let gate = self.netlist.gates[*idx].clone();
                if !is_edge_seq(gate.kind) {
                    continue;
                }
                let clock = gate
                    .inputs
                    .get(clock_index(gate.kind))
                    .map(|node| self.get(&node.0))
                    .unwrap_or(Logic::Zero);
                let previous_clock = self
                    .prev_clk
                    .get(&gate.id.0)
                    .copied()
                    .unwrap_or(Logic::Zero);
                let previous_q = self.get(&gate.output.0);
                let rise = previous_clock == Logic::Zero && clock == Logic::One;
                if matches!(gate.kind, GateKind::Counter | GateKind::ShiftReg4) {
                    // Multi-bit edge state lives in the memory cells; commit
                    // the next state here so later fanout loops cannot
                    // double-apply the same edge.
                    let serial = if gate.kind == GateKind::ShiftReg4 {
                        Some(
                            gate.inputs
                                .first()
                                .map(|node| self.get(&node.0))
                                .unwrap_or(Logic::X),
                        )
                    } else {
                        None
                    };
                    let words = self
                        .memory
                        .entry(gate.id.0.clone())
                        .or_insert([Logic::Zero; 8]);
                    if rise {
                        match gate.kind {
                            GateKind::Counter => {
                                let count = (usize::from(words[1] == Logic::One) << 1)
                                    | usize::from(words[0] == Logic::One);
                                let next = (count + 1).min(3);
                                words[0] = if next & 1 == 1 {
                                    Logic::One
                                } else {
                                    Logic::Zero
                                };
                                words[1] = if next & 2 == 2 {
                                    Logic::One
                                } else {
                                    Logic::Zero
                                };
                            }
                            GateKind::ShiftReg4 => {
                                let shifted = [
                                    match serial {
                                        Some(value) if value.is_known() => value,
                                        Some(_) => Logic::X,
                                        None => unreachable!("serial sampled above"),
                                    },
                                    words[0],
                                    words[1],
                                    words[2],
                                ];
                                words[..4].copy_from_slice(&shifted);
                            }
                            _ => unreachable!("checked matches! above"),
                        }
                    }
                    self.prev_clk.insert(gate.id.0.clone(), clock);
                    continue;
                }
                let sampled = if rise {
                    sample_edge_next(gate.kind, &gate.inputs, |node| self.get(node), previous_q)
                } else if gate.kind == GateKind::Dff {
                    if previous_q.is_known() {
                        previous_q
                    } else {
                        Logic::X
                    }
                } else if previous_q.is_known() {
                    previous_q
                } else {
                    Logic::Zero
                };
                self.dff_samples.insert(gate.id.0.clone(), sampled);
                self.prev_clk.insert(gate.id.0.clone(), clock);
            }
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
            time_ps: None,
            transitions: Vec::new(),
        }
    }

    /// Deterministic transport-delay execution in integer picoseconds.
    pub fn settle_timed(&mut self, default_delay_ps: u64) -> StepResult {
        self.schedule_timed_dirty(default_delay_ps);
        let mut changed = BTreeSet::new();
        let mut events = 0u32;
        let mut transitions = Vec::new();
        while let Some((&time, _)) = self.timed_events.first_key_value() {
            if events >= MAX_DELTA {
                break;
            }
            self.time_ps = time;
            let batch = self.timed_events.remove(&time).unwrap_or_default();
            let mut affected = BTreeMap::<String, String>::new();
            for event in batch {
                events += 1;
                self.drives
                    .entry(event.node.clone())
                    .or_default()
                    .insert(event.gate_id.clone(), event.value);
                affected.insert(event.node, event.gate_id);
            }
            for (node, gate_id) in affected {
                let drivers = self
                    .drives
                    .get(&node)
                    .map(|drives| drives.values().copied().collect::<Vec<_>>())
                    .unwrap_or_default();
                let resolved = resolve_drivers(&drivers);
                if self.values.insert(node.clone(), resolved) != Some(resolved) {
                    changed.insert(node.clone());
                    transitions.push(TimedTransition {
                        time_ps: time,
                        gate_id,
                        node: node.clone(),
                        value: resolved.as_char(),
                    });
                    for fanout in self.fanout.get(&node).cloned().unwrap_or_default() {
                        self.enqueue(fanout);
                    }
                }
            }
            self.schedule_timed_dirty(default_delay_ps);
        }
        StepResult {
            deltas: events,
            changed: changed.into_iter().collect(),
            oscillation: events >= MAX_DELTA,
            values: self.values_map(),
            time_ps: Some(self.time_ps),
            transitions,
        }
    }

    fn schedule_timed_dirty(&mut self, default_delay_ps: u64) {
        while !self.queue.is_empty() {
            let batch = self.queue.drain(..).collect::<Vec<_>>();
            self.in_queue.clear();
            let (inputs, delayed): (Vec<_>, Vec<_>) = batch.into_iter().partition(|index| {
                let kind = self.netlist.gates[*index].kind;
                kind == GateKind::Input
                        // RAM reads/writes need the live memory state, which
                        // the pure delayed gate evaluator does not own.
                        || kind == GateKind::Ram8
                        // Multi-output gates write several nodes; the timed
                        // wheel carries one node per entry, so they evaluate
                        // immediately (mirrors the JS engine's early return).
                        || matches!(kind, GateKind::Demux | GateKind::Comparator | GateKind::Adder)
                        || matches!(
                            kind,
                            GateKind::Splitter { .. }
                                | GateKind::BitExtender { .. }
                                | GateKind::Counter
                                | GateKind::ShiftReg4
                        )
            });
            for index in inputs {
                if let Some(nodes) = self.eval_gate(index) {
                    for node in nodes {
                        for fanout in self.fanout.get(&node).cloned().unwrap_or_default() {
                            self.enqueue(fanout);
                        }
                    }
                }
            }
            for index in delayed {
                let gate = &self.netlist.gates[index];
                // An editor OUTPUT is an observation point whose output node
                // aliases its input. Scheduling it as a delayed driver leaves
                // the previous sampled value on the net during the next run,
                // turning a legitimate 0/1 transition into contention (X).
                // Keep synthetic probes with a distinct output node intact.
                if gate.kind == GateKind::Output && gate.inputs.first() == Some(&gate.output) {
                    continue;
                }
                let delay = self
                    .gate_delays
                    .get(&gate.id.0)
                    .copied()
                    .unwrap_or(default_delay_ps);
                self.timed_events
                    .entry(self.time_ps + delay)
                    .or_default()
                    .push(TimedDrive {
                        gate_id: gate.id.0.clone(),
                        node: gate.output.0.clone(),
                        value: timed_gate_output(gate, &self.values),
                    });
            }
        }
    }

    fn eval_gate(&mut self, idx: usize) -> Option<Vec<String>> {
        let gate = self.netlist.gates[idx].clone();
        // Aliased outputs are monitors, not electrical drivers. This mirrors
        // the timed scheduler guard above and keeps untimed/timed semantics
        // aligned without changing synthetic output nodes.
        if gate.kind == GateKind::Output && gate.inputs.first() == Some(&gate.output) {
            return None;
        }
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
            GateKind::Nand => not1(reduce_bin(&gate, &self.values, and2)),
            GateKind::Nor => not1(reduce_bin(&gate, &self.values, or2)),
            GateKind::Mux2 => mux2(&gate, &self.values),
            GateKind::Dff | GateKind::Tff | GateKind::Jkff => {
                let previous_q = self.get(&gate.output.0);
                self.dff_samples.remove(&gate.id.0).unwrap_or(previous_q)
            }
            GateKind::Latch => eval_latch(&gate, &self.values),
            GateKind::ControlledBuffer => eval_controlled_buffer(&gate, &self.values),
            GateKind::Sr => eval_sr(&gate, &self.values),
            GateKind::Rom4 | GateKind::Pla => eval_table4(&gate, &self.values),
            GateKind::Demux | GateKind::Comparator | GateKind::Adder => {
                // Multi-output: primary + positional extras written below.
                let outs = self.eval_multi_output(&gate);
                return outs;
            }
            GateKind::Splitter { .. } | GateKind::BitExtender { .. } => {
                // Multi-output: primary plus positional extras, see above.
                return self.eval_multi_output(&gate);
            }
            GateKind::OddParity => eval_odd_parity(&gate, &self.values),
            GateKind::Ram8 => {
                let address = gate
                    .inputs
                    .iter()
                    .take(3)
                    .map(|node| self.get(&node.0))
                    .collect::<Vec<_>>();
                if address.iter().any(|value| !value.is_known()) {
                    Logic::X
                } else {
                    let index = (usize::from(address[0] == Logic::One) << 2)
                        | (usize::from(address[1] == Logic::One) << 1)
                        | usize::from(address[2] == Logic::One);
                    let write_enable = gate
                        .inputs
                        .get(3)
                        .map(|node| self.get(&node.0))
                        .unwrap_or(Logic::Zero);
                    let data = gate
                        .inputs
                        .get(4)
                        .map(|node| self.get(&node.0))
                        .unwrap_or(Logic::X);
                    if !write_enable.is_known() {
                        Logic::X
                    } else {
                        let words = self
                            .memory
                            .entry(gate.id.0.clone())
                            .or_insert_with(|| initial_ram8_words(gate.contents.as_deref()));
                        if write_enable == Logic::One {
                            words[index] = if data.is_known() { data } else { Logic::X };
                        }
                        words[index]
                    }
                }
            }
            GateKind::Counter | GateKind::ShiftReg4 => {
                // Edge state was committed to the memory cells during the
                // sampling pass; publish the cells to the output nodes.
                let words = self
                    .memory
                    .get(&gate.id.0)
                    .copied()
                    .unwrap_or([Logic::Zero; 8]);
                let bit_count = if gate.kind == GateKind::Counter { 2 } else { 4 };
                let mut nodes = Vec::new();
                if let Some(changed) = self.apply_drive_at(&gate, &gate.output, words[0]) {
                    nodes.push(changed);
                }
                for index in 1..bit_count {
                    let Some(node) = gate.extra_outputs.get(index - 1) else {
                        break;
                    };
                    if let Some(changed) = self.apply_drive_at(&gate, node, words[index]) {
                        nodes.push(changed);
                    }
                }
                return if nodes.is_empty() { None } else { Some(nodes) };
            }
        };
        self.apply_drive(&gate, out_val)
    }

    /// Multi-output writeback: drives `gate.output` plus each positional
    /// `extra_outputs` node, resolving drivers per node like `apply_drive`.
    fn eval_multi_output(&mut self, gate: &Gate) -> Option<Vec<String>> {
        let (primary, extras) = match gate.kind {
            GateKind::Demux => eval_demux(gate, &self.values),
            GateKind::Comparator => eval_comparator(gate, &self.values),
            GateKind::Adder => eval_adder(gate, &self.values),
            GateKind::Splitter { .. } => eval_splitter(gate, &self.values),
            GateKind::BitExtender { .. } => eval_bit_extender(gate, &self.values),
            _ => return None,
        };
        let mut nodes = Vec::new();
        if let Some(changed) = self.apply_drive_at(gate, &gate.output, primary) {
            nodes.push(changed);
        }
        for (index, extra) in extras.iter().enumerate() {
            let Some(node) = gate.extra_outputs.get(index) else {
                break;
            };
            if let Some(changed) = self.apply_drive_at(gate, node, *extra) {
                nodes.push(changed);
            }
        }
        if nodes.is_empty() {
            None
        } else {
            Some(nodes)
        }
    }

    /// Like `apply_drive` but targeting an arbitrary node owned by this gate.
    fn apply_drive_at(&mut self, gate: &Gate, node: &NodeId, out_val: Logic) -> Option<String> {
        let node_key = node.0.clone();
        let gate_key = format!("{}#{}", gate.id.0, node_key);
        let entry = self.drives.entry(node_key.clone()).or_default();
        let prev_drive = entry.insert(gate_key, out_val);
        let drivers: Vec<Logic> = self
            .drives
            .get(&node_key)
            .map(|m| m.values().copied().collect())
            .unwrap_or_default();
        let resolved = resolve_drivers(&drivers);
        let prev = self.values.insert(node_key.clone(), resolved);
        if prev != Some(resolved) || prev_drive != Some(out_val) {
            Some(node_key)
        } else {
            None
        }
    }

    fn apply_drive(&mut self, gate: &Gate, out_val: Logic) -> Option<Vec<String>> {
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

fn mux2(gate: &Gate, values: &BTreeMap<String, Logic>) -> Logic {
    let get = |index: usize| {
        gate.inputs
            .get(index)
            .and_then(|node| values.get(&node.0))
            .copied()
            .unwrap_or(Logic::X)
    };
    match get(2) {
        Logic::One => get(1),
        Logic::Zero => get(0),
        Logic::X | Logic::Z => Logic::X,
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
    let mut acc = values.get(&gate.inputs[0].0).copied().unwrap_or(Logic::X);
    for inp in gate.inputs.iter().skip(1) {
        let v = values.get(&inp.0).copied().unwrap_or(Logic::X);
        acc = f(acc, v);
    }
    acc
}

fn timed_gate_output(gate: &Gate, values: &BTreeMap<String, Logic>) -> Logic {
    let get = |index: usize| {
        gate.inputs
            .get(index)
            .and_then(|node| values.get(&node.0))
            .copied()
            .unwrap_or(Logic::X)
    };
    match gate.kind {
        GateKind::Output | GateKind::Buf => get(0),
        GateKind::Not => not1(get(0)),
        GateKind::And => reduce_bin(gate, values, and2),
        GateKind::Or => reduce_bin(gate, values, or2),
        GateKind::Mux2 => mux2(gate, values),
        GateKind::Xor => reduce_bin(gate, values, xor2),
        GateKind::Xnor => reduce_bin(gate, values, xnor2),
        GateKind::Nand => not1(reduce_bin(gate, values, and2)),
        GateKind::Nor => not1(reduce_bin(gate, values, or2)),
        GateKind::ControlledBuffer => eval_controlled_buffer(gate, values),
        GateKind::Rom4 | GateKind::Pla => eval_table4(gate, values),
        // Multi-output kinds never reach the delayed wheel (see
        // schedule_timed_dirty); if they ever do, X is the honest answer.
        GateKind::Demux | GateKind::Comparator | GateKind::Adder => Logic::X,
        GateKind::Splitter { .. } | GateKind::BitExtender { .. } => Logic::X,
        GateKind::Counter | GateKind::ShiftReg4 => Logic::X,
        GateKind::OddParity => reduce_bin(gate, values, xor2),
        GateKind::Input
        | GateKind::Dff
        | GateKind::Tff
        | GateKind::Jkff
        | GateKind::Latch
        | GateKind::Sr
        | GateKind::Ram8 => Logic::X,
    }
}

const fn is_edge_seq(kind: GateKind) -> bool {
    matches!(
        kind,
        GateKind::Dff | GateKind::Tff | GateKind::Jkff | GateKind::Counter | GateKind::ShiftReg4
    )
}

const fn clock_index(kind: GateKind) -> usize {
    match kind {
        GateKind::Jkff => 2,
        GateKind::Counter => 0,
        _ => 1,
    }
}

fn sample_edge_next(
    kind: GateKind,
    inputs: &[NodeId],
    get: impl Fn(&str) -> Logic,
    previous_q: Logic,
) -> Logic {
    let q = if previous_q.is_known() {
        previous_q
    } else {
        Logic::Zero
    };
    match kind {
        GateKind::Dff => {
            let reset = inputs
                .get(2)
                .map(|node| get(&node.0))
                .unwrap_or(Logic::Zero);
            match reset {
                Logic::One => Logic::Zero,
                Logic::Zero => inputs.first().map(|node| get(&node.0)).unwrap_or(Logic::X),
                Logic::X | Logic::Z => Logic::X,
            }
        }
        GateKind::Tff => match inputs
            .first()
            .map(|node| get(&node.0))
            .unwrap_or(Logic::Zero)
        {
            Logic::One => not1(q),
            Logic::Zero => q,
            Logic::X | Logic::Z => Logic::X,
        },
        GateKind::Jkff => {
            let j = inputs
                .first()
                .map(|node| get(&node.0))
                .unwrap_or(Logic::Zero);
            let k = inputs
                .get(1)
                .map(|node| get(&node.0))
                .unwrap_or(Logic::Zero);
            match (j, k) {
                (Logic::Zero, Logic::Zero) => q,
                (Logic::Zero, Logic::One) => Logic::Zero,
                (Logic::One, Logic::Zero) => Logic::One,
                (Logic::One, Logic::One) => not1(q),
                _ => Logic::X,
            }
        }
        _ => Logic::X,
    }
}

fn eval_latch(gate: &Gate, values: &BTreeMap<String, Logic>) -> Logic {
    let get = |index: usize| {
        gate.inputs
            .get(index)
            .and_then(|node| values.get(&node.0))
            .copied()
            .unwrap_or(Logic::X)
    };
    let previous = values
        .get(&gate.output.0)
        .copied()
        .filter(|value| value.is_known())
        .unwrap_or(Logic::Zero);
    match get(1) {
        Logic::One => get(0),
        Logic::Zero => previous,
        Logic::X | Logic::Z => Logic::X,
    }
}

/// Controlled Buffer (tri-state): EN=1 passes IN through (X included),
/// EN=0 presents high impedance Z, and an
/// unknown EN fails closed to X. Resolution against co-drivers happens in
/// `apply_drive_at`/`resolve_drivers`.
fn eval_controlled_buffer(gate: &Gate, values: &BTreeMap<String, Logic>) -> Logic {
    let get = |index: usize| {
        gate.inputs
            .get(index)
            .map(|node| values.get(&node.0).copied().unwrap_or(Logic::X))
            .unwrap_or(Logic::X)
    };
    let input = get(0);
    match get(1) {
        Logic::One => input,
        Logic::Zero => Logic::Z,
        Logic::X | Logic::Z => Logic::X,
    }
}

/// Level-sensitive SR latch, mirroring the JS engine's committed `SR` arm:
/// the forbidden known S=R=1 pair yields X, a known asserted control
/// dominates an unknown partner, an unknown control is otherwise inactive,
/// and a hold resolves an unknown stored bit to the power-up value 0.
fn eval_sr(gate: &Gate, values: &BTreeMap<String, Logic>) -> Logic {
    let get = |index: usize| {
        gate.inputs
            .get(index)
            .and_then(|node| values.get(&node.0))
            .copied()
            .unwrap_or(Logic::Zero)
    };
    let previous = values
        .get(&gate.output.0)
        .copied()
        .filter(|value| value.is_known())
        .unwrap_or(Logic::Zero);
    let s = get(0);
    let r = get(1);
    if s == Logic::One && r == Logic::One {
        Logic::X
    } else if s == Logic::One {
        Logic::One
    } else if r == Logic::One {
        Logic::Zero
    } else {
        previous
    }
}

fn initial_ram8_words(contents: Option<&str>) -> [Logic; 8] {
    let mut words = [Logic::Zero; 8];
    if let Some(source) = contents
        .filter(|source| source.len() == 8 && source.bytes().all(|bit| bit == b'0' || bit == b'1'))
    {
        for (word, bit) in words.iter_mut().zip(source.bytes()) {
            *word = if bit == b'1' { Logic::One } else { Logic::Zero };
        }
    }
    words
}

/// Four-word table lookup shared by Rom4 (programmed ROM) and Pla (the
/// scalar PLA subset, where the programmed table is the entire semantics).
/// Inputs are A1 (index 0), A0 (index 1); word i of the `contents` table
/// (four 0/1 chars, LSB-address first; `None` keeps the 1010 default)
/// drives the output. Four-state rule: any X/Z address bit leaves the
/// output X — the addressed word cannot be named.
fn eval_table4(gate: &Gate, values: &BTreeMap<String, Logic>) -> Logic {
    let get = |index: usize| {
        gate.inputs
            .get(index)
            .and_then(|node| values.get(&node.0))
            .copied()
            .unwrap_or(Logic::Zero)
    };
    let a1 = get(0);
    let a0 = get(1);
    if !a1.is_known() || !a0.is_known() {
        return Logic::X;
    }
    let index = (usize::from(a1 == Logic::One) << 1) | usize::from(a0 == Logic::One);
    let table: [Logic; 4] = match gate.contents.as_deref() {
        Some(chars) if chars.len() == 4 && chars.chars().all(|c| c == '0' || c == '1') => {
            let mut table = [Logic::Zero; 4];
            for (slot, c) in table.iter_mut().zip(chars.chars()) {
                *slot = if c == '1' { Logic::One } else { Logic::Zero };
            }
            table
        }
        _ => [Logic::One, Logic::Zero, Logic::One, Logic::Zero],
    };
    table[index]
}

/// 1:2 demultiplexer. Inputs are D (0), S (1); primary output is Y0, the
/// first extra output is Y1.
///
/// Four-state rules (authored clean-room semantics):
/// - S=0: Y0=D, Y1=0. S=1: Y0=0, Y1=D — the unselected leg drives 0, never Z.
/// - S=X or S=Z: both legs X. The select cannot resolve which leg is active,
///   so neither output may claim a definite value even when D is known.
/// - Missing select net defaults to 0 (unconnected select = always leg 0),
///   matching how `mux2` treats a missing input as decisive-zero.
fn eval_demux(gate: &Gate, values: &BTreeMap<String, Logic>) -> (Logic, Vec<Logic>) {
    let get = |index: usize| {
        gate.inputs
            .get(index)
            .and_then(|node| values.get(&node.0))
            .copied()
            .unwrap_or(Logic::X)
    };
    let d = get(0);
    let s = get(1);
    match s {
        Logic::Zero => (d, vec![Logic::Zero]),
        Logic::One => (Logic::Zero, vec![d]),
        Logic::X | Logic::Z => (Logic::X, vec![Logic::X]),
    }
}

/// Scalar magnitude comparator. Inputs are A (0), B (1); primary output is
/// EQ, extras carry GT then LT.
///
/// Four-state rules (authored clean-room semantics):
/// - A and B both known: exactly one of GT/EQ/LT is 1, the other two are 0.
/// - Any operand X or Z: all three outputs X. This scalar gate sees only one
///   bit per operand, so there is no other bit that could disprove equality;
///   equality is undecidable under an unknown operand.
fn eval_comparator(gate: &Gate, values: &BTreeMap<String, Logic>) -> (Logic, Vec<Logic>) {
    let get = |index: usize| {
        gate.inputs
            .get(index)
            .and_then(|node| values.get(&node.0))
            .copied()
            .unwrap_or(Logic::X)
    };
    let a = get(0);
    let b = get(1);
    if !a.is_known() || !b.is_known() {
        return (Logic::X, vec![Logic::X, Logic::X]);
    }
    match (a, b) {
        (Logic::One, Logic::One) | (Logic::Zero, Logic::Zero) => {
            (Logic::One, vec![Logic::Zero, Logic::Zero])
        }
        (Logic::One, Logic::Zero) => (Logic::Zero, vec![Logic::One, Logic::Zero]),
        (Logic::Zero, Logic::One) => (Logic::Zero, vec![Logic::Zero, Logic::One]),
        _ => (Logic::X, vec![Logic::X, Logic::X]),
    }
}

/// One-bit full adder. Inputs are A (0), B (1), CIN (2); primary output is
/// SUM, the first extra output carries COUT.
///
/// Four-state rules (authored clean-room semantics, IEEE-1364 style):
/// - SUM = A xor B xor CIN: XOR has no controlling value, so any X/Z
///   operand leaves SUM unknown.
/// - COUT = majority(A,B,CIN) computed with AND/OR dominance: a controlling
///   input resolves the carry even when another operand is unknown
///   (A=1,B=1 forces COUT=1 with CIN=X; A=0,B=1,CIN=X leaves COUT=X).
fn eval_adder(gate: &Gate, values: &BTreeMap<String, Logic>) -> (Logic, Vec<Logic>) {
    let get = |index: usize| {
        gate.inputs
            .get(index)
            .and_then(|node| values.get(&node.0))
            .copied()
            .unwrap_or(Logic::X)
    };
    let a = get(0);
    let b = get(1);
    let cin = get(2);
    let sum = xor2(xor2(a, b), cin);
    let cout = or2(and2(a, b), or2(and2(a, cin), and2(b, cin)));
    (sum, vec![cout])
}

/// Logisim Splitter (common even-split case), scalar arm. Inputs are the
/// trunk bits LSB first; leg j is the primary output when j == 0 and
/// extra_outputs[j-1] otherwise. Scalar nets carry one bit, so the honest
/// scalar contract is width == fanout (leg j = trunk bit j). Wider legs
/// fail closed to X on every leg — the packed layers (packed_split) own
/// multi-bit legs.
fn eval_splitter(gate: &Gate, values: &BTreeMap<String, Logic>) -> (Logic, Vec<Logic>) {
    let GateKind::Splitter { width, fanout } = gate.kind else {
        return (Logic::X, Vec::new());
    };
    let (width, fanout) = (width as usize, fanout as usize);
    if fanout == 0 || width / fanout != 1 || gate.inputs.len() != width {
        return (Logic::X, vec![Logic::X; fanout.saturating_sub(1)]);
    }
    let leg = |index: usize| {
        gate.inputs
            .get(index)
            .and_then(|node| values.get(&node.0))
            .copied()
            .unwrap_or(Logic::X)
    };
    let legs: Vec<Logic> = (0..fanout).map(leg).collect();
    (legs[0], legs[1..].to_vec())
}

/// Logisim Bit Extender, scalar arm. Inputs are the input bits LSB first;
/// output bit k is the primary output when k == 0 and extra_outputs[k-1]
/// otherwise. Bits below in_width pass through; bits at or above in_width
/// fill with 0 (zero extension) or the sign bit (sign extension). An X/Z
/// sign bit taints exactly the extension bits.
fn eval_bit_extender(gate: &Gate, values: &BTreeMap<String, Logic>) -> (Logic, Vec<Logic>) {
    let GateKind::BitExtender {
        in_width,
        out_width,
        sign,
    } = gate.kind
    else {
        return (Logic::X, Vec::new());
    };
    let (in_width, out_width) = (in_width as usize, out_width as usize);
    let bit = |index: usize| {
        gate.inputs
            .get(index)
            .and_then(|node| values.get(&node.0))
            .copied()
            .unwrap_or(Logic::X)
    };
    if out_width == 0 {
        return (Logic::X, Vec::new());
    }
    let fill = if sign {
        bit(in_width.saturating_sub(1))
    } else {
        Logic::Zero
    };
    let mut bits = Vec::with_capacity(out_width);
    for k in 0..out_width {
        bits.push(if k < in_width { bit(k) } else { fill });
    }
    (bits[0], bits[1..].to_vec())
}

/// N-input odd parity. Output is 1 when an odd number of inputs is 1, 0
/// when an even number is 1. Z counts as neither 0 nor 1; any X or Z input
/// makes the parity undecidable, so the output is X.
fn eval_odd_parity(gate: &Gate, values: &BTreeMap<String, Logic>) -> Logic {
    if gate.inputs.is_empty() {
        // Zero inputs: zero ones is even, so parity is 0.
        return Logic::Zero;
    }
    if gate
        .inputs
        .iter()
        .any(|node| !values.get(&node.0).copied().unwrap_or(Logic::X).is_known())
    {
        return Logic::X;
    }
    reduce_bin(gate, values, xor2)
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
        extra_outputs: vec![],
        contents: None,
    });
    n.add_gate(Gate {
        id: GateId("g_not".into()),
        kind: GateKind::Not,
        inputs: vec![NodeId("a".into())],
        output: NodeId("n1".into()),
        drive: None,
        extra_outputs: vec![],
        contents: None,
    });
    n.add_gate(Gate {
        id: GateId("out_y".into()),
        kind: GateKind::Output,
        inputs: vec![NodeId("n1".into())],
        output: NodeId("y".into()),
        drive: None,
        extra_outputs: vec![],
        contents: None,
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
        extra_outputs: vec![],
        contents: None,
    });
    n.add_gate(Gate {
        id: GateId("in_b".into()),
        kind: GateKind::Input,
        inputs: vec![],
        output: NodeId("b".into()),
        drive: Some(Logic::One),
        extra_outputs: vec![],
        contents: None,
    });
    n.add_gate(Gate {
        id: GateId("g_and".into()),
        kind: GateKind::And,
        inputs: vec![NodeId("a".into()), NodeId("b".into())],
        output: NodeId("y".into()),
        drive: None,
        extra_outputs: vec![],
        contents: None,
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

    #[test]
    fn timed_aliased_output_probe_does_not_retain_a_stale_driver() {
        let mut netlist = Netlist::new();
        netlist.add_gate(Gate {
            id: GateId("in".into()),
            kind: GateKind::Input,
            inputs: vec![],
            output: NodeId("a".into()),
            drive: Some(Logic::Zero),
            extra_outputs: vec![],
            contents: None,
        });
        netlist.add_gate(Gate {
            id: GateId("not".into()),
            kind: GateKind::Not,
            inputs: vec![NodeId("a".into())],
            output: NodeId("y".into()),
            drive: None,
            extra_outputs: vec![],
            contents: None,
        });
        // The editor represents an output component as a probe aliasing its
        // observed net, so it must not become another timed driver.
        netlist.add_gate(Gate {
            id: GateId("out".into()),
            kind: GateKind::Output,
            inputs: vec![NodeId("y".into())],
            output: NodeId("y".into()),
            drive: None,
            extra_outputs: vec![],
            contents: None,
        });

        let mut engine = Engine::new(netlist);
        let first = engine.settle_timed(100);
        assert_eq!(first.values.get("y"), Some(&'1'));
        assert!(first
            .transitions
            .iter()
            .all(|transition| transition.value != 'X'));

        engine.set_input("in", Logic::One).unwrap();
        let second = engine.settle_timed(100);
        assert_eq!(second.values.get("y"), Some(&'0'));
        assert!(second
            .transitions
            .iter()
            .all(|transition| transition.value != 'X'));
    }

    #[test]
    fn dff_captures_on_rising_edge_and_honors_sync_reset() {
        let mut netlist = Netlist::new();
        for (id, node, drive) in [
            ("d_in", "d", Logic::One),
            ("clk_in", "clk", Logic::Zero),
            ("rst_in", "rst", Logic::Zero),
        ] {
            netlist.add_gate(Gate {
                id: GateId(id.into()),
                kind: GateKind::Input,
                inputs: vec![],
                output: NodeId(node.into()),
                drive: Some(drive),
                extra_outputs: vec![],
                contents: None,
            });
        }
        netlist.add_gate(Gate {
            id: GateId("dff".into()),
            kind: GateKind::Dff,
            inputs: vec![
                NodeId("d".into()),
                NodeId("clk".into()),
                NodeId("rst".into()),
            ],
            output: NodeId("q".into()),
            drive: None,
            extra_outputs: vec![],
            contents: None,
        });
        let mut engine = Engine::new(netlist);
        engine.settle();
        engine.set_input("clk_in", Logic::One).unwrap();
        engine.settle();
        assert_eq!(engine.get("q"), Logic::One);
        engine.set_input("clk_in", Logic::Zero).unwrap();
        engine.set_input("rst_in", Logic::One).unwrap();
        engine.settle();
        assert_eq!(engine.get("q"), Logic::One);
        engine.set_input("clk_in", Logic::One).unwrap();
        engine.settle();
        assert_eq!(engine.get("q"), Logic::Zero);
    }

    #[test]
    fn ram8_persists_a_written_bit() {
        let mut netlist = Netlist::new();
        for (id, node, drive) in [
            ("a2", "a2", Logic::Zero),
            ("a1", "a1", Logic::Zero),
            ("a0", "a0", Logic::Zero),
            ("we", "we", Logic::One),
            ("data", "data", Logic::One),
        ] {
            netlist.add_gate(Gate {
                id: GateId(id.into()),
                kind: GateKind::Input,
                inputs: vec![],
                output: NodeId(node.into()),
                drive: Some(drive),
                extra_outputs: vec![],
                contents: None,
            });
        }
        netlist.add_gate(Gate {
            id: GateId("ram".into()),
            kind: GateKind::Ram8,
            inputs: ["a2", "a1", "a0", "we", "data"]
                .iter()
                .map(|node| NodeId((*node).into()))
                .collect(),
            output: NodeId("q".into()),
            drive: None,
            extra_outputs: vec![],
            contents: None,
        });
        let mut engine = Engine::new(netlist);
        engine.settle();
        assert_eq!(engine.get("q"), Logic::One);
        engine.set_input("we", Logic::Zero).unwrap();
        engine.set_input("data", Logic::Zero).unwrap();
        engine.settle();
        assert_eq!(engine.get("q"), Logic::One);
    }

    #[test]
    fn ram8_seeds_saved_contents_once_and_keeps_writes() {
        for (contents, timed) in ["10000001", "invalid", "1010", "101X0101"]
            .into_iter()
            .flat_map(|contents| [(contents, false), (contents, true)])
        {
            let settle = |engine: &mut Engine| {
                if timed {
                    engine.settle_timed(100);
                } else {
                    engine.settle();
                }
            };
            let mut netlist = Netlist::new();
            for id in ["a2", "a1", "a0", "we", "data"] {
                netlist.add_gate(Gate {
                    id: GateId(id.into()),
                    kind: GateKind::Input,
                    inputs: vec![],
                    output: NodeId(id.into()),
                    drive: Some(Logic::Zero),
                    extra_outputs: vec![],
                    contents: None,
                });
            }
            netlist.add_gate(Gate {
                id: GateId("ram".into()),
                kind: GateKind::Ram8,
                inputs: ["a2", "a1", "a0", "we", "data"]
                    .iter()
                    .map(|id| NodeId((*id).into()))
                    .collect(),
                output: NodeId("q".into()),
                drive: None,
                extra_outputs: vec![],
                contents: Some(contents.into()),
            });
            let mut engine = Engine::new(netlist);
            for address in 0..8 {
                engine
                    .set_input(
                        "a2",
                        if address & 4 != 0 {
                            Logic::One
                        } else {
                            Logic::Zero
                        },
                    )
                    .unwrap();
                engine
                    .set_input(
                        "a1",
                        if address & 2 != 0 {
                            Logic::One
                        } else {
                            Logic::Zero
                        },
                    )
                    .unwrap();
                engine
                    .set_input(
                        "a0",
                        if address & 1 != 0 {
                            Logic::One
                        } else {
                            Logic::Zero
                        },
                    )
                    .unwrap();
                settle(&mut engine);
                assert_eq!(
                    engine.get("q"),
                    if contents == "10000001" && (address == 0 || address == 7) {
                        Logic::One
                    } else {
                        Logic::Zero
                    }
                );
            }
            engine.set_input("we", Logic::One).unwrap();
            settle(&mut engine);
            engine.set_input("we", Logic::Zero).unwrap();
            settle(&mut engine);
            assert_eq!(engine.get("q"), Logic::Zero);
        }
    }

    #[test]
    fn nand_nor_mux2_match_js_scalar_semantics() {
        let mut netlist = Netlist::new();
        for (id, node, drive) in [
            ("a_in", "a", Logic::One),
            ("b_in", "b", Logic::Zero),
            ("s_in", "s", Logic::Zero),
        ] {
            netlist.add_gate(Gate {
                id: GateId(id.into()),
                kind: GateKind::Input,
                inputs: vec![],
                output: NodeId(node.into()),
                drive: Some(drive),
                extra_outputs: vec![],
                contents: None,
            });
        }
        netlist.add_gate(Gate {
            id: GateId("nand".into()),
            kind: GateKind::Nand,
            inputs: vec![NodeId("a".into()), NodeId("b".into())],
            output: NodeId("nand_y".into()),
            drive: None,
            extra_outputs: vec![],
            contents: None,
        });
        netlist.add_gate(Gate {
            id: GateId("nor".into()),
            kind: GateKind::Nor,
            inputs: vec![NodeId("a".into()), NodeId("b".into())],
            output: NodeId("nor_y".into()),
            drive: None,
            extra_outputs: vec![],
            contents: None,
        });
        netlist.add_gate(Gate {
            id: GateId("mux".into()),
            kind: GateKind::Mux2,
            inputs: vec![NodeId("a".into()), NodeId("b".into()), NodeId("s".into())],
            output: NodeId("mux_y".into()),
            drive: None,
            extra_outputs: vec![],
            contents: None,
        });
        let mut engine = Engine::new(netlist);
        engine.settle();
        assert_eq!(engine.get("nand_y"), Logic::One);
        assert_eq!(engine.get("nor_y"), Logic::Zero);
        assert_eq!(engine.get("mux_y"), Logic::One);
        engine.set_input("s_in", Logic::One).unwrap();
        engine.settle();
        assert_eq!(engine.get("mux_y"), Logic::Zero);
        engine.set_input("s_in", Logic::X).unwrap();
        engine.settle();
        assert_eq!(engine.get("mux_y"), Logic::X);
    }

    #[test]
    fn unknown_gate_kind_does_not_deserialize_as_buf() {
        let parsed: Result<GateKind, _> = serde_json::from_str("\"FUTURE_GATE\"");
        assert!(parsed.is_err());
        let tff: GateKind = serde_json::from_str("\"TFF\"").unwrap();
        assert_eq!(tff, GateKind::Tff);
        assert_ne!(tff, GateKind::Buf);
        let buf: GateKind = serde_json::from_str("\"BUF\"").unwrap();
        assert_eq!(buf, GateKind::Buf);
        let mux: GateKind = serde_json::from_str("\"MUX2\"").unwrap();
        assert_eq!(mux, GateKind::Mux2);
    }

    fn input_gate(id: &str, node: &str, drive: Logic) -> Gate {
        Gate {
            id: GateId(id.into()),
            kind: GateKind::Input,
            inputs: vec![],
            output: NodeId(node.into()),
            drive: Some(drive),
            extra_outputs: vec![],
            contents: None,
        }
    }

    #[test]
    fn rom4_honors_per_gate_contents_and_x_address() {
        let mut netlist = Netlist::new();
        netlist.add_gate(input_gate("a1", "a1", Logic::Zero));
        netlist.add_gate(input_gate("a0", "a0", Logic::Zero));
        netlist.add_gate(Gate {
            id: GateId("rom".into()),
            kind: GateKind::Rom4,
            inputs: vec![NodeId("a1".into()), NodeId("a0".into())],
            output: NodeId("y".into()),
            drive: None,
            extra_outputs: vec![],
            contents: Some("0110".into()),
        });
        let mut engine = Engine::new(netlist);
        engine.settle();
        assert_eq!(engine.get("y"), Logic::Zero); // word 0 = '0'
        engine.set_input("a0", Logic::One).unwrap();
        engine.settle();
        assert_eq!(engine.get("y"), Logic::One); // word 1 = '1'
        engine.set_input("a0", Logic::X).unwrap();
        engine.settle();
        assert_eq!(engine.get("y"), Logic::X); // X address -> X output
    }

    #[test]
    fn ram8_x_data_on_write_poisons_the_cell_until_overwritten() {
        let mut netlist = Netlist::new();
        netlist.add_gate(input_gate("we", "we", Logic::One));
        netlist.add_gate(input_gate("d", "d", Logic::One));
        netlist.add_gate(input_gate("z2", "z2", Logic::Zero));
        netlist.add_gate(input_gate("z1", "z1", Logic::Zero));
        netlist.add_gate(input_gate("z0", "z0", Logic::Zero));
        netlist.add_gate(Gate {
            id: GateId("ram".into()),
            kind: GateKind::Ram8,
            inputs: vec![
                NodeId("z2".into()),
                NodeId("z1".into()),
                NodeId("z0".into()),
                NodeId("we".into()),
                NodeId("d".into()),
            ],
            output: NodeId("q".into()),
            drive: None,
            extra_outputs: vec![],
            contents: None,
        });
        let mut engine = Engine::new(netlist);
        engine.settle();
        assert_eq!(engine.get("q"), Logic::One); // wrote 1 at address 0
        engine.set_input("d", Logic::X).unwrap();
        engine.settle();
        assert_eq!(engine.get("q"), Logic::X); // X data written as X
        engine.set_input("we", Logic::Zero).unwrap();
        engine.set_input("d", Logic::Zero).unwrap();
        engine.settle();
        assert_eq!(engine.get("q"), Logic::X); // poisoned until overwritten
        engine.set_input("we", Logic::One).unwrap();
        engine.settle();
        assert_eq!(engine.get("q"), Logic::Zero); // overwritten with known 0
    }

    #[test]
    fn counter_increments_on_rise_and_saturates_at_three() {
        let mut netlist = Netlist::new();
        netlist.add_gate(input_gate("clk_in", "clk", Logic::Zero));
        netlist.add_gate(Gate {
            id: GateId("cnt".into()),
            kind: GateKind::Counter,
            inputs: vec![NodeId("clk".into())],
            output: NodeId("q0".into()),
            drive: None,
            extra_outputs: vec![NodeId("q1".into())],
            contents: None,
        });
        let mut engine = Engine::new(netlist);
        engine.settle();
        assert_eq!(
            (engine.get("q0"), engine.get("q1")),
            (Logic::Zero, Logic::Zero)
        );
        for expected in [1u8, 2, 3, 3] {
            engine.set_input("clk_in", Logic::One).unwrap();
            engine.settle();
            let lo = if expected & 1 == 1 {
                Logic::One
            } else {
                Logic::Zero
            };
            let hi = if expected & 2 == 2 {
                Logic::One
            } else {
                Logic::Zero
            };
            assert_eq!(
                (engine.get("q0"), engine.get("q1")),
                (lo, hi),
                "count after {expected} rises"
            );
            engine.set_input("clk_in", Logic::Zero).unwrap();
            engine.settle();
        }
        // An X clock never produces an edge.
        engine.set_input("clk_in", Logic::X).unwrap();
        engine.settle();
        engine.set_input("clk_in", Logic::One).unwrap();
        engine.settle();
        assert_eq!(
            (engine.get("q0"), engine.get("q1")),
            (Logic::One, Logic::One),
            "X->1 is not a rise"
        );
    }

    #[test]
    fn shift_reg4_shifts_serial_data_left_on_rise() {
        let mut netlist = Netlist::new();
        netlist.add_gate(input_gate("d_in", "d", Logic::Zero));
        netlist.add_gate(input_gate("clk_in", "clk", Logic::Zero));
        netlist.add_gate(Gate {
            id: GateId("sh".into()),
            kind: GateKind::ShiftReg4,
            inputs: vec![NodeId("d".into()), NodeId("clk".into())],
            output: NodeId("q0".into()),
            drive: None,
            extra_outputs: vec![
                NodeId("q1".into()),
                NodeId("q2".into()),
                NodeId("q3".into()),
            ],
            contents: None,
        });
        let mut engine = Engine::new(netlist);
        engine.settle();
        let pulse = |engine: &mut Engine, d: Logic| {
            engine.set_input("d_in", d).unwrap();
            engine.set_input("clk_in", Logic::One).unwrap();
            engine.settle();
            engine.set_input("clk_in", Logic::Zero).unwrap();
            engine.settle();
        };
        pulse(&mut engine, Logic::One);
        pulse(&mut engine, Logic::Zero);
        pulse(&mut engine, Logic::One);
        pulse(&mut engine, Logic::One);
        assert_eq!(
            (
                engine.get("q0"),
                engine.get("q1"),
                engine.get("q2"),
                engine.get("q3")
            ),
            (Logic::One, Logic::One, Logic::Zero, Logic::One),
            "shift-left of serial stream 1,0,1,1"
        );
        pulse(&mut engine, Logic::X);
        assert_eq!(
            (
                engine.get("q0"),
                engine.get("q1"),
                engine.get("q2"),
                engine.get("q3")
            ),
            (Logic::X, Logic::One, Logic::One, Logic::Zero),
            "X serial data taints exactly Q0"
        );
    }

    #[test]
    fn controlled_buffer_tri_state_rules() {
        let mut netlist = Netlist::new();
        netlist.add_gate(input_gate("in_A", "a", Logic::Zero));
        netlist.add_gate(input_gate("in_EN", "en", Logic::Zero));
        netlist.add_gate(Gate {
            id: GateId("cb".into()),
            kind: GateKind::ControlledBuffer,
            inputs: vec![NodeId("a".into()), NodeId("en".into())],
            output: NodeId("y".into()),
            drive: None,
            extra_outputs: vec![],
            contents: None,
        });
        netlist.add_gate(Gate {
            id: GateId("obs".into()),
            kind: GateKind::Buf,
            inputs: vec![NodeId("y".into())],
            output: NodeId("obs_y".into()),
            drive: None,
            extra_outputs: vec![],
            contents: None,
        });
        let mut engine = Engine::new(netlist);
        engine.settle();
        // EN=0: high impedance — the lone buffer leaves the net (and the
        // observing BUF) at Z.
        engine.set_input("in_A", Logic::One).unwrap();
        engine.settle();
        assert_eq!(engine.get("obs_y"), Logic::Z);
        // EN=1: passthrough, including a known value.
        engine.set_input("in_EN", Logic::One).unwrap();
        engine.settle();
        assert_eq!(engine.get("obs_y"), Logic::One);
        engine.set_input("in_A", Logic::Zero).unwrap();
        engine.settle();
        assert_eq!(engine.get("obs_y"), Logic::Zero);
        // Unknown control fails closed to X; unknown data passes through as X.
        engine.set_input("in_EN", Logic::X).unwrap();
        engine.settle();
        assert_eq!(engine.get("obs_y"), Logic::X);
        engine.set_input("in_EN", Logic::One).unwrap();
        engine.set_input("in_A", Logic::X).unwrap();
        engine.settle();
        assert_eq!(engine.get("obs_y"), Logic::X);
        // Z data passes through unchanged on an enabled buffer.
        engine.set_input("in_A", Logic::Z).unwrap();
        engine.settle();
        assert_eq!(engine.get("obs_y"), Logic::Z);
    }
}
