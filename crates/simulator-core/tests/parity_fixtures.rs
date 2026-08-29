//! Cross-engine differential harness: Rust scalar engine vs the committed
//! Logisim useful-subset fixture expectations.
//!
//! Clean-room: expectations in `test-vectors/logisim/cross-engine-expectations.json`
//! are newly authored from each fixture's own wiring and documented gate
//! semantics; no Logisim-evolution source or output was consulted.
//!
//! Every useful-subset matrix id is accounted for here: either a concrete
//! netlist differential or an explicit, counted skip with a reason. Nothing
//! passes silently. The exact totals are asserted in `skips_are_explicit_and_counted`.

use serde::Deserialize;
use simulator_core::{Engine, Gate, GateId, GateKind, Logic, Netlist, NodeId};
use std::collections::{BTreeMap, BTreeSet};
use std::fs;
use std::path::PathBuf;

const EXPECTATIONS: &str =
    include_str!("../../../test-vectors/logisim/cross-engine-expectations.json");

const MATRIX: &str = include_str!("../../../test-vectors/logisim/useful-subset.matrix.json");

#[derive(Deserialize)]
struct Expectations {
    #[allow(dead_code)]
    #[serde(rename = "schemaVersion")]
    schema_version: u32,
    #[serde(rename = "disclaimer")]
    _disclaimer: String,
    packed: BTreeMap<String, PackedRow>,
    rows: BTreeMap<String, EngineRow>,
    skips: BTreeMap<String, String>,
}
#[derive(Deserialize)]
struct PackedRow {
    #[allow(dead_code)]
    fixture: String,
    op: String,
    width: usize,
    vectors: Vec<PackedVector>,
}

#[derive(Deserialize)]
struct PackedVector {
    a: String,
    b: String,
    expect: String,
}

#[derive(Deserialize)]
struct EngineRow {
    fixture: String,
    /// Rust gate kind is consumed via the netlist spec; kept for report tooling.
    #[allow(dead_code)]
    rust: String,
    #[serde(rename = "js")]
    _js_kind: String,
    /// Input labels are implied by the netlist spec; kept for report tooling.
    #[allow(dead_code)]
    inputs: Vec<String>,
    outputs: Vec<String>,
    #[serde(default)]
    vectors: Vec<Vector>,
    #[serde(default)]
    steps: Vec<Step>,
    netlist: NetlistSpec,
}

#[derive(Deserialize)]
struct Vector {
    set: BTreeMap<String, String>,
    expect: BTreeMap<String, String>,
}

#[derive(Deserialize)]
struct Step {
    set: BTreeMap<String, String>,
    expect: BTreeMap<String, String>,
    #[serde(default)]
    #[allow(dead_code)]
    why: Option<String>,
}

#[derive(Deserialize)]
struct NetlistSpec {
    gates: Vec<GateSpec>,
}

#[derive(Deserialize)]
struct GateSpec {
    id: String,
    kind: String,
    inputs: Vec<String>,
    out: String,
    /// Positional auxiliary outputs after `out` for multi-output gates
    /// (Demux: Y1; Comparator: GT, LT; Splitter: legs 1..; BitExtender:
    /// output bits 1..).
    #[serde(default)]
    outputs: Vec<String>,
    drive: Option<String>,
    /// Splitter: combined-end bit width.
    #[serde(default)]
    width: Option<u32>,
    /// Splitter: number of fan-out legs.
    #[serde(default)]
    fanout: Option<u32>,
    /// BitExtender: input bit width.
    #[serde(default)]
    in_width: Option<u32>,
    /// BitExtender: output bit width.
    #[serde(default)]
    out_width: Option<u32>,
    /// BitExtender: sign extension (false = zero-fill).
    #[serde(default)]
    sign: Option<bool>,
    /// ROM4: four 0/1 chars (word i = char i). Absent keeps the 1010 default.
    #[serde(default)]
    contents: Option<String>,
}

fn repo_path(relative: &str) -> PathBuf {
    // Fixture paths in the expectations file are repo-root anchored
    // (e.g. "test-vectors/logisim/fixtures/comb-and.circ").
    PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .join("../../")
        .join(relative)
}

