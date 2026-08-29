/**
 * Starlark generators for Circuit Studio.
 *
 * Evaluation runs the full Facebook starlark-rust interpreter compiled to WASM
 * (`@signal-foundry/starlark-wasm`). Programs call hermetic builtins:
 * place/connect/comment/wire plus gate helpers (AND/OR/XOR/XNOR/NOT/input/output).
 */

import {
  evaluateStarlark as evalWasm,
  initStarlarkRuntime,
  materializeCircuit,
  type StarlarkCircuit,
  type StarlarkEvalResult,
  type StarlarkGenOp,
} from "@signal-foundry/starlark-wasm";

export type GenOp =
  | {
      op: "place";
      typeId: string;
      x: number;
      y: number;
      name?: string;
      id?: string;
      rotation?: number;
    }
  | { op: "connect"; from: string; to: string }
  | { op: "comment"; text: string }
  | { op: "wire"; points: number[] };

export type GeneratorProgram = {
  name: string;
  /** Either pre-emitted ops or Starlark source (preferred). */
  ops?: GenOp[];
  source?: string;
};

export type GeneratorResult = {
  name: string;
  ops: GenOp[];
  circuit: StarlarkCircuit;
  returnValue?: string;
};

function mapOp(op: StarlarkGenOp): GenOp {
  if (op.op === "place") {
    const place: Extract<GenOp, { op: "place" }> = {
      op: "place",
      typeId: op.typeId,
      x: op.x,
      y: op.y,
    };
    if (op.name !== undefined) place.name = op.name;
    if (op.id !== undefined) place.id = op.id;
    if (op.rotation !== undefined) place.rotation = op.rotation;
    return place;
  }
  if (op.op === "wire") {
    return { op: "wire", points: op.points };
  }
  if (op.op === "comment") {
    return { op: "comment", text: op.text };
  }
  return { op: "connect", from: op.from, to: op.to };
}
function validateOps(name: string, ops: GenOp[]): GenOp[] {
  for (const op of ops) {
    if (op.op === "place") {
      if (!op.typeId || !Number.isFinite(op.x) || !Number.isFinite(op.y)) {
        throw new Error(`invalid place op in ${name}`);
      }
    }
    if (op.op === "connect" && (!op.from || !op.to)) {
      throw new Error(`invalid connect op in ${name}`);
    }
    if (op.op === "wire" && (!op.points || op.points.length < 4)) {
      throw new Error(`invalid wire op in ${name}`);
    }
  }
  return ops.map((o) => ({ ...o }));
}

/** Ensure the Rust/WASM interpreter is loaded. */
export async function initStarlark(): Promise<void> {
  await initStarlarkRuntime();
}

/**
 * Run a generator program.
 * - If `source` is set, evaluates full Starlark via starlark-rust (WASM).
 * - If only `ops` is set, validates the typed IR (used by tests / AI tools).
 */
export async function runGeneratorProgram(program: GeneratorProgram): Promise<GenOp[]> {
  const result = await runGenerator(program);
  return result.ops;
}

export async function runGenerator(program: GeneratorProgram): Promise<GeneratorResult> {
  if (program.source && program.source.trim()) {
    const evaluated = await evaluateStarlarkSource(
      program.source,
      `${program.name || "generator"}.star`,
    );
    return evaluated;
  }
  if (program.ops) {
    const ops = validateOps(program.name, program.ops);
    return {
      name: program.name,
      ops,
      circuit: {
        components: ops
          .filter((o): o is Extract<GenOp, { op: "place" }> => o.op === "place")
          .map((o, i) => {
            const component: StarlarkCircuit["components"][number] = {
              id: o.id ?? `c${i + 1}`,
              typeId: o.typeId,
              x: o.x,
              y: o.y,
              rotation: o.rotation ?? 0,
            };
            if (o.name !== undefined) component.label = o.name;
            return component;
          }),
        wires: ops
          .filter((o): o is Extract<GenOp, { op: "wire" }> => o.op === "wire")
          .map((o, i) => ({ id: `w${i + 1}`, points: o.points })),
      },
    };
  }
  throw new Error(`generator ${program.name} has neither source nor ops`);
}

/** Evaluate Starlark source with the Rust interpreter. */
export async function evaluateStarlarkSource(
  source: string,
  filename = "generator.star",
): Promise<GeneratorResult> {
  const result: StarlarkEvalResult = await evalWasm(source, filename);
  return {
    name: result.name,
    ops: result.ops.map(mapOp),
    circuit: result.circuit,
    returnValue: result.returnValue,
  };
}

export { materializeCircuit };
export type { StarlarkCircuit };

/** Example hermetic Starlark program: inverter chain. */
export function exampleInverterProgram(): GeneratorProgram {
  return {
    name: "example_inverter",
    source: `
comment("generated inverter chain")
a = input(0, 0, name = "A")
n = place("C-NOT", 80, 0)
y = output(160, 0, name = "Y")
connect(a, n)
connect(n, y)
`,
  };
}

/** Example half-adder in Starlark. */
export function exampleHalfAdderProgram(): GeneratorProgram {
  return {
    name: "example_half_adder",
    source: `
comment("half adder")
a = input(0, 0, name = "A")
b = input(0, 48, name = "B")
s = XOR(96, 0, a, b)
c = AND(96, 48, a, b)
output(180, 0, name = "Sum")
output(180, 48, name = "Carry")
connect(s, "Sum")
connect(c, "Carry")
`,
  };
}

export function exampleEqualityProgram(): GeneratorProgram {
  return {
    name: "example_equality",
    source: `
comment("bit equality via XNOR")
a = input(0, 0, name = "A")
b = input(0, 48, name = "B")
y = XNOR(96, 16, a, b)
output(180, 20, name = "Y")
connect(y, "Y")
`,
  };
}
