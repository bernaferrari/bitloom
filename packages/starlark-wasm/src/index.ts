import initWasm, {
  evaluateStarlark as evalRaw,
  evaluateStarlarkWithOptions as evalRawOpts,
  starlarkRuntimeInfo as infoRaw,
} from "../pkg/starlark_wasm.js";

export type StarlarkGenOp =
  | {
      op: "place";
      typeId: string;
      x: number;
      y: number;
      name?: string;
      rotation?: number;
      id?: string;
    }
  | { op: "connect"; from: string; to: string }
  | { op: "comment"; text: string }
  | { op: "wire"; points: number[]; bit_width?: number };

export type StarlarkCircuit = {
  components: {
    id: string;
    typeId: string;
    x: number;
    y: number;
    label?: string;
    rotation?: number;
  }[];
  wires: { id: string; points: number[] }[];
};

export type StarlarkEvalResult = {
  name: string;
  ops: StarlarkGenOp[];
  circuit: StarlarkCircuit;
  returnValue: string;
};

export type StarlarkEvalOptions = {
  enableTypes?: boolean;
  maxOps?: number;
};

let ready: Promise<void> | null = null;

async function loadWasmBytes(): Promise<ArrayBuffer | URL> {
  const wasmUrl = new URL("../pkg/starlark_wasm_bg.wasm", import.meta.url);
  // Node / vitest: read file bytes (fetch(file://) is not implemented in undici).
  if (typeof process !== "undefined" && process.versions?.node) {
    const fsModule = "node:fs/promises";
    const urlModule = "node:url";
    const { readFile } = await import(/* @vite-ignore */ fsModule);
    const { fileURLToPath } = await import(/* @vite-ignore */ urlModule);
    const buf = await readFile(fileURLToPath(wasmUrl));
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  }
  return wasmUrl;
}

async function ensureReady(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const module_or_path = await loadWasmBytes();
      await initWasm({ module_or_path });
    })();
  }
  await ready;
}

export async function initStarlarkRuntime(): Promise<void> {
  await ensureReady();
}

export async function starlarkRuntimeInfo(): Promise<{
  engine: string;
  version: string;
  available: boolean;
}> {
  await ensureReady();
  return JSON.parse(infoRaw()) as {
    engine: string;
    version: string;
    available: boolean;
  };
}

export async function evaluateStarlark(
  source: string,
  filename = "generator.star",
  options?: StarlarkEvalOptions,
): Promise<StarlarkEvalResult> {
  await ensureReady();
  const json = options
    ? evalRawOpts(filename, source, JSON.stringify(options))
    : evalRaw(filename, source);
  const parsed = JSON.parse(json) as {
    name: string;
    ops: StarlarkGenOp[];
    circuit: StarlarkCircuit;
    returnValue: string;
  };
  return {
    name: parsed.name,
    ops: parsed.ops,
    circuit: parsed.circuit,
    returnValue: parsed.returnValue,
  };
}

/** Apply evaluated circuit snapshot into collab-style place/wire callbacks. */
export function materializeCircuit(
  circuit: StarlarkCircuit,
  api: {
    place: (typeId: string, x: number, y: number, opts?: { label?: string; id?: string }) => void;
    wire: (points: { x: number; y: number }[]) => void;
  },
): void {
  for (const c of circuit.components) {
    const opts: { label?: string; id?: string } = { id: c.id };
    if (c.label !== undefined) opts.label = c.label;
    api.place(c.typeId, c.x, c.y, opts);
  }
  for (const w of circuit.wires) {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i + 1 < w.points.length; i += 2) {
      pts.push({ x: w.points[i]!, y: w.points[i + 1]! });
    }
    if (pts.length >= 2) api.wire(pts);
  }
}
