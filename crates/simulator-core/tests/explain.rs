//! Integration tests for `Engine::explain` (causal why payload).

use simulator_core::{demo_and2, Engine, Gate, GateId, GateKind, Logic, Netlist, NodeId};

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
fn aliased_output_is_a_consumer_of_the_actual_not_driver() {
    let mut netlist = two_gate_netlist();
    netlist.gates.last_mut().unwrap().output = NodeId("n1".into());
    let mut engine = Engine::new(netlist);
    engine.settle();
    let explanation = engine.explain("n1");
    assert_eq!(explanation.value, "0");
    assert_eq!(explanation.drivers.len(), 1);
    let driver = &explanation.drivers[0];
    assert_eq!(driver.gate_id, "g_not");
    assert_eq!(driver.kind, "NOT");
    assert_eq!(driver.contribution, "0");
    assert_eq!(driver.drive, "0");
    assert_eq!(driver.inputs.len(), 1);
    assert_eq!(driver.inputs[0].node, "a");
    assert_eq!(driver.inputs[0].value, "1");
    assert_eq!(explanation.fanout_gate_ids, vec!["g_out".to_string()]);
    assert!(explanation.summary.contains("n1 is 0 from NOT(a=1)."));
    engine.set_input("in_a", Logic::Zero).unwrap();
    engine.settle();
    let changed = engine.explain("n1");
    assert_eq!(changed.value, "1");
    assert_eq!(changed.drivers.len(), 1);
    assert_eq!(changed.drivers[0].gate_id, "g_not");
    assert_eq!(changed.drivers[0].inputs[0].value, "0");
    assert_eq!(changed.fanout_gate_ids, vec!["g_out".to_string()]);
}

#[test]
fn floating_aliased_output_never_invents_a_driver() {
    let mut netlist = Netlist::new();
    netlist.add_gate(Gate {
        id: GateId("observer".into()),
        kind: GateKind::Output,
        inputs: vec![NodeId("floating".into())],
        output: NodeId("floating".into()),
        drive: None,
        extra_outputs: vec![],
        contents: None,
    });
    let mut engine = Engine::new(netlist);
    engine.settle();
    let explanation = engine.explain("floating");
    assert_eq!(explanation.value, "X");
    assert!(explanation.drivers.is_empty());
    assert_eq!(explanation.fanout_gate_ids, vec!["observer".to_string()]);
    assert!(explanation.summary.contains("no recorded drivers"));
}

#[test]
fn synthetic_output_driving_a_distinct_node_keeps_its_provenance() {
    let mut engine = Engine::new(two_gate_netlist());
    engine.settle();
    let explanation = engine.explain("y");
    assert_eq!(explanation.value, "0");
    assert_eq!(explanation.drivers.len(), 1);
    let driver = &explanation.drivers[0];
    assert_eq!(driver.gate_id, "g_out");
    assert_eq!(driver.kind, "OUTPUT");
    assert_eq!(driver.contribution, "0");
    assert_eq!(driver.drive, "0");
    assert_eq!(driver.inputs.len(), 1);
    assert_eq!(driver.inputs[0].node, "n1");
    assert_eq!(driver.inputs[0].value, "0");
    assert_eq!(
        engine.explain("n1").fanout_gate_ids,
        vec!["g_out".to_string()]
    );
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
