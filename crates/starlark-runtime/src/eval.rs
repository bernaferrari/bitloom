use starlark::environment::{Globals, GlobalsBuilder, Module};
use starlark::eval::Evaluator;
use starlark::syntax::{AstModule, Dialect, DialectTypes};

use crate::builtins::{circuit_builtins, OpStore};
use crate::ops::{circuit_from_ops, CircuitSnapshot, GenOp, GeneratorProgram};

#[derive(Debug, Clone)]
pub struct EvalOptions {
    /// Enable optional type annotations (Starlark dialect extension).
    pub enable_types: bool,
    /// Soft cap on emitted ops (DoS guard for browser/agent use).
    pub max_ops: usize,
}

impl Default for EvalOptions {
    fn default() -> Self {
        Self {
            enable_types: true,
            max_ops: 10_000,
        }
    }
}

#[derive(Debug, Clone)]
pub struct EvalResult {
    pub name: String,
    pub ops: Vec<GenOp>,
    pub circuit: CircuitSnapshot,
    pub return_value: String,
}

fn dialect(opts: &EvalOptions) -> Dialect {
    Dialect {
        enable_types: if opts.enable_types {
            DialectTypes::Enable
        } else {
            DialectTypes::Disable
        },
        // Generators are scripts, not Bazel .bzl modules — allow top-level for/if.
        enable_top_level_stmt: true,
        enable_keyword_only_arguments: true,
        enable_f_strings: true,
        ..Dialect::Standard
    }
}

fn globals() -> Globals {
    GlobalsBuilder::standard().with(circuit_builtins).build()
}

/// Evaluate Starlark source and collect generator ops.
pub fn evaluate_source(
    filename: &str,
    source: &str,
    opts: EvalOptions,
) -> anyhow::Result<EvalResult> {
    let ast = AstModule::parse(filename, source.to_owned(), &dialect(&opts))
        .map_err(|e| anyhow::anyhow!("parse error: {e}"))?;
    let globals = globals();
    let store = OpStore::default();

    let return_value = Module::with_temp_heap(|module| -> anyhow::Result<String> {
        let mut eval = Evaluator::new(&module);
        eval.extra = Some(&store);
        let res = eval
            .eval_module(ast, &globals)
            .map_err(|e| anyhow::anyhow!("runtime error: {e}"))?;
        Ok(res.to_string())
    })?;

    let ops = store.ops.borrow().clone();
    if ops.len() > opts.max_ops {
        anyhow::bail!(
            "generator produced {} ops; max allowed is {}",
            ops.len(),
            opts.max_ops
        );
    }

    let name = filename
        .rsplit(['/', '\\'])
        .next()
        .unwrap_or(filename)
        .trim_end_matches(".star")
        .trim_end_matches(".bzl")
        .to_string();

    let circuit = circuit_from_ops(&ops);
    Ok(EvalResult {
        name,
        ops,
        circuit,
        return_value,
    })
}

/// JSON bundle for WASM/JS: `{ name, ops, circuit, returnValue }`.
pub fn evaluate_source_json(
    filename: &str,
    source: &str,
    opts: EvalOptions,
) -> anyhow::Result<String> {
    let result = evaluate_source(filename, source, opts)?;
    let program = GeneratorProgram {
        name: result.name.clone(),
        ops: result.ops.clone(),
    };
    let value = serde_json::json!({
        "name": result.name,
        "ops": program.ops,
        "circuit": result.circuit,
        "returnValue": result.return_value,
    });
    Ok(serde_json::to_string(&value)?)
}
