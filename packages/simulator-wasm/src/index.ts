export type WasmBackend = {
  available: boolean;
  engine: "js-fallback" | "wasm";
  reason?: string;
};

/**
 * WASM simulator backend probe.
 * The Rust/WASM artifact is optional; until it is linked into this package
 * we report unavailable so the app uses the deterministic JS engine.
 * Static import cannot work here — the native pkg is platform-optional.
 */
export async function tryLoadWasm(): Promise<WasmBackend> {
  return {
    available: false,
    engine: "js-fallback",
    reason: "WASM artifact not packaged; using deterministic JS engine",
  };
}
