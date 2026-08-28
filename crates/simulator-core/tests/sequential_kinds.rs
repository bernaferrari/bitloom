use simulator_core::{Engine, Gate, GateId, GateKind, Logic, Netlist, NodeId};

fn input(id: &str, node: &str, drive: Logic) -> Gate {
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

fn seq_gate(id: &str, kind: GateKind, inputs: &[&str], output: &str) -> Gate {
    Gate {
        id: GateId(id.into()),
        kind,
        inputs: inputs.iter().map(|node| NodeId((*node).into())).collect(),
        output: NodeId(output.into()),
        drive: None,
        extra_outputs: vec![],
        contents: None,
    }
}

#[test]
fn tff_toggles_on_rising_clock_when_t_is_one() {
    let mut netlist = Netlist::new();
    netlist.add_gate(input("in_t", "t", Logic::One));
    netlist.add_gate(input("in_clk", "clk", Logic::Zero));
    netlist.add_gate(seq_gate("ff", GateKind::Tff, &["t", "clk"], "q"));
    let mut engine = Engine::new(netlist);
    engine.settle();
    assert_eq!(engine.get("q"), Logic::Zero);
    engine.set_input("in_clk", Logic::One).unwrap();
    engine.settle();
    assert_eq!(engine.get("q"), Logic::One);
    engine.set_input("in_clk", Logic::Zero).unwrap();
    engine.settle();
    engine.set_input("in_clk", Logic::One).unwrap();
    engine.settle();
    assert_eq!(engine.get("q"), Logic::Zero);
}

#[test]
fn jkff_follows_hold_set_reset_toggle() {
    let mut netlist = Netlist::new();
    netlist.add_gate(input("in_j", "j", Logic::Zero));
    netlist.add_gate(input("in_k", "k", Logic::Zero));
    netlist.add_gate(input("in_clk", "clk", Logic::Zero));
    netlist.add_gate(seq_gate("ff", GateKind::Jkff, &["j", "k", "clk"], "q"));
    let mut engine = Engine::new(netlist);
    engine.settle();
    assert_eq!(engine.get("q"), Logic::Zero);

    engine.set_input("in_j", Logic::One).unwrap();
    engine.set_input("in_clk", Logic::One).unwrap();
    engine.settle();
    assert_eq!(engine.get("q"), Logic::One);

    engine.set_input("in_clk", Logic::Zero).unwrap();
    engine.settle();
    engine.set_input("in_j", Logic::Zero).unwrap();
    engine.set_input("in_k", Logic::Zero).unwrap();
    engine.set_input("in_clk", Logic::One).unwrap();
    engine.settle();
    assert_eq!(engine.get("q"), Logic::One);

    engine.set_input("in_clk", Logic::Zero).unwrap();
    engine.settle();
    engine.set_input("in_k", Logic::One).unwrap();
    engine.set_input("in_clk", Logic::One).unwrap();
    engine.settle();
    assert_eq!(engine.get("q"), Logic::Zero);
}

#[test]
fn latch_is_transparent_when_enabled() {
    let mut netlist = Netlist::new();
    netlist.add_gate(input("in_d", "d", Logic::One));
    netlist.add_gate(input("in_en", "en", Logic::Zero));
    netlist.add_gate(seq_gate("lt", GateKind::Latch, &["d", "en"], "q"));
    let mut engine = Engine::new(netlist);
    engine.settle();
    assert_eq!(engine.get("q"), Logic::Zero);
    engine.set_input("in_en", Logic::One).unwrap();
    engine.settle();
    assert_eq!(engine.get("q"), Logic::One);
    engine.set_input("in_d", Logic::Zero).unwrap();
    engine.settle();
    assert_eq!(engine.get("q"), Logic::Zero);
    engine.set_input("in_en", Logic::Zero).unwrap();
    engine.settle();
    engine.set_input("in_d", Logic::One).unwrap();
    engine.settle();
    assert_eq!(engine.get("q"), Logic::Zero);
}

#[test]
fn rom4_reads_default_1010_table() {
    let mut netlist = Netlist::new();
    netlist.add_gate(input("in_a1", "a1", Logic::Zero));
    netlist.add_gate(input("in_a0", "a0", Logic::Zero));
    netlist.add_gate(seq_gate("rom", GateKind::Rom4, &["a1", "a0"], "y"));
    let mut engine = Engine::new(netlist);
    engine.settle();
    assert_eq!(engine.get("y"), Logic::One);
    engine.set_input("in_a0", Logic::One).unwrap();
    engine.settle();
    assert_eq!(engine.get("y"), Logic::Zero);
}

#[test]
fn sequential_kinds_do_not_deserialize_as_buf() {
    for kind in ["TFF", "JKFF", "LATCH", "ROM4"] {
        let parsed: GateKind = serde_json::from_str(&format!("\"{kind}\"")).unwrap();
        assert_ne!(parsed, GateKind::Buf, "{kind}");
    }
    assert!(serde_json::from_str::<GateKind>("\"FUTURE_GATE\"").is_err());
}