fn gate_kind(name: &str) -> GateKind {
    match name {
        "AND" => GateKind::And,
        "OR" => GateKind::Or,
        "NOT" => GateKind::Not,
        "NAND" => GateKind::Nand,
        "NOR" => GateKind::Nor,
        "XOR" => GateKind::Xor,
        "XNOR" => GateKind::Xnor,
        "BUF" => GateKind::Buf,
        "ControlledBuffer" => GateKind::ControlledBuffer,
        "MUX2" => GateKind::Mux2,
        "INPUT" => GateKind::Input,
        "OUTPUT" => GateKind::Output,
        "Dff" => GateKind::Dff,
        "Tff" => GateKind::Tff,
        "Jkff" => GateKind::Jkff,
        "Latch" => GateKind::Latch,
        "Sr" => GateKind::Sr,
        "Rom4" => GateKind::Rom4,
        "Pla" => GateKind::Pla,
        "Ram8" => GateKind::Ram8,
        "Counter" => GateKind::Counter,
        "ShiftReg4" => GateKind::ShiftReg4,
        "Adder" => GateKind::Adder,
        "OddParity" => GateKind::OddParity,
        "Demux" => GateKind::Demux,
        "Comparator" => GateKind::Comparator,
        "Splitter" | "BitExtender" => {
            panic!("expectations kind `{name}` carries parameters; construct it in build_netlist instead of gate_kind")
        }
        other => panic!("expectations use Rust gate kind `{other}`, which the engine does not expose; extend the mapping explicitly instead of defaulting"),
    }
}

fn spec_kind(spec: &GateSpec) -> GateKind {
    match spec.kind.as_str() {
        "Splitter" => GateKind::Splitter {
            width: spec.width.unwrap_or_else(|| {
                panic!("Splitter gate {} must declare its trunk width", spec.id)
            }),
            fanout: spec
                .fanout
                .unwrap_or_else(|| panic!("Splitter gate {} must declare its fanout", spec.id)),
        },
        "BitExtender" => GateKind::BitExtender {
            in_width: spec.in_width.unwrap_or_else(|| {
                panic!("BitExtender gate {} must declare its in_width", spec.id)
            }),
            out_width: spec.out_width.unwrap_or_else(|| {
                panic!("BitExtender gate {} must declare its out_width", spec.id)
            }),
            sign: spec.sign.unwrap_or(false),
        },
        other => gate_kind(other),
    }
}
fn build_netlist(spec: &NetlistSpec) -> (Netlist, Vec<(String, String)>) {
    let mut netlist = Netlist::new();
    let mut input_gate_ids: Vec<(String, String)> = Vec::new();
    for g in &spec.gates {
        let drive = match (&g.drive, spec_kind(g)) {
            (Some(d), GateKind::Input) => Some(parse_logic(d)),
            (_, kind) => {
                assert!(
                    !matches!(kind, GateKind::Input),
                    "input gate {} must carry a power-up drive",
                    g.id
                );
                None
            }
        };
        if spec_kind(g) == GateKind::Input {
            input_gate_ids.push((g.id.clone(), g.out.clone()));
        }
        netlist.add_gate(Gate {
            id: GateId(g.id.clone()),
            kind: spec_kind(g),
            inputs: g.inputs.iter().map(|n| NodeId(n.clone())).collect(),
            output: NodeId(g.out.clone()),
            drive,
            extra_outputs: g.outputs.iter().map(|n| NodeId(n.clone())).collect(),
            contents: g.contents.clone(),
        });
    }
    (netlist, input_gate_ids)
}

fn parse_logic(c: &str) -> Logic {
    let mut chars = c.chars();
    let first = chars
        .next()
        .unwrap_or_else(|| panic!("empty logic literal"));
    Logic::from_char(first).unwrap_or_else(|| panic!("invalid logic literal {c}"))
}

fn apply_set(
    engine: &mut Engine,
    input_gate_ids: &[(String, String)],
    set: &BTreeMap<String, String>,
) {
    for (gate_id, node) in input_gate_ids {
        if let Some(value) = set.get(node) {
            engine
                .set_input(gate_id, parse_logic(value))
                .unwrap_or_else(|e| panic!("set_input({gate_id}) failed: {}", e.message));
        }
    }
}

fn check_outputs(
    engine: &Engine,
    row_id: &str,
    outputs: &[String],
    expect: &BTreeMap<String, String>,
) {
    for label in outputs {
        let want = expect
            .get(label)
            .unwrap_or_else(|| panic!("{row_id}: expectation missing output {label}"));
        let got = engine.get(&format!("obs_{label}"));
        assert_eq!(
            got.as_char().to_string(),
            *want,
            "{row_id}: output {label} mismatch"
        );
    }
}

