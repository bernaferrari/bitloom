//! Integration tests for `Engine::explain` (causal why payload).

use simulator_core::{demo_and2, Engine, Gate, GateId, GateKind, Netlist, NodeId};

fn two_gate_netlist() -> Netlist {
    let mut n = Netlist::new();
    n.add_gate(Gate {
        id: GateId("in_a".into()),
        kind: GateKind::Input,
        inputs: vec![],
        output: NodeId("a".into()),
        drive: Some(simulator_core::Logic::One),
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
        id: GateId("g_out".into()),
        kind: GateKind::Output,
        inputs: vec![NodeId("n1".into())],
        output: NodeId("y".into()),
        drive: None,
        extra_outputs: vec![],
        contents: None,
    });
    n
}

#[test]
fn explains_and_netlist_value_driver_and_fanout() {
    let mut eng = Engine::new(demo_and2());
    eng.settle();
    let ex = eng.explain("y");
    assert_eq!(ex.value, "1");
    assert_eq!(ex.node, "y");
    assert_eq!(ex.drivers.len(), 1);
    assert_eq!(ex.drivers[0].gate_id, "g_and");
    assert_eq!(ex.drivers[0].kind, "AND");
    assert_eq!(ex.drivers[0].contribution, "1");
    // y has no readers
    assert!(ex.fanout_gate_ids.is_empty());
    // a is read by g_and
    let ex_a = eng.explain("a");
    assert_eq!(ex_a.value, "1");
    assert_eq!(ex_a.drivers[0].gate_id, "in_a");
    assert_eq!(ex_a.fanout_gate_ids, vec!["g_and".to_string()]);
    // Single-driver AND pedagogy summary mentions AND
    assert!(ex.summary.contains("AND"), "summary: {}", ex.summary);
}

#[test]
fn explains_not_chain_driver_kind_and_fanout() {
    let mut eng = Engine::new(two_gate_netlist());
    eng.settle();
    let ex = eng.explain("n1");
    assert_eq!(ex.value, "0");
    assert_eq!(ex.drivers.len(), 1);
    let d = &ex.drivers[0];
    assert_eq!(d.gate_id, "g_not");
    assert_eq!(d.kind, "NOT");
    assert_eq!(d.contribution, "0");
    assert_eq!(d.drive, "0");
    // causal fan-in: a=1
    assert_eq!(d.inputs.len(), 1);
    assert_eq!(d.inputs[0].node, "a");
    assert_eq!(d.inputs[0].value, "1");
    assert_eq!(ex.fanout_gate_ids, vec!["g_out".to_string()]);
    assert!(ex.summary.contains("NOT"), "summary: {}", ex.summary);
}

#[test]
fn floating_node_reports_no_drivers() {
    let mut n = Netlist::new();
    n.ensure_node("dangling");
    let eng = Engine::new(n);
    let ex = eng.explain("dangling");
    assert_eq!(ex.value, "X");
    assert!(ex.drivers.is_empty());
    assert!(ex.fanout_gate_ids.is_empty());
    assert!(
        ex.summary.contains("no recorded drivers"),
        "summary: {}",
        ex.summary
    );
}

#[test]
fn serializes_camel_case_json() {
    let mut eng = Engine::new(demo_and2());
    eng.settle();
    let json = serde_json::to_string(&eng.explain("y")).expect("serialize");
    for key in [
        "\"summary\"",
        "\"value\"",
        "\"node\"",
        "\"drivers\"",
        "\"gateId\"",
        "\"contribution\"",
        "\"fanoutGateIds\"",
    ] {
        assert!(json.contains(key), "missing {key} in {json}");
    }
}
