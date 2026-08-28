//! Co-located differential tests for the newly supported Logisim constructs:
//! Splitter (common even-split case) and Bit Extender (zero/sign extension).
//!
//! Clean-room: semantics are authored from documented public behavior
//! (datasheet-style descriptions in netlist.rs/engine.rs); no
//! Logisim-evolution source or output was consulted.

use simulator_core::{Engine, Gate, GateId, GateKind, Logic, Netlist, NodeId};

fn input(id: &str, node: &str, drive: Logic) -> Gate {
    Gate {
        id: GateId(id.into()),
        kind: GateKind::Input,
        inputs: Vec::new(),
        output: NodeId(node.into()),
        drive: Some(drive),
        extra_outputs: Vec::new(),
        contents: None,
    }
}

fn splitter_gate(id: &str, inputs: &[&str], legs: &[&str], width: u32, fanout: u32) -> Gate {
    Gate {
        id: GateId(id.into()),
        kind: GateKind::Splitter { width, fanout },
        inputs: inputs.iter().map(|n| NodeId((*n).into())).collect(),
        output: NodeId(legs[0].into()),
        drive: None,
        extra_outputs: legs[1..].iter().map(|n| NodeId((*n).into())).collect(),
        contents: None,
    }
}

fn extender_gate(
    id: &str,
    inputs: &[&str],
    outs: &[&str],
    in_width: u32,
    out_width: u32,
    sign: bool,
) -> Gate {
    Gate {
        id: GateId(id.into()),
        kind: GateKind::BitExtender {
            in_width,
            out_width,
            sign,
        },
        inputs: inputs.iter().map(|n| NodeId((*n).into())).collect(),
        output: NodeId(outs[0].into()),
        drive: None,
        extra_outputs: outs[1..].iter().map(|n| NodeId((*n).into())).collect(),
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
        extra_outputs: Vec::new(),
        contents: None,
    });
}

#[test]
fn splitter_routes_each_trunk_bit_to_its_own_leg() {
    let mut netlist = Netlist::new();
    netlist.add_gate(input("in0", "b0", Logic::Zero));
    netlist.add_gate(input("in1", "b1", Logic::One));
    netlist.add_gate(input("in2", "b2", Logic::Zero));
    netlist.add_gate(input("in3", "b3", Logic::One));
    netlist.add_gate(splitter_gate(
        "split",
        &["b0", "b1", "b2", "b3"],
        &["leg0", "leg1", "leg2", "leg3"],
        4,
        4,
    ));
    for (index, leg) in ["leg0", "leg1", "leg2", "leg3"].iter().enumerate() {
        observe(&mut netlist, leg, &format!("Y{index}"));
    }
    let mut engine = Engine::new(netlist);
    engine.settle();
    assert_eq!(engine.get("obs_Y0"), Logic::Zero);
    assert_eq!(engine.get("obs_Y1"), Logic::One);
    assert_eq!(engine.get("obs_Y2"), Logic::Zero);
    assert_eq!(engine.get("obs_Y3"), Logic::One);
}

#[test]
fn splitter_taints_exactly_the_leg_of_an_unknown_trunk_bit() {
    let mut netlist = Netlist::new();
    netlist.add_gate(input("in0", "b0", Logic::X));
    netlist.add_gate(input("in1", "b1", Logic::One));
    netlist.add_gate(input("in2", "b2", Logic::Zero));
    netlist.add_gate(input("in3", "b3", Logic::One));
    netlist.add_gate(splitter_gate(
        "split",
        &["b0", "b1", "b2", "b3"],
        &["leg0", "leg1", "leg2", "leg3"],
        4,
        4,
    ));
    let mut engine = Engine::new(netlist);
    engine.settle();
    assert_eq!(engine.get("leg0"), Logic::X);
    assert_eq!(engine.get("leg1"), Logic::One);
    assert_eq!(engine.get("leg2"), Logic::Zero);
    assert_eq!(engine.get("leg3"), Logic::One);
}

