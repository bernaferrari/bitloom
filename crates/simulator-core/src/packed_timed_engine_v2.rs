use crate::logic::Logic;
use crate::packed::{
    create_packed_ram_state, create_packed_register_state, packed_add, packed_and, packed_concat,
    packed_decoder, packed_equal, packed_mux, packed_not, packed_or, packed_shift, packed_slice,
    packed_split, packed_sub, packed_unsigned_less_than, packed_xor, read_packed_ram,
    resolve_packed_drivers, step_packed_counter, step_packed_register, write_packed_ram,
    PackedBitResolution, PackedLogic, PackedRamState, PackedRegisterState, PackedShiftDirection,
    ResolutionClass,
};
use crate::packed_netlist_v2::{
    FlatPackedNetlistV2, PackedBinaryOpV2, PackedGateV2, PackedShiftDirectionV2,
};
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};

const MAX_EVENTS: usize = 100_000;
const JSON_SAFE_INTEGER_MAX: u64 = 9_007_199_254_740_991;

#[derive(Clone, Debug)]
struct DriveEvent {
    sequence: u64,
    gate_id: String,
    node: String,
    value: PackedLogic,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PackedTimedTransitionV2 {
    pub time_ps: u64,
    pub gate_id: String,
    pub node: String,
    pub value: PackedLogic,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PackedTimedStepResultV2 {
    pub events: usize,
    pub oscillation: bool,
    pub time_ps: u64,
    pub transitions: Vec<PackedTimedTransitionV2>,
    pub values: BTreeMap<String, PackedLogic>,
    pub resolution: BTreeMap<String, Vec<PackedBitResolution>>,
}

fn filled(width: usize, bit: Logic) -> PackedLogic {
    PackedLogic::new(vec![bit; width]).expect("validated width")
}

fn possibilities(bit: Logic) -> &'static [bool] {
    match bit {
        Logic::Zero => &[false],
        Logic::One => &[true],
        Logic::X | Logic::Z => &[false, true],
    }
}

fn behavioral(bit: Logic) -> Logic {
    if bit == Logic::Z {
        Logic::X
    } else {
        bit
    }
}

fn edge_write_enable(previous: Logic, current: Logic, write_enable: Logic) -> Logic {
    let mut outcomes = BTreeSet::new();
    for prior in possibilities(previous) {
        for next in possibilities(current) {
            for enabled in possibilities(write_enable) {
                outcomes.insert(!prior && *next && *enabled);
            }
        }
    }
    if outcomes.len() != 1 {
        Logic::X
    } else if outcomes.contains(&true) {
        Logic::One
    } else {
        Logic::Zero
    }
}

pub struct PackedTimedEngineV2 {
    netlist: FlatPackedNetlistV2,
    widths: BTreeMap<String, usize>,
    values: BTreeMap<String, PackedLogic>,
    drives: BTreeMap<String, BTreeMap<String, PackedLogic>>,
    fanout: BTreeMap<String, Vec<usize>>,
    input_gates: BTreeMap<String, (String, usize)>,
    registers: BTreeMap<String, PackedRegisterState>,
    counters: BTreeMap<String, PackedRegisterState>,
    memories: BTreeMap<String, PackedRamState>,
    memory_clocks: BTreeMap<String, Logic>,
    queue: BTreeMap<u64, Vec<DriveEvent>>,
    resolution: BTreeMap<String, Vec<PackedBitResolution>>,
    sequence: u64,
    time_ps: u64,
    default_delay_ps: u64,
}

impl PackedTimedEngineV2 {
    pub fn new(netlist: FlatPackedNetlistV2, default_delay_ps: u64) -> Result<Self, String> {
        if default_delay_ps > JSON_SAFE_INTEGER_MAX {
            return Err("default delay exceeds the JSON safe integer range".into());
        }
        let widths = netlist
            .nodes
            .iter()
            .map(|node| (node.id.clone(), node.width))
            .collect::<BTreeMap<_, _>>();
        let values = widths
            .iter()
            .map(|(node, width)| (node.clone(), filled(*width, Logic::Z)))
            .collect();
        let resolution = widths
            .iter()
            .map(|(node, width)| {
                (
                    node.clone(),
                    (0..*width)
                        .map(|bit_index| PackedBitResolution {
                            bit_index,
                            value: Logic::Z,
                            classification: ResolutionClass::Undriven,
                            contributing_driver_ids: Vec::new(),
                        })
                        .collect(),
                )
            })
            .collect();
        let mut engine = Self {
            netlist,
            widths,
            values,
            drives: BTreeMap::new(),
            fanout: BTreeMap::new(),
            input_gates: BTreeMap::new(),
            registers: BTreeMap::new(),
            counters: BTreeMap::new(),
            memories: BTreeMap::new(),
            memory_clocks: BTreeMap::new(),
            queue: BTreeMap::new(),
            resolution,
            sequence: 0,
            time_ps: 0,
            default_delay_ps,
        };
        for (index, gate) in engine.netlist.gates.iter().enumerate() {
            for input in input_nodes(gate) {
                engine
                    .fanout
                    .entry(input.to_owned())
                    .or_default()
                    .push(index);
            }
            if let PackedGateV2::Input {
                id, output, value, ..
            } = gate
            {
                engine
                    .input_gates
                    .insert(id.clone(), (output.clone(), value.width));
            }
        }
        let mut seeds = engine
            .netlist
            .gates
            .iter()
            .filter_map(|gate| match gate {
                PackedGateV2::Input {
                    id, output, value, ..
                } => Some((id.clone(), output.clone(), value.clone())),
                _ => None,
            })
            .collect::<Vec<_>>();
        for gate in &engine.netlist.gates {
            match gate {
                PackedGateV2::Register {
                    id,
                    output,
                    initial,
                    ..
                } => {
                    let state =
                        create_packed_register_state(engine.widths[output], initial.clone())
                            .map_err(|error| error.to_string())?;
                    seeds.push((id.clone(), output.clone(), state.value.clone()));
                    engine.registers.insert(id.clone(), state);
                }
                PackedGateV2::Counter {
                    id,
                    output,
                    initial,
                    ..
                } => {
                    let state =
                        create_packed_register_state(engine.widths[output], initial.clone())
                            .map_err(|error| error.to_string())?;
                    seeds.push((id.clone(), output.clone(), state.value.clone()));
                    engine.counters.insert(id.clone(), state);
                }
                PackedGateV2::Ram {
                    id,
                    address_width,
                    data_width,
                    initial,
                    ..
                } => {
                    engine.memories.insert(
                        id.clone(),
                        create_packed_ram_state(*address_width, *data_width, initial.clone())
                            .map_err(|error| error.to_string())?,
                    );
                    engine.memory_clocks.insert(id.clone(), Logic::Zero);
                }
                _ => {}
            }
        }
        for (id, output, value) in seeds {
            engine.schedule(id, output, value, 0);
        }
        Ok(engine)
    }

