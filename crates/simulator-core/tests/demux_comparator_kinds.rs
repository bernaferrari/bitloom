//! Co-located differential tests for the newly supported Logisim constructs:
//! 1:2 Demultiplexer and scalar Comparator.
//!
//! Clean-room: semantics are authored from documented public behavior
//! (datasheet-style descriptions in netlist.rs/engine.rs); no
//! Logisim-evolution source or output was consulted.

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

fn multi_out_gate(id: &str, kind: GateKind, inputs: &[&str], outputs: &[&str]) -> Gate {
    Gate {
        id: GateId(id.into()),
        kind,
        inputs: inputs.iter().map(|n| NodeId((*n).into())).collect(),
        output: NodeId(outputs[0].into()),
        drive: None,
        extra_outputs: outputs[1..].iter().map(|n| NodeId((*n).into())).collect(),
        contents: None,
    }
}

/// BUF observation leg, mirroring the cross-engine harness convention.
fn observe(netlist: &mut Netlist, node: &str, label: &str) {
    netlist.add_gate(Gate {
        id: GateId(format!("obs_{label}")),
        kind: GateKind::Buf,
        inputs: vec![NodeId(node.into())],
        output: NodeId(format!("obs_{label}")),
        drive: None,
        extra_outputs: vec![],
        contents: None,
    });
}

#[test]
fn demux_routes_data_to_the_selected_leg_and_zeroes_the_other() {
    for (d, s, y0, y1) in [
        (Logic::Zero, Logic::Zero, Logic::Zero, Logic::Zero),
        (Logic::One, Logic::Zero, Logic::One, Logic::Zero),
        (Logic::Zero, Logic::One, Logic::Zero, Logic::Zero),
        (Logic::One, Logic::One, Logic::Zero, Logic::One),
    ] {
        let mut netlist = Netlist::new();
        netlist.add_gate(input("in_d", "d", d));
        netlist.add_gate(input("in_s", "s", s));
        netlist.add_gate(multi_out_gate(
            "demux",
            GateKind::Demux,
            &["d", "s"],
            &["y0", "y1"],
        ));
        observe(&mut netlist, "y0", "Y0");
        observe(&mut netlist, "y1", "Y1");
        let mut engine = Engine::new(netlist);
        engine.settle();
        assert_eq!(engine.get("y0"), y0, "D={d:?} S={s:?}");
        assert_eq!(engine.get("y1"), y1, "D={d:?} S={s:?}");
    }
}

#[test]
fn demux_propagates_unknown_select_to_both_legs_and_unknown_data_into_selected_leg() {
    // Unknown select: neither leg may claim a value.
    let mut netlist = Netlist::new();
    netlist.add_gate(input("in_d", "d", Logic::One));
    netlist.add_gate(input("in_s", "s", Logic::X));
    netlist.add_gate(multi_out_gate(
        "demux",
        GateKind::Demux,
        &["d", "s"],
        &["y0", "y1"],
    ));
    observe(&mut netlist, "y0", "Y0");
    observe(&mut netlist, "y1", "Y1");
    let mut engine = Engine::new(netlist);
    engine.settle();
    assert_eq!(engine.get("y0"), Logic::X);
    assert_eq!(engine.get("y1"), Logic::X);

    // Unknown data with a known select: X flows only into the selected leg.
    let mut netlist = Netlist::new();
    netlist.add_gate(input("in_d", "d", Logic::X));
    netlist.add_gate(input("in_s", "s", Logic::One));
    netlist.add_gate(multi_out_gate(
        "demux",
        GateKind::Demux,
        &["d", "s"],
        &["y0", "y1"],
    ));
    observe(&mut netlist, "y0", "Y0");
    observe(&mut netlist, "y1", "Y1");
    let mut engine = Engine::new(netlist);
    engine.settle();
    assert_eq!(engine.get("y0"), Logic::Zero);
    assert_eq!(engine.get("y1"), Logic::X);
}

#[test]
fn comparator_flags_exactly_one_of_gt_eq_lt() {
    for (a, b, gt, eq, lt) in [
        (
            Logic::Zero,
            Logic::Zero,
            Logic::Zero,
            Logic::One,
            Logic::Zero,
        ),
        (
            Logic::Zero,
            Logic::One,
            Logic::Zero,
            Logic::Zero,
            Logic::One,
        ),
        (
            Logic::One,
            Logic::Zero,
            Logic::One,
            Logic::Zero,
            Logic::Zero,
        ),
        (Logic::One, Logic::One, Logic::Zero, Logic::One, Logic::Zero),
    ] {
        let mut netlist = Netlist::new();
        netlist.add_gate(input("in_a", "a", a));
        netlist.add_gate(input("in_b", "b", b));
        netlist.add_gate(multi_out_gate(
            "cmp",
            GateKind::Comparator,
            &["a", "b"],
            // Primary EQ; positional extras GT then LT.
            &["eq", "gt", "lt"],
        ));
        observe(&mut netlist, "eq", "EQ");
        observe(&mut netlist, "gt", "GT");
        observe(&mut netlist, "lt", "LT");
        let mut engine = Engine::new(netlist);
        engine.settle();
        assert_eq!(engine.get("eq"), eq, "A={a:?} B={b:?}");
        assert_eq!(engine.get("gt"), gt, "A={a:?} B={b:?}");
        assert_eq!(engine.get("lt"), lt, "A={a:?} B={b:?}");
    }
}

#[test]
fn comparator_taints_all_outputs_on_any_unknown_operand() {
    // Equality is undecidable under an unknown scalar operand: all three
    // outputs go X even when one operand is known.
    for (a, b) in [
        (Logic::X, Logic::One),
        (Logic::Zero, Logic::X),
        (Logic::Z, Logic::Zero),
        (Logic::One, Logic::Z),
    ] {
        let mut netlist = Netlist::new();
        netlist.add_gate(input("in_a", "a", a));
        netlist.add_gate(input("in_b", "b", b));
        netlist.add_gate(multi_out_gate(
            "cmp",
            GateKind::Comparator,
            &["a", "b"],
            &["eq", "gt", "lt"],
        ));
        observe(&mut netlist, "eq", "EQ");
        observe(&mut netlist, "gt", "GT");
        observe(&mut netlist, "lt", "LT");
        let mut engine = Engine::new(netlist);
        engine.settle();
        assert_eq!(engine.get("eq"), Logic::X, "A={a:?} B={b:?}");
        assert_eq!(engine.get("gt"), Logic::X, "A={a:?} B={b:?}");
        assert_eq!(engine.get("lt"), Logic::X, "A={a:?} B={b:?}");
    }
}
