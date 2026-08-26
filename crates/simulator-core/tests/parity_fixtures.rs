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
use std::collections::BTreeMap;
use std::fs;
use std::path::PathBuf;

const EXPECTATIONS: &str =
    include_str!("../../../test-vectors/logisim/cross-engine-expectations.json");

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
    drive: Option<String>,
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
        "MUX2" => GateKind::Mux2,
        "INPUT" => GateKind::Input,
        "OUTPUT" => GateKind::Output,
        "Dff" => GateKind::Dff,
        "Tff" => GateKind::Tff,
        other => panic!("expectations use Rust gate kind `{other}`, which the engine does not expose; extend the mapping explicitly instead of defaulting"),
    }
}

fn build_netlist(spec: &NetlistSpec) -> (Netlist, Vec<(String, String)>) {
    let mut netlist = Netlist::new();
    let mut input_gate_ids: Vec<(String, String)> = Vec::new();
    for g in &spec.gates {
        let drive = match (&g.drive, gate_kind(&g.kind)) {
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
        if gate_kind(&g.kind) == GateKind::Input {
            input_gate_ids.push((g.id.clone(), g.out.clone()));
        }
        netlist.add_gate(Gate {
            id: GateId(g.id.clone()),
            kind: gate_kind(&g.kind),
            inputs: g.inputs.iter().map(|n| NodeId(n.clone())).collect(),
            output: NodeId(g.out.clone()),
            drive,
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
/// totals are asserted so silence is impossible.
#[test]
fn skips_are_explicit_and_counted() {
    let doc: Expectations =
        serde_json::from_str(EXPECTATIONS).expect("parse cross-engine-expectations.json");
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
        total, 45,
        "every useful-subset matrix id must be classified"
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