/// Counted skip ledger — every skipped matrix id prints its reason and the
/// totals are asserted against the useful-subset matrix so silence is
/// impossible and promotions stay consistent.
#[test]
fn skips_are_explicit_and_counted() {
    let doc: Expectations =
        serde_json::from_str(EXPECTATIONS).expect("parse cross-engine-expectations.json");
    let matrix: serde_json::Value =
        serde_json::from_str(MATRIX).expect("parse useful-subset.matrix.json");
    let matrix_ids: BTreeSet<String> = matrix["rows"]
        .as_array()
        .expect("matrix rows")
        .iter()
        .map(|row| row["id"].as_str().expect("row id").to_owned())
        .collect();
    let classified: BTreeSet<String> = doc.rows.keys().chain(doc.skips.keys()).cloned().collect();
    let total = doc.rows.len() + doc.skips.len();
    println!("\n=== cross-engine coverage ledger ===");
    for (id, reason) in &doc.skips {
        println!("SKIP {id}: {reason}");
    }
    println!(
        "concrete rows: {}, explicit skips: {}, total matrix ids accounted for: {total}",
        doc.rows.len(),
        doc.skips.len()
    );
    assert!(
        doc.rows.len() >= 20,
        "acceptance requires at least 20 concretely exercised fixtures"
    );
    assert_eq!(
        classified, matrix_ids,
        "rows + skips must account for exactly the useful-subset matrix ids"
    );
    assert_eq!(
        total,
        matrix_ids.len(),
        "rows + skips total must equal the matrix id count"
    );
    for reason in doc.skips.values() {
        assert!(reason.len() > 10, "skip reasons must be substantive");
    }
}

#[test]
fn every_concrete_row_points_at_an_existing_fixture() {
    let doc: Expectations = serde_json::from_str(EXPECTATIONS).expect("parse expectations");
    for (id, row) in &doc.rows {
        let path = repo_path(&row.fixture);
        assert!(
            path.exists(),
            "{id}: fixture missing on disk: {}",
            path.display()
        );
    }
}

#[test]
fn rust_engine_matches_committed_expectations_per_fixture() {
    let doc: Expectations = serde_json::from_str(EXPECTATIONS).expect("parse expectations");
    let mut exercised = 0usize;
    let mut failures = Vec::new();

    for (id, row) in &doc.rows {
        let path = repo_path(&row.fixture);
        // Read the raw fixture to prove it exists and stays untouched by this harness.
        fs::read_to_string(&path)
            .unwrap_or_else(|e| panic!("{id}: cannot read fixture {}: {e}", path.display()));
        exercised += 1;

        let run_row = || -> Result<(), String> {
            let (netlist, inputs) = build_netlist(&row.netlist);
            let mut engine = Engine::new(netlist);
            if !row.vectors.is_empty() {
                for vector in &row.vectors {
                    apply_set(&mut engine, &inputs, &vector.set);
                    engine.settle();
                    check_outputs(&engine, id, &row.outputs, &vector.expect);
                }
            } else {
                for step in &row.steps {
                    apply_set(&mut engine, &inputs, &step.set);
                    engine.settle();
                    check_outputs(&engine, id, &row.outputs, &step.expect);
                }
            }
            Ok(())
        };
        if let Err(message) = run_row() {
            failures.push(format!("{id}: {message}"));
        }
    }

    assert!(
        failures.is_empty(),
        "cross-engine mismatches:\n{}",
        failures.join("\n")
    );
    assert_eq!(exercised, doc.rows.len());
}

#[test]
fn packed_bus_width8_and_agrees_with_committed_vectors() {
    use simulator_core::{packed_and, PackedLogic};

    let doc: Expectations = serde_json::from_str(EXPECTATIONS).expect("parse expectations");
    let row = doc
        .packed
        .get("bus-width8-and")
        .expect("bus-width8-and packed leg");

    fn bits(s: &str, width: usize) -> PackedLogic {
        assert_eq!(s.len(), width);
        PackedLogic::new(
            s.chars()
                .map(|c| Logic::from_char(c).expect("valid bit char"))
                .collect(),
        )
        .expect("valid width")
    }

    assert_eq!(row.op, "and", "only AND is claimed for this fixture");
    for vector in &row.vectors {
        let got = packed_and(&bits(&vector.a, row.width), &bits(&vector.b, row.width))
            .expect("same-width operands");
        let got_string: String = got.bits.iter().map(|b| b.as_char()).collect();
        assert_eq!(
            got_string, vector.expect,
            "8-bit AND mismatch for {} & {}",
            vector.a, vector.b
        );
    }
}