#[test]
fn splitter_fails_closed_to_x_on_every_leg_for_wider_legs() {
    // width 4, fanout 2 => legs of two bits: not representable on scalar
    // nets, so every leg must be X rather than an approximation.
    let mut netlist = Netlist::new();
    for (index, drive) in [Logic::One, Logic::One, Logic::One, Logic::One]
        .iter()
        .enumerate()
    {
        netlist.add_gate(input(&format!("in{index}"), &format!("b{index}"), *drive));
    }
    netlist.add_gate(splitter_gate(
        "split",
        &["b0", "b1", "b2", "b3"],
        &["leg0", "leg1"],
        4,
        2,
    ));
    let mut engine = Engine::new(netlist);
    engine.settle();
    assert_eq!(engine.get("leg0"), Logic::X);
    assert_eq!(engine.get("leg1"), Logic::X);
}

#[test]
fn bit_extender_zero_fills_and_sign_fills_the_extension_bits() {
    for (sign, want_high) in [(false, Logic::Zero), (true, Logic::One)] {
        let mut netlist = Netlist::new();
        netlist.add_gate(input("in0", "a0", Logic::One));
        netlist.add_gate(input("in1", "a1", Logic::Zero));
        netlist.add_gate(input("in2", "a2", Logic::One));
        netlist.add_gate(input("in3", "a3", Logic::One));
        netlist.add_gate(extender_gate(
            "ext",
            &["a0", "a1", "a2", "a3"],
            &["y0", "y1", "y2", "y3", "y4", "y5", "y6", "y7"],
            4,
            8,
            sign,
        ));
        let mut engine = Engine::new(netlist);
        engine.settle();
        assert_eq!(engine.get("y0"), Logic::One);
        assert_eq!(engine.get("y1"), Logic::Zero);
        assert_eq!(engine.get("y2"), Logic::One);
        assert_eq!(engine.get("y3"), Logic::One);
        for node in ["y4", "y5", "y6", "y7"] {
            assert_eq!(engine.get(node), want_high, "sign={sign} on {node}");
        }
    }
}

#[test]
fn bit_extender_sign_bit_x_taints_only_the_extension_bits() {
    let mut netlist = Netlist::new();
    netlist.add_gate(input("in0", "a0", Logic::Zero));
    netlist.add_gate(input("in1", "a1", Logic::One));
    netlist.add_gate(input("in2", "a2", Logic::Zero));
    netlist.add_gate(input("in3", "a3", Logic::X));
    netlist.add_gate(extender_gate(
        "ext",
        &["a0", "a1", "a2", "a3"],
        &["y0", "y1", "y2", "y3", "y4", "y5", "y6", "y7"],
        4,
        8,
        true,
    ));
    let mut engine = Engine::new(netlist);
    engine.settle();
    assert_eq!(engine.get("y0"), Logic::Zero);
    assert_eq!(engine.get("y1"), Logic::One);
    assert_eq!(engine.get("y2"), Logic::Zero);
    assert_eq!(engine.get("y3"), Logic::X);
    for node in ["y4", "y5", "y6", "y7"] {
        assert_eq!(engine.get(node), Logic::X);
    }
}

#[test]
fn bit_extender_zero_fill_is_a_constant_immune_to_unknown_sign_bit() {
    let mut netlist = Netlist::new();
    netlist.add_gate(input("in0", "a0", Logic::X));
    netlist.add_gate(input("in1", "a1", Logic::One));
    netlist.add_gate(input("in2", "a2", Logic::Zero));
    netlist.add_gate(input("in3", "a3", Logic::X));
    netlist.add_gate(extender_gate(
        "ext",
        &["a0", "a1", "a2", "a3"],
        &["y0", "y1", "y2", "y3", "y4", "y5", "y6", "y7"],
        4,
        8,
        false,
    ));
    let mut engine = Engine::new(netlist);
    engine.settle();
    assert_eq!(engine.get("y0"), Logic::X);
    assert_eq!(engine.get("y3"), Logic::X);
    for node in ["y4", "y5", "y6", "y7"] {
        assert_eq!(engine.get(node), Logic::Zero);
    }
}
