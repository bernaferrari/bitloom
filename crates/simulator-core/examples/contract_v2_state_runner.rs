use serde::{Deserialize, Deserializer, Serialize};
use simulator_core::{
    create_packed_ram_state, create_packed_register_state, read_packed_ram, step_packed_counter,
    step_packed_register, write_packed_ram, Logic, PackedLogic,
};
use std::{collections::BTreeMap, env, fs};

#[derive(Clone, Copy)]
struct LogicSymbol(Logic);

impl<'de> Deserialize<'de> for LogicSymbol {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: Deserializer<'de>,
    {
        let symbol = String::deserialize(deserializer)?;
        let mut characters = symbol.chars();
        let character = characters
            .next()
            .filter(|_| characters.next().is_none())
            .ok_or_else(|| serde::de::Error::custom("logic value must be one symbol"))?;
        Logic::from_char(character)
            .map(Self)
            .ok_or_else(|| serde::de::Error::custom("invalid logic value"))
    }
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
struct ContractDocument {
    contract: String,
    profile: String,
    signal_model: String,
    bit_order: String,
    vectors: Vec<StateVector>,
}

#[derive(Deserialize)]
#[serde(tag = "kind", rename_all = "kebab-case")]
enum StateVector {
    RegisterBank {
        id: String,
        width: usize,
        initial: Vec<PackedLogic>,
        actions: Vec<RegisterAction>,
        support: Support,
    },
    CounterTrace {
        id: String,
        initial: PackedLogic,
        actions: Vec<CounterAction>,
        support: Support,
    },
    #[serde(rename_all = "camelCase")]
    RamTrace {
        id: String,
        address_width: usize,
        data_width: usize,
        initial: Vec<PackedLogic>,
        actions: Vec<RamAction>,
        support: Support,
    },
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Support {
    js: String,
    rust: String,
}

impl Support {
    fn assert_executable(&self) {
        assert_eq!(self.js, "executable");
        assert_eq!(self.rust, "executable");
    }
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct RegisterAction {
    clock: LogicSymbol,
    reset: LogicSymbol,
    data: Vec<RegisterSource>,
    expect: Vec<PackedLogic>,
}

#[derive(Deserialize)]
#[serde(untagged)]
enum RegisterSource {
    Value {
        value: PackedLogic,
    },
    Register {
        #[serde(rename = "registerIndex")]
        register_index: usize,
    },
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct CounterAction {
    clock: LogicSymbol,
    reset: LogicSymbol,
    enable: LogicSymbol,
    expect: PackedLogic,
}

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "camelCase")]
enum RamAction {
    Read {
        address: PackedLogic,
        expect: ValueExpectation,
    },
    Write {
        address: PackedLogic,
        #[serde(rename = "writeEnable")]
        write_enable: LogicSymbol,
        data: PackedLogic,
        expect: CellsExpectation,
    },
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct ValueExpectation {
    value: PackedLogic,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct CellsExpectation {
    cells: Vec<PackedLogic>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
struct StateCheckpoint {
    #[serde(skip_serializing_if = "Option::is_none")]
    values: Option<Vec<PackedLogic>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    value: Option<PackedLogic>,
    #[serde(skip_serializing_if = "Option::is_none")]
    cells: Option<Vec<PackedLogic>>,
}

fn register_bank(
    width: usize,
    initial: Vec<PackedLogic>,
    actions: Vec<RegisterAction>,
) -> Vec<StateCheckpoint> {
    let mut states = initial
        .into_iter()
        .map(|value| create_packed_register_state(width, Some(value)).expect("register state"))
        .collect::<Vec<_>>();
    actions
        .into_iter()
        .map(|action| {
            assert_eq!(action.data.len(), states.len());
            let data = action
                .data
                .into_iter()
                .map(|source| match source {
                    RegisterSource::Value { value } => value,
                    RegisterSource::Register { register_index } => {
                        states[register_index].value.clone()
                    }
                })
                .collect::<Vec<_>>();
            states = states
                .iter()
                .zip(data)
                .map(|(state, data)| {
                    step_packed_register(state, &data, action.clock.0, action.reset.0)
                        .expect("register step")
                })
                .collect();
            let values = states
                .iter()
                .map(|state| state.value.clone())
                .collect::<Vec<_>>();
            assert_eq!(values, action.expect);
            StateCheckpoint {
                values: Some(values),
                value: None,
                cells: None,
            }
        })
        .collect()
}

fn counter(initial: PackedLogic, actions: Vec<CounterAction>) -> Vec<StateCheckpoint> {
    let mut state =
        create_packed_register_state(initial.width, Some(initial)).expect("counter state");
    actions
        .into_iter()
        .map(|action| {
            state = step_packed_counter(&state, action.clock.0, action.reset.0, action.enable.0)
                .expect("counter step");
            assert_eq!(state.value, action.expect);
            StateCheckpoint {
                values: None,
                value: Some(state.value.clone()),
                cells: None,
            }
        })
        .collect()
}

fn ram(
    address_width: usize,
    data_width: usize,
    initial: Vec<PackedLogic>,
    actions: Vec<RamAction>,
) -> Vec<StateCheckpoint> {
    let mut state =
        create_packed_ram_state(address_width, data_width, Some(initial)).expect("RAM state");
    actions
        .into_iter()
        .map(|action| match action {
            RamAction::Read { address, expect } => {
                let value = read_packed_ram(&state, &address).expect("RAM read");
                assert_eq!(value, expect.value);
                StateCheckpoint {
                    values: None,
                    value: Some(value),
                    cells: None,
                }
            }
            RamAction::Write {
                address,
                write_enable,
                data,
                expect,
            } => {
                state =
                    write_packed_ram(&state, &address, write_enable.0, &data).expect("RAM write");
                assert_eq!(state.cells, expect.cells);
                StateCheckpoint {
                    values: None,
                    value: None,
                    cells: Some(state.cells.clone()),
                }
            }
        })
        .collect()
}

fn main() {
    let path = env::args().nth(1).expect("contract vector path");
    let document: ContractDocument =
        serde_json::from_str(&fs::read_to_string(path).expect("read vectors"))
            .expect("parse SimulationContractV2 state vectors");
    assert_eq!(document.contract, "SimulationContractV2");
    assert_eq!(document.profile, "packed-state-v1");
    assert_eq!(document.signal_model, "packed-four-state");
    assert_eq!(document.bit_order, "msb-first");
    let mut results = BTreeMap::new();
    for vector in document.vectors {
        let (id, trace) = match vector {
            StateVector::RegisterBank {
                id,
                width,
                initial,
                actions,
                support,
            } => {
                support.assert_executable();
                (id, register_bank(width, initial, actions))
            }
            StateVector::CounterTrace {
                id,
                initial,
                actions,
                support,
            } => {
                support.assert_executable();
                (id, counter(initial, actions))
            }
            StateVector::RamTrace {
                id,
                address_width,
                data_width,
                initial,
                actions,
                support,
            } => {
                support.assert_executable();
                (id, ram(address_width, data_width, initial, actions))
            }
        };
        assert!(results.insert(id, trace).is_none(), "duplicate vector id");
    }
    println!(
        "{}",
        serde_json::to_string(&results).expect("serialize results")
    );
}
