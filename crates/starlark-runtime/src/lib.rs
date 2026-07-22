//! Hermetic Starlark generator runtime for Circuit Studio.
//!
//! Programs call typed builtins (`place`, `connect`, `comment`, …) which accumulate
//! a deterministic list of [`GenOp`] values. No filesystem, network, or host clock
//! access is exposed.

mod builtins;
mod eval;
mod ops;

pub use eval::{evaluate_source, evaluate_source_json, EvalOptions, EvalResult};
pub use ops::{
    circuit_from_ops, ComponentInstance, GenOp, GeneratorProgram, WireSegment,
};

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn inverter_program_places_and_connects() {
        let src = r#"
place("C-INPUT", 0, 0, name = "A")
n = place("C-NOT", 80, 0)
place("C-OUTPUT", 160, 0, name = "Y")
connect("A", n)
connect(n, "Y")
comment("generated inverter")
"#;
        let result = evaluate_source("inverter.star", src, EvalOptions::default()).unwrap();
        assert!(result.ops.iter().any(|o| matches!(o, GenOp::Place { type_id, .. } if type_id == "C-INPUT")));
        assert!(result.ops.iter().any(|o| matches!(o, GenOp::Connect { .. })));
        let circuit = circuit_from_ops(&result.ops);
        assert_eq!(circuit.components.len(), 3);
        assert_eq!(circuit.wires.len(), 2);
    }

    #[test]
    fn loops_and_math_are_deterministic() {
        let src = r#"
for i in range(3):
    place("C-INPUT", 0, i * 40, name = "I%d" % i)
"#;
        let a = evaluate_source("loop.star", src, EvalOptions::default()).unwrap();
        let b = evaluate_source("loop.star", src, EvalOptions::default()).unwrap();
        assert_eq!(a.ops, b.ops);
        assert_eq!(a.ops.len(), 3);
    }

    #[test]
    fn rejects_unknown_component_type() {
        let src = r#"place("C-NOPE", 0, 0)"#;
        let err = evaluate_source("bad.star", src, EvalOptions::default()).unwrap_err();
        assert!(err.to_string().contains("unknown component") || err.to_string().contains("C-NOPE"));
    }

    #[test]
    fn gate_helpers_work() {
        let src = r#"
a = input(0, 0, name = "A")
b = input(0, 40, name = "B")
y = AND(80, 20, a, b, name = "Ygate")
out = output(160, 20, name = "Y")
connect(y, out)
"#;
        let result = evaluate_source("and.star", src, EvalOptions::default()).unwrap();
        let places: Vec<_> = result
            .ops
            .iter()
            .filter_map(|o| match o {
                GenOp::Place { type_id, name, .. } => Some((type_id.as_str(), name.clone())),
                _ => None,
            })
            .collect();
        assert!(places.iter().any(|(t, _)| *t == "C-AND"));
        assert!(places.iter().any(|(t, n)| *t == "C-OUTPUT" && n.as_deref() == Some("Y")));
        let circuit = circuit_from_ops(&result.ops);
        assert!(circuit.wires.len() >= 3);
    }

    #[test]
    fn json_roundtrip() {
        let src = r#"place("C-NOT", 10, 20, name = "n")"#;
        let json = evaluate_source_json("n.star", src, EvalOptions::default()).unwrap();
        let v: serde_json::Value = serde_json::from_str(&json).unwrap();
        assert_eq!(v["ops"][0]["op"], "place");
        assert_eq!(v["ops"][0]["typeId"], "C-NOT");
    }
}
