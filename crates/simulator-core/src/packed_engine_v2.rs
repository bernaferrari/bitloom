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

const MAX_DELTAS: usize = 10_000;

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PackedStepResultV2 {
    pub deltas: usize,
    pub oscillation: bool,
    pub changed: Vec<String>,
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

type GateDrives = Vec<(String, PackedLogic)>;

pub struct PackedEngineV2 {
    netlist: FlatPackedNetlistV2,
    widths: BTreeMap<String, usize>,
    values: BTreeMap<String, PackedLogic>,
    input_values: BTreeMap<String, PackedLogic>,
    registers: BTreeMap<String, PackedRegisterState>,
    counters: BTreeMap<String, PackedRegisterState>,
    memories: BTreeMap<String, PackedRamState>,
    memory_clocks: BTreeMap<String, Logic>,
    resolution: BTreeMap<String, Vec<PackedBitResolution>>,
    initialized: bool,
}

impl PackedEngineV2 {
    pub fn new(netlist: FlatPackedNetlistV2) -> Result<Self, String> {
        let widths = netlist
            .nodes
            .iter()
            .map(|node| (node.id.clone(), node.width))
            .collect::<BTreeMap<_, _>>();
        if widths.len() != netlist.nodes.len() {
            return Err("duplicate flat packed node".into());
        }
        let values = widths
            .iter()
            .map(|(node, width)| (node.clone(), filled(*width, Logic::Z)))
            .collect();
        let mut engine = Self {
            netlist,
            widths,
            values,
            input_values: BTreeMap::new(),
            registers: BTreeMap::new(),
            counters: BTreeMap::new(),
            memories: BTreeMap::new(),
            memory_clocks: BTreeMap::new(),
            resolution: BTreeMap::new(),
            initialized: false,
        };
        for gate in &engine.netlist.gates {
            match gate {
                PackedGateV2::Input { id, value, .. } => {
                    engine.input_values.insert(id.clone(), value.clone());
                }
                PackedGateV2::Register {
                    id,
                    output,
                    initial,
                    ..
                } => {
                    engine.registers.insert(
                        id.clone(),
                        create_packed_register_state(engine.width(output)?, initial.clone())
                            .map_err(|error| error.to_string())?,
                    );
                }
                PackedGateV2::Counter {
                    id,
                    output,
                    initial,
                    ..
                } => {
                    engine.counters.insert(
                        id.clone(),
                        create_packed_register_state(engine.width(output)?, initial.clone())
                            .map_err(|error| error.to_string())?,
                    );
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
        Ok(engine)
    }

    pub fn set_input(&mut self, gate_id: &str, value: PackedLogic) -> Result<(), String> {
        let current = self
            .input_values
            .get(gate_id)
            .ok_or_else(|| format!("gate {gate_id} is not a packed input"))?;
        if current.width != value.width {
            return Err(format!("packed input {gate_id} width mismatch"));
        }
        self.input_values.insert(gate_id.to_owned(), value);
        Ok(())
    }

    pub fn get(&self, node: &str) -> Result<&PackedLogic, String> {
        self.values
            .get(node)
            .ok_or_else(|| format!("unknown packed node {node}"))
    }

    pub fn settle(&mut self) -> Result<PackedStepResultV2, String> {
        let mut changed = BTreeSet::new();
        let mut deltas = 0;
        let mut dirty = true;
        while dirty && deltas < MAX_DELTAS {
            dirty = false;
            let snapshot = self.values.clone();
            let mut next_registers = BTreeMap::new();
            let mut next_counters = BTreeMap::new();
            let mut next_memories = BTreeMap::new();
            let mut next_memory_clocks = BTreeMap::new();
            let mut drives: BTreeMap<String, Vec<(String, PackedLogic)>> = BTreeMap::new();
            for gate in &self.netlist.gates {
                for (node, value) in self.evaluate(
                    gate,
                    &snapshot,
                    self.initialized,
                    &mut next_registers,
                    &mut next_counters,
                    &mut next_memories,
                    &mut next_memory_clocks,
                )? {
                    drives
                        .entry(node)
                        .or_default()
                        .push((gate.id().to_owned(), value));
                }
            }
            self.registers.extend(next_registers);
            self.counters.extend(next_counters);
            self.memories.extend(next_memories);
            self.memory_clocks.extend(next_memory_clocks);
            let mut next_resolution = BTreeMap::new();
            for (node, width) in &self.widths {
                let (value, bits) = if let Some(contributions) = drives.get(node) {
                    let result =
                        resolve_packed_drivers(contributions).map_err(|error| error.to_string())?;
                    (result.value, result.bits)
                } else {
                    (
                        filled(*width, Logic::Z),
                        (0..*width)
                            .map(|bit_index| PackedBitResolution {
                                bit_index,
                                value: Logic::Z,
                                classification: ResolutionClass::Undriven,
                                contributing_driver_ids: Vec::new(),
                            })
                            .collect(),
                    )
                };
                next_resolution.insert(node.clone(), bits);
                if self.values.get(node) != Some(&value) {
                    self.values.insert(node.clone(), value);
                    changed.insert(node.clone());
                    dirty = true;
                }
            }
            self.resolution = next_resolution;
            self.initialized = true;
            deltas += 1;
        }
        Ok(PackedStepResultV2 {
            deltas,
            oscillation: dirty,
            changed: changed.into_iter().collect(),
            values: self.values.clone(),
            resolution: self.resolution.clone(),
        })
    }

    fn width(&self, node: &str) -> Result<usize, String> {
        self.widths
            .get(node)
            .copied()
            .ok_or_else(|| format!("unknown packed node {node}"))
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
        &self,
        gate: &PackedGateV2,
        snapshot: &BTreeMap<String, PackedLogic>,
        sample_state: bool,
        next_registers: &mut BTreeMap<String, PackedRegisterState>,
        next_counters: &mut BTreeMap<String, PackedRegisterState>,
        next_memories: &mut BTreeMap<String, PackedRamState>,
        next_memory_clocks: &mut BTreeMap<String, Logic>,
    ) -> Result<GateDrives, String> {
        let value = |node: &str| Self::value(snapshot, node);
        let output = |node: &str, result: PackedLogic| Ok(vec![(node.to_owned(), result)]);
        match gate {
            PackedGateV2::Input {
                id, output: node, ..
            } => output(node, self.input_values[id].clone()),
            PackedGateV2::Unary {
                input,
                output: node,
                ..
            } => output(node, packed_not(value(input)?)),
            PackedGateV2::Binary {
                op,
                left,
                right,
                output: node,
                ..
            } => {
                let result = match op {
                    PackedBinaryOpV2::And => packed_and(value(left)?, value(right)?),
                    PackedBinaryOpV2::Or => packed_or(value(left)?, value(right)?),
                    PackedBinaryOpV2::Xor => packed_xor(value(left)?, value(right)?),
                    PackedBinaryOpV2::Add => packed_add(value(left)?, value(right)?),
                    PackedBinaryOpV2::Sub => packed_sub(value(left)?, value(right)?),
                    PackedBinaryOpV2::Equal => packed_equal(value(left)?, value(right)?),
                    PackedBinaryOpV2::UnsignedLessThan => {
                        packed_unsigned_less_than(value(left)?, value(right)?)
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
                packed_mux(value(when_zero)?, value(when_one)?, value(select)?)
                    .map_err(|error| error.to_string())?,
            ),
            PackedGateV2::Decoder {
                input,
                output: node,
                ..
            } => output(
                node,
                packed_decoder(value(input)?).map_err(|error| error.to_string())?,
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
                        .map(|input| value(input).cloned())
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
                packed_slice(value(input)?, *msb, *lsb).map_err(|error| error.to_string())?,
            ),
            PackedGateV2::Split { input, outputs, .. } => {
                let widths = outputs
                    .iter()
                    .map(|node| self.width(node))
                    .collect::<Result<Vec<_>, _>>()?;
                Ok(outputs
                    .iter()
                    .cloned()
                    .zip(packed_split(value(input)?, &widths).map_err(|error| error.to_string())?)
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
                    PackedShiftDirectionV2::ArithmeticRight => {
                        PackedShiftDirection::ArithmeticRight
                    }
                };
                output(node, packed_shift(value(input)?, value(amount)?, direction))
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
                        .map(|input| Ok((input.clone(), value(input)?.clone())))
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
                let current = &self.registers[id];
                let state = if sample_state {
                    step_packed_register(
                        current,
                        value(data)?,
                        value(clock)?.bits[0],
                        value(reset)?.bits[0],
                    )
                    .map_err(|error| error.to_string())?
                } else {
                    current.clone()
                };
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
                let current = &self.counters[id];
                let state = if sample_state {
                    step_packed_counter(
                        current,
                        value(clock)?.bits[0],
                        value(reset)?.bits[0],
                        value(enable)?.bits[0],
                    )
                    .map_err(|error| error.to_string())?
                } else {
                    current.clone()
                };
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
                let current = &self.memories[id];
                let clock_value = value(clock)?.bits[0];
                let effective_write = edge_write_enable(
                    self.memory_clocks[id],
                    clock_value,
                    value(write_enable)?.bits[0],
                );
                let state = if sample_state {
                    write_packed_ram(
                        current,
                        value(address)?,
                        effective_write,
                        value(write_data)?,
                    )
                    .map_err(|error| error.to_string())?
                } else {
                    current.clone()
                };
                next_memories.insert(id.clone(), state.clone());
                next_memory_clocks.insert(
                    id.clone(),
                    if sample_state {
                        behavioral(clock_value)
                    } else {
                        self.memory_clocks[id]
                    },
                );
                output(
                    read_data,
                    read_packed_ram(&state, value(address)?).map_err(|error| error.to_string())?,
                )
            }
        }
    }
}