    pub fn schedule_input(
        &mut self,
        gate_id: &str,
        value: PackedLogic,
        time_ps: u64,
    ) -> Result<(), String> {
        let (node, width) = self
            .input_gates
            .get(gate_id)
            .cloned()
            .ok_or_else(|| format!("gate {gate_id} is not a packed input"))?;
        if width != value.width {
            return Err(format!("packed input {gate_id} width mismatch"));
        }
        if time_ps < self.time_ps || time_ps > JSON_SAFE_INTEGER_MAX {
            return Err("input time must be at or after current time".into());
        }
        self.schedule(gate_id.to_owned(), node, value, time_ps);
        Ok(())
    }

    pub fn settle_timed(&mut self) -> Result<PackedTimedStepResultV2, String> {
        let mut event_count = 0;
        let mut oscillation = false;
        let mut transitions = Vec::new();
        while let Some((&time_ps, _)) = self.queue.first_key_value() {
            if event_count >= MAX_EVENTS {
                oscillation = true;
                break;
            }
            self.time_ps = time_ps;
            let batch = self.queue.remove(&time_ps).unwrap_or_default();
            event_count += batch.len();
            let mut latest = BTreeMap::<(String, String), DriveEvent>::new();
            for event in batch {
                latest.insert((event.node.clone(), event.gate_id.clone()), event);
            }
            let mut events = latest.into_values().collect::<Vec<_>>();
            events.sort_by_key(|event| event.sequence);
            let mut affected_nodes = Vec::<(String, String)>::new();
            for event in events {
                self.drives
                    .entry(event.node.clone())
                    .or_default()
                    .insert(event.gate_id.clone(), event.value);
                if let Some((_, gate_id)) = affected_nodes
                    .iter_mut()
                    .find(|(node, _)| *node == event.node)
                {
                    *gate_id = event.gate_id;
                } else {
                    affected_nodes.push((event.node, event.gate_id));
                }
            }
            let mut changed_nodes = Vec::new();
            for (node, gate_id) in affected_nodes {
                let contributions = self.drives[&node]
                    .iter()
                    .map(|(id, value)| (id.clone(), value.clone()))
                    .collect::<Vec<_>>();
                let result =
                    resolve_packed_drivers(&contributions).map_err(|error| error.to_string())?;
                self.resolution.insert(node.clone(), result.bits);
                if self.values.get(&node) != Some(&result.value) {
                    self.values.insert(node.clone(), result.value.clone());
                    changed_nodes.push(node.clone());
                    transitions.push(PackedTimedTransitionV2 {
                        time_ps,
                        gate_id,
                        node,
                        value: result.value,
                    });
                }
            }
            let affected_gates = changed_nodes
                .iter()
                .flat_map(|node| self.fanout.get(node).into_iter().flatten().copied())
                .collect::<BTreeSet<_>>();
            let snapshot = self.values.clone();
            let register_snapshot = self.registers.clone();
            let counter_snapshot = self.counters.clone();
            let memory_snapshot = self.memories.clone();
            let memory_clock_snapshot = self.memory_clocks.clone();
            let mut next_registers = BTreeMap::new();
            let mut next_counters = BTreeMap::new();
            let mut next_memories = BTreeMap::new();
            let mut next_memory_clocks = BTreeMap::new();
            let mut pending = Vec::new();
            for index in affected_gates {
                let gate = &self.netlist.gates[index];
                let delay = gate_delay(gate).unwrap_or(self.default_delay_ps);
                let outputs = evaluate(
                    gate,
                    &snapshot,
                    &self.widths,
                    &register_snapshot,
                    &counter_snapshot,
                    &memory_snapshot,
                    &memory_clock_snapshot,
                    &mut next_registers,
                    &mut next_counters,
                    &mut next_memories,
                    &mut next_memory_clocks,
                )?;
                let output_time = time_ps
                    .checked_add(delay)
                    .filter(|value| *value <= JSON_SAFE_INTEGER_MAX)
                    .ok_or_else(|| "event time exceeds the JSON safe integer range".to_owned())?;
                pending.push((gate.id().to_owned(), output_time, outputs));
            }
            self.registers.extend(next_registers);
            self.counters.extend(next_counters);
            self.memories.extend(next_memories);
            self.memory_clocks.extend(next_memory_clocks);
            for (gate_id, output_time, outputs) in pending {
                for (node, value) in outputs {
                    self.schedule(gate_id.clone(), node, value, output_time);
                }
            }
        }
        Ok(PackedTimedStepResultV2 {
            events: event_count,
            oscillation,
            time_ps: self.time_ps,
            transitions,
            values: self.values.clone(),
            resolution: self.resolution.clone(),
        })
    }

