use serde::Deserialize;
use simulator_core::{
    elaborate_packed_netlist_v2, FlatPackedNetlistV2, HierarchicalPackedNetlistV2,
};
use std::{collections::BTreeMap, env, fs};

#[derive(Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
struct ContractDocument {
    contract: String,
    profile: String,
    signal_model: String,
    width_policy: String,
    vectors: Vec<ContractVector>,
    invalid_vectors: Vec<InvalidVector>,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct ContractVector {
    id: String,
    netlist: HierarchicalPackedNetlistV2,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct InvalidVector {
    id: String,
    netlist: serde_json::Value,
}

fn main() {
    let path = env::args().nth(1).expect("contract vector path");
    let document: ContractDocument =
        serde_json::from_str(&fs::read_to_string(path).expect("read packed netlist vectors"))
            .expect("parse packed netlist vectors");
    assert_eq!(document.contract, "SimulationContractV2");
    assert_eq!(document.profile, "packed-netlist-v1");
    assert_eq!(document.signal_model, "packed-four-state");
    assert_eq!(document.width_policy, "exact");
    let mut results = BTreeMap::<String, FlatPackedNetlistV2>::new();
    for vector in document.vectors {
        let flat =
            elaborate_packed_netlist_v2(&vector.netlist).expect("elaborate packed hierarchy");
        assert!(
            results.insert(vector.id, flat).is_none(),
            "duplicate vector id"
        );
    }
    for vector in document.invalid_vectors {
        let rejected = serde_json::from_value::<HierarchicalPackedNetlistV2>(vector.netlist)
            .map_or(true, |netlist| {
                elaborate_packed_netlist_v2(&netlist).is_err()
            });
        assert!(rejected, "invalid vector was accepted: {}", vector.id);
    }
    println!(
        "{}",
        serde_json::to_string(&results).expect("serialize packed flat netlists")
    );
}