/// Rust-side scalar differential for the promoted Adder fixture: a flat
/// full-adder netlist driven through INPUT gates and observed via BUFs,
/// mirroring the committed comb-adder expectations row.
#[test]
fn rust_adder_netlist_matches_committed_vectors() {
    let mut netlist = Netlist::new();
    for (id, node, drive) in [
        ("in_A", "A", Logic::Zero),
        ("in_B", "B", Logic::One),
        ("in_CIN", "CIN", Logic::X),
    ] {
        netlist.add_gate(Gate {
            id: GateId(id.into()),
            kind: GateKind::Input,
            inputs: vec![],
            output: NodeId(node.into()),
            drive: Some(drive),
            extra_outputs: vec![],
            contents: None,
        });
    }
    netlist.add_gate(Gate {
        id: GateId("adder1".into()),
        kind: GateKind::Adder,
        inputs: vec![NodeId("A".into()), NodeId("B".into()), NodeId("CIN".into())],
        output: NodeId("sum".into()),
        extra_outputs: vec![NodeId("cout".into())],
        contents: None,
        drive: None,
    });
    netlist.add_gate(Gate {
        id: GateId("obs_SUM".into()),
        kind: GateKind::Buf,
        inputs: vec![NodeId("sum".into())],
        output: NodeId("obs_SUM".into()),
        drive: None,
        extra_outputs: vec![],
        contents: None,
    });
    netlist.add_gate(Gate {
        id: GateId("obs_COUT".into()),
        kind: GateKind::Buf,
        inputs: vec![NodeId("cout".into())],
        output: NodeId("obs_COUT".into()),
        drive: None,
        extra_outputs: vec![],
        contents: None,
    });
    let mut engine = Engine::new(netlist);
    engine.settle();
    // A=0, B=1, CIN=X: sum is undecidable (XOR), but majority(0,1,X) has no
    // controlling pair (only B=1 with two unknowns), so carry stays X.
    assert_eq!(engine.get("obs_SUM"), Logic::X);
    assert_eq!(engine.get("obs_COUT"), Logic::X);

    // CIN=1: A=0,B=1,CIN=1 -> sum 0, cout 1.
    engine.set_input("in_CIN", Logic::One).unwrap();
    engine.settle();
    assert_eq!(engine.get("obs_SUM"), Logic::Zero);
    assert_eq!(engine.get("obs_COUT"), Logic::One);

    // A=1: A=1,B=1,CIN=1 -> sum 1, cout 1.
    engine.set_input("in_A", Logic::One).unwrap();
    engine.settle();
    assert_eq!(engine.get("obs_SUM"), Logic::One);
    assert_eq!(engine.get("obs_COUT"), Logic::One);

    // A=1,B=1,CIN=0: sum = 1 xor 1 xor 0 = 0, cout = majority(1,1,0) = 1
    // (AND dominance resolves the carry despite nothing else changing).
    engine.set_input("in_A", Logic::One).unwrap();
    engine.set_input("in_CIN", Logic::Zero).unwrap();
    engine.settle();
    assert_eq!(engine.get("obs_SUM"), Logic::Zero);
    assert_eq!(engine.get("obs_COUT"), Logic::One);
}

/// Rust-side scalar differential for the promoted Odd Parity fixture:
/// N-input odd parity over INPUT gates, observed via a BUF.
#[test]
fn rust_odd_parity_netlist_matches_committed_vectors() {
    let mut netlist = Netlist::new();
    for (id, node, drive) in [
        ("in_A", "A", Logic::Zero),
        ("in_B", "B", Logic::Zero),
        ("in_C", "C", Logic::One),
    ] {
        netlist.add_gate(Gate {
            id: GateId(id.into()),
            kind: GateKind::Input,
            inputs: vec![],
            output: NodeId(node.into()),
            drive: Some(drive),
            extra_outputs: vec![],
            contents: None,
        });
    }
    netlist.add_gate(Gate {
        id: GateId("parity3".into()),
        kind: GateKind::OddParity,
        inputs: vec![NodeId("A".into()), NodeId("B".into()), NodeId("C".into())],
        output: NodeId("y".into()),
        drive: None,
        extra_outputs: vec![],
        contents: None,
    });
    netlist.add_gate(Gate {
        id: GateId("obs_Y".into()),
        kind: GateKind::Buf,
        inputs: vec![NodeId("y".into())],
        output: NodeId("obs_Y".into()),
        drive: None,
        extra_outputs: vec![],
        contents: None,
    });
    let mut engine = Engine::new(netlist);
    engine.settle();
    // 0,0,1 -> one 1 -> odd parity -> 1.
    assert_eq!(engine.get("obs_Y"), Logic::One);

    // 0,1,1 -> two 1s -> even parity -> 0.
    engine.set_input("in_B", Logic::One).unwrap();
    engine.settle();
    assert_eq!(engine.get("obs_Y"), Logic::Zero);

    // Any unknown input makes parity undecidable -> X.
    engine.set_input("in_C", Logic::X).unwrap();
    engine.settle();
    assert_eq!(engine.get("obs_Y"), Logic::X);

    // Z likewise counts as neither 0 nor 1 -> X.
    engine.set_input("in_C", Logic::Z).unwrap();
    engine.settle();
    assert_eq!(engine.get("obs_Y"), Logic::X);
}