    fn schedule(&mut self, gate_id: String, node: String, value: PackedLogic, time_ps: u64) {
        let event = DriveEvent {
            sequence: self.sequence,
            gate_id,
            node,
            value,
        };
        self.sequence += 1;
        self.queue.entry(time_ps).or_default().push(event);
    }
}

fn input_nodes(gate: &PackedGateV2) -> Vec<&str> {
    match gate {
        PackedGateV2::Input { .. } => Vec::new(),
        PackedGateV2::Unary { input, .. }
        | PackedGateV2::Decoder { input, .. }
        | PackedGateV2::Slice { input, .. }
        | PackedGateV2::Split { input, .. } => vec![input],
        PackedGateV2::Binary { left, right, .. } => vec![left, right],
        PackedGateV2::Mux {
            when_zero,
            when_one,
            select,
            ..
        } => vec![when_zero, when_one, select],
        PackedGateV2::Concat { inputs, .. } | PackedGateV2::Resolve { inputs, .. } => {
            inputs.iter().map(String::as_str).collect()
        }
        PackedGateV2::Shift { value, amount, .. } => vec![value, amount],
        PackedGateV2::Register {
            data, clock, reset, ..
        } => vec![data, clock, reset],
        PackedGateV2::Counter {
            clock,
            reset,
            enable,
            ..
        } => vec![clock, reset, enable],
        PackedGateV2::Ram {
            address,
            write_data,
            write_enable,
            clock,
            ..
        } => vec![address, write_data, write_enable, clock],
    }
}

fn gate_delay(gate: &PackedGateV2) -> Option<u64> {
    match gate {
        PackedGateV2::Unary { delay_ps, .. }
        | PackedGateV2::Binary { delay_ps, .. }
        | PackedGateV2::Mux { delay_ps, .. }
        | PackedGateV2::Decoder { delay_ps, .. }
        | PackedGateV2::Concat { delay_ps, .. }
        | PackedGateV2::Slice { delay_ps, .. }
        | PackedGateV2::Split { delay_ps, .. }
        | PackedGateV2::Shift { delay_ps, .. }
        | PackedGateV2::Resolve { delay_ps, .. } => *delay_ps,
        _ => Some(0),
    }
}

fn value<'a>(
    snapshot: &'a BTreeMap<String, PackedLogic>,
    node: &str,
) -> Result<&'a PackedLogic, String> {
    snapshot
        .get(node)
        .ok_or_else(|| format!("unknown packed node {node}"))
}

