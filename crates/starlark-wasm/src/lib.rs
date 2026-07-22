//! WASM API for the hermetic Starlark generator runtime.

use starlark_runtime::{evaluate_source_json, EvalOptions};
use wasm_bindgen::prelude::*;

#[wasm_bindgen(start)]
pub fn start() {
    console_error_panic_hook::set_once();
}

/// Evaluate Starlark source. Returns JSON:
/// `{ name, ops, circuit, returnValue }`
#[wasm_bindgen(js_name = evaluateStarlark)]
pub fn evaluate_starlark(filename: &str, source: &str) -> Result<String, JsError> {
    evaluate_source_json(filename, source, EvalOptions::default())
        .map_err(|e| JsError::new(&e.to_string()))
}

/// Evaluate with options JSON: `{ enableTypes?: bool, maxOps?: number }`
#[wasm_bindgen(js_name = evaluateStarlarkWithOptions)]
pub fn evaluate_starlark_with_options(
    filename: &str,
    source: &str,
    options_json: &str,
) -> Result<String, JsError> {
    let v: serde_json::Value =
        serde_json::from_str(options_json).unwrap_or_else(|_| serde_json::json!({}));
    let opts = EvalOptions {
        enable_types: v
            .get("enableTypes")
            .and_then(|x| x.as_bool())
            .unwrap_or(true),
        max_ops: v
            .get("maxOps")
            .and_then(|x| x.as_u64())
            .unwrap_or(10_000) as usize,
    };
    evaluate_source_json(filename, source, opts).map_err(|e| JsError::new(&e.to_string()))
}

/// Runtime identity for feature detection from JS.
#[wasm_bindgen(js_name = starlarkRuntimeInfo)]
pub fn starlark_runtime_info() -> String {
    serde_json::json!({
        "engine": "starlark-rust",
        "version": env!("CARGO_PKG_VERSION"),
        "available": true,
    })
    .to_string()
}
