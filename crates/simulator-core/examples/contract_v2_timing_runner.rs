use serde::Deserialize;
use simulator_core::{
    elaborate_packed_netlist_v2, HierarchicalPackedNetlistV2, PackedLogic, PackedTimedEngineV2,
    PackedTimedStepResultV2,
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
    ScheduleInput {
        #[serde(rename = "gateId")]
        gate_id: String,
        #[serde(rename = "timePs")]
        time_ps: u64,
        value: PackedLogic,
    },
    SettleTimed {
        expect: Vec<ExpectedTransition>,
    },
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
struct ExpectedTransition {
    time_ps: u64,
    node: String,
    value: String,
}

fn main() {
    let path = env::args().nth(1).expect("contract vector path");
    let document: ContractDocument =
        serde_json::from_str(&fs::read_to_string(path).expect("read packed timing vectors"))
            .expect("parse packed timing vectors");
    assert_eq!(document.contract, "SimulationContractV2");
    assert_eq!(document.profile, "packed-timing-combinational-v1");
    assert_eq!(document.timing, "transport");
    let mut traces = BTreeMap::<String, Vec<PackedTimedStepResultV2>>::new();
    for vector in document.vectors {
        let flat =
            elaborate_packed_netlist_v2(&vector.netlist).expect("elaborate packed timing netlist");
        let mut engine = PackedTimedEngineV2::new(flat, 100).expect("create packed timed engine");
        let mut checkpoints = Vec::new();
        for action in vector.actions {
            match action {
                Action::ScheduleInput {
                    gate_id,
                    time_ps,
                    value,
                } => engine
                    .schedule_input(&gate_id, value, time_ps)
                    .expect("schedule packed input"),
                Action::SettleTimed { expect } => {
                    let checkpoint = engine.settle_timed().expect("settle packed timing");
                    let observed = checkpoint
                        .transitions
                        .iter()
                        .filter(|transition| expect.iter().any(|item| item.node == transition.node))
                        .map(|transition| {
                            (
                                transition.time_ps,
                                transition.node.as_str(),
                                transition
                                    .value
                                    .bits
                                    .iter()
                                    .map(|bit| bit.as_char())
                                    .collect::<String>(),
                            )
                        })
                        .collect::<Vec<_>>();
                    let expected = expect
                        .iter()
                        .map(|item| (item.time_ps, item.node.as_str(), item.value.clone()))
                        .collect::<Vec<_>>();
                    assert_eq!(observed, expected, "{} transitions", vector.id);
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
        serde_json::to_string(&traces).expect("serialize packed timing traces")
    );
}