#[allow(clippy::too_many_arguments)]
fn evaluate(
    gate: &PackedGateV2,
    snapshot: &BTreeMap<String, PackedLogic>,
    widths: &BTreeMap<String, usize>,
    registers: &BTreeMap<String, PackedRegisterState>,
    counters: &BTreeMap<String, PackedRegisterState>,
    memories: &BTreeMap<String, PackedRamState>,
    memory_clocks: &BTreeMap<String, Logic>,
    next_registers: &mut BTreeMap<String, PackedRegisterState>,
    next_counters: &mut BTreeMap<String, PackedRegisterState>,
    next_memories: &mut BTreeMap<String, PackedRamState>,
    next_memory_clocks: &mut BTreeMap<String, Logic>,
) -> Result<Vec<(String, PackedLogic)>, String> {
    let output = |node: &str, result: PackedLogic| Ok(vec![(node.to_owned(), result)]);
    match gate {
        PackedGateV2::Input { .. } => Ok(Vec::new()),
        PackedGateV2::Unary {
            input,
            output: node,
            ..
        } => output(node, packed_not(value(snapshot, input)?)),
        PackedGateV2::Binary {
            op,
            left,
            right,
            output: node,
            ..
        } => {
            let result = match op {
                PackedBinaryOpV2::And => {
                    packed_and(value(snapshot, left)?, value(snapshot, right)?)
                }
                PackedBinaryOpV2::Or => packed_or(value(snapshot, left)?, value(snapshot, right)?),
                PackedBinaryOpV2::Xor => {
                    packed_xor(value(snapshot, left)?, value(snapshot, right)?)
                }
                PackedBinaryOpV2::Add => {
                    packed_add(value(snapshot, left)?, value(snapshot, right)?)
                }
                PackedBinaryOpV2::Sub => {
                    packed_sub(value(snapshot, left)?, value(snapshot, right)?)
                }
                PackedBinaryOpV2::Equal => {
                    packed_equal(value(snapshot, left)?, value(snapshot, right)?)
                }
                PackedBinaryOpV2::UnsignedLessThan => {
                    packed_unsigned_less_than(value(snapshot, left)?, value(snapshot, right)?)
                }
            }
            .map_err(|error| error.to_string())?;
            output(node, result)
        }
        PackedGateV2::Mux {
            when_zero,
            when_one,
            select,
            output: node,
            ..
        } => output(
            node,
            packed_mux(
                value(snapshot, when_zero)?,
                value(snapshot, when_one)?,
                value(snapshot, select)?,
            )
            .map_err(|error| error.to_string())?,
        ),
        PackedGateV2::Decoder {
            input,
            output: node,
            ..
        } => output(
            node,
            packed_decoder(value(snapshot, input)?).map_err(|error| error.to_string())?,
        ),
        PackedGateV2::Concat {
            inputs,
            output: node,
            ..
        } => output(
            node,
            packed_concat(
                &inputs
                    .iter()
                    .map(|input| value(snapshot, input).cloned())
                    .collect::<Result<Vec<_>, _>>()?,
            )
            .map_err(|error| error.to_string())?,
        ),
        PackedGateV2::Slice {
            input,
            output: node,
            msb,
            lsb,
            ..
        } => output(
            node,
            packed_slice(value(snapshot, input)?, *msb, *lsb).map_err(|error| error.to_string())?,
        ),
        PackedGateV2::Split { input, outputs, .. } => {
            let output_widths = outputs.iter().map(|node| widths[node]).collect::<Vec<_>>();
            Ok(outputs
                .iter()
                .cloned()
                .zip(
                    packed_split(value(snapshot, input)?, &output_widths)
                        .map_err(|error| error.to_string())?,
                )
                .collect())
        }
        PackedGateV2::Shift {
            value: input,
            amount,
            output: node,
            direction,
            ..
        } => {
            let direction = match direction {
                PackedShiftDirectionV2::Left => PackedShiftDirection::Left,
                PackedShiftDirectionV2::Right => PackedShiftDirection::LogicalRight,
                PackedShiftDirectionV2::ArithmeticRight => PackedShiftDirection::ArithmeticRight,
            };
            output(
                node,
                packed_shift(value(snapshot, input)?, value(snapshot, amount)?, direction),
            )
        }
        PackedGateV2::Resolve {
            inputs,
            output: node,
            ..
        } => output(
            node,
            resolve_packed_drivers(
                &inputs
                    .iter()
                    .map(|input| Ok((input.clone(), value(snapshot, input)?.clone())))
                    .collect::<Result<Vec<_>, String>>()?,
            )
            .map_err(|error| error.to_string())?
            .value,
        ),
        PackedGateV2::Register {
            id,
            data,
            clock,
            reset,
            output: node,
            ..
        } => {
            let state = step_packed_register(
                &registers[id],
                value(snapshot, data)?,
                value(snapshot, clock)?.bits[0],
                value(snapshot, reset)?.bits[0],
            )
            .map_err(|error| error.to_string())?;
            next_registers.insert(id.clone(), state.clone());
            output(node, state.value)
        }
        PackedGateV2::Counter {
            id,
            clock,
            reset,
            enable,
            output: node,
            ..
        } => {
            let state = step_packed_counter(
                &counters[id],
                value(snapshot, clock)?.bits[0],
                value(snapshot, reset)?.bits[0],
                value(snapshot, enable)?.bits[0],
            )
            .map_err(|error| error.to_string())?;
            next_counters.insert(id.clone(), state.clone());
            output(node, state.value)
        }
        PackedGateV2::Ram {
            id,
            address,
            write_data,
            write_enable,
            clock,
            read_data,
            ..
        } => {
            let clock_value = value(snapshot, clock)?.bits[0];
            let effective_write = edge_write_enable(
                memory_clocks[id],
                clock_value,
                value(snapshot, write_enable)?.bits[0],
            );
            let state = write_packed_ram(
                &memories[id],
                value(snapshot, address)?,
                effective_write,
                value(snapshot, write_data)?,
            )
            .map_err(|error| error.to_string())?;
            next_memories.insert(id.clone(), state.clone());
            next_memory_clocks.insert(id.clone(), behavioral(clock_value));
            output(
                read_data,
                read_packed_ram(&state, value(snapshot, address)?)
                    .map_err(|error| error.to_string())?,
            )
        }
    }
}
