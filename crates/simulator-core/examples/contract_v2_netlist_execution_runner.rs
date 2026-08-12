use serde::Deserialize;
use simulator_core::{
    elaborate_packed_netlist_v2, HierarchicalPackedNetlistV2, PackedEngineV2, PackedLogic,
    PackedStepResultV2,
};
use std::{collections::BTreeMap, env, fs};

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct ContractDocument {
    contract: String,
    profile: String,
    timing: String,
    vectors: Vec<ContractVector>,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct ContractVector {
    id: String,
    netlist: HierarchicalPackedNetlistV2,
    actions: Vec<Action>,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields, tag = "type", rename_all = "camelCase")]
enum Action {
    SetInput {
        #[serde(rename = "gateId")]
        gate_id: String,
        value: PackedLogic,
    },
    Settle {
        expect: BTreeMap<String, String>,
    },
}

fn symbols(value: &PackedLogic) -> String {
    value.bits.iter().map(|bit| bit.as_char()).collect()
}

fn main() {
    let path = env::args().nth(1).expect("contract vector path");
    let document: ContractDocument =
        serde_json::from_str(&fs::read_to_string(path).expect("read packed execution vectors"))
            .expect("parse packed execution vectors");
    assert_eq!(document.contract, "SimulationContractV2");
    assert_eq!(document.profile, "packed-netlist-v1");
    assert_eq!(document.timing, "none");
    let mut traces = BTreeMap::<String, Vec<PackedStepResultV2>>::new();
    for vector in document.vectors {
        let flat = elaborate_packed_netlist_v2(&vector.netlist).expect("elaborate packed netlist");
        let mut engine = PackedEngineV2::new(flat).expect("create packed engine");
        let mut checkpoints = Vec::new();
        for action in vector.actions {
            match action {
                Action::SetInput { gate_id, value } => {
                    engine.set_input(&gate_id, value).expect("set packed input")
                }
                Action::Settle { expect } => {
                    let checkpoint = engine.settle().expect("settle packed engine");
                    for (node, expected) in expect {
                        assert_eq!(
                            symbols(&checkpoint.values[&node]),
                            expected,
                            "{}:{node}",
                            vector.id
                        );
                    }
                    checkpoints.push(checkpoint);
                }
            }
        }
        assert!(
            traces.insert(vector.id, checkpoints).is_none(),
            "duplicate vector id"
        );
    }
    println!(
        "{}",
        serde_json::to_string(&traces).expect("serialize packed execution traces")
    );
}
