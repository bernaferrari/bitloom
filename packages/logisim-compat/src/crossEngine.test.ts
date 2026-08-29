import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// Engine under differential test — proves the JS-truth-runner and the
// production JS engine agree with each other and with the committed claim.
import { JsEngine, type Gate, type GateKind, type Logic } from "@signal-foundry/simulator-js";
import { parseLogisimProject } from "./project";
import { runImportedTiming, runImportedTruth, type LogicLevel } from "./truth";

type Vector = { set: Record<string, string>; expect: Record<string, string> };
type Step = Vector & { why?: string };
type TruthLeg =
  | {
      mode: "truth";
      vectors: { inputs: Record<string, LogicLevel>; outputs: Record<string, LogicLevel> }[];
    }
  | {
      mode: "timing";
      steps: { inputs: Record<string, LogicLevel>; outputs: Record<string, LogicLevel> }[];
    };
type NetlistSpec = {
  gates: {
    id: string;
    kind: string;
    inputs: string[];
    out: string;
    /** Positional auxiliary outputs after `out` for multi-output gates. */
    outputs?: string[];
    drive: string | null;
    /** Splitter: combined-end bit width. */
    width?: number;
    /** Splitter: number of fan-out legs. */
    fanout?: number;
    /** BitExtender: input bit width. */
    in_width?: number;
    /** BitExtender: output bit width. */
    out_width?: number;
    /** BitExtender: sign extension (false = zero-fill). */
    sign?: boolean;
    /** ROM4: four 0/1 chars, word i = char i; absent keeps the 1010 default. */
    contents?: string;
  }[];
};
type EngineRow = {
  fixture: string;
  rust: string;
  js: string;
  inputs: string[];
  outputs: string[];
  vectors?: Vector[];
  steps?: Step[];
  truth?: TruthLeg;
  netlist: NetlistSpec;
};
type Expectations = {
  schemaVersion: number;
  disclaimer: string;
  rows: Record<string, EngineRow>;
  skips: Record<string, string>;
};

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "../../..");
const expectationsPath = join(repoRoot, "test-vectors/logisim/cross-engine-expectations.json");
const expectations = JSON.parse(readFileSync(expectationsPath, "utf8")) as Expectations;

const RUST_TO_JS_GATE: Record<string, GateKind> = {
  AND: "AND",
  OR: "OR",
  NOT: "NOT",
  NAND: "NAND",
  NOR: "NOR",
  XOR: "XOR",
  XNOR: "XNOR",
  BUF: "BUF",
  ControlledBuffer: "TRI",
  MUX2: "MUX2",
  INPUT: "INPUT",
  OUTPUT: "OUTPUT",
  Dff: "DFF",
  Tff: "TFF",
  Jkff: "JKFF",
  Sr: "SR",
  Rom4: "ROM4",
  Pla: "PLA",
  Ram8: "RAM8",
  Counter: "COUNTER",
  ShiftReg4: "SHIFTREG4",
  Adder: "ADDER",
  OddParity: "ODDPARITY",
  Demux: "DEMUX",
  Comparator: "COMPARATOR",
  Splitter: "SPLITTER",
  BitExtender: "BITEXTENDER",
};

const asLogic = (value: string): Logic => {
  if (value === "0" || value === "1" || value === "X" || value === "Z") return value;
  throw new Error(`invalid logic literal ${value}`);
};

function buildJsNetlist(spec: NetlistSpec): {
  netlist: { gates: Gate[]; nodes: string[] };
  inputGateIds: [string, string][];
} {
  const gates: Gate[] = [];
  /** Static string-keyed membership per project convention (no Set needed). */
  const nodes: Record<string, true> = {};
  const inputGateIds: [string, string][] = [];
  for (const g of spec.gates) {
    const kind = RUST_TO_JS_GATE[g.kind];
    if (!kind)
      throw new Error(`no JS gate mapping for Rust kind ${g.kind}; extend the table explicitly`);
    for (const input of g.inputs) nodes[input] = true;
    nodes[g.out] = true;
    for (const extra of g.outputs ?? []) nodes[extra] = true;
    if (kind === "INPUT") inputGateIds.push([g.id, g.out]);
    gates.push({
      id: g.id,
      kind,
      inputs: [...g.inputs],
      output: g.out,
      ...(kind === "INPUT" && g.drive ? { drive: asLogic(g.drive) } : {}),
      // Ledger JSON uses the Rust convention (out + extras); the JS engine's
      // `outputs` array includes the primary output as its first element.
      ...(g.outputs && g.outputs.length > 0
        ? { outputs: [g.out, ...g.outputs.filter((n) => n !== g.out)] }
        : {}),
      ...(g.sign !== undefined ? { sign: g.sign } : {}),
      // ROM4 contents ride the JS engine's `code` field (4-char 0/1 table).
      ...(g.contents ? { code: g.contents } : {}),
      ...(g.width !== undefined ? { width: g.width } : {}),
      ...(g.fanout !== undefined ? { fanout: g.fanout } : {}),
      ...(g.in_width !== undefined ? { inWidth: g.in_width } : {}),
      ...(g.out_width !== undefined ? { outWidth: g.out_width } : {}),
      ...(g.sign !== undefined ? { sign: g.sign } : {}),
    });
  }
  return { netlist: { gates, nodes: Object.keys(nodes) }, inputGateIds };
}

function runRow(row: EngineRow): void {
  const { netlist, inputGateIds } = buildJsNetlist(row.netlist);
  const engine = new JsEngine(netlist);
  const applySet = (set: Record<string, string>): void => {
    for (const [gateId, node] of inputGateIds) {
      if (node in set) engine.setInput(gateId, asLogic(set[node]!));
    }
  };
  const checkOutputs = (want: Record<string, string>, context: string): void => {
    for (const label of row.outputs) {
      const expected = want[label];
      if (expected === undefined)
        throw new Error(`${context}: expectation missing output ${label}`);
      expect(engine.get(`obs_${label}`), `${context}: output ${label}`).toBe(asLogic(expected));
    }
  };
  const vectors = row.vectors ?? [];
  const steps = row.steps ?? [];
  if (vectors.length > 0) {
    vectors.forEach((vector, index) => {
      applySet(vector.set);
      engine.settle();
      checkOutputs(vector.expect, `vector[${index}]`);
    });
  } else {
    steps.forEach((step, index) => {
      applySet(step.set);
      engine.settle();
      checkOutputs(step.expect, `step[${index}]${step.why ? ` (${step.why})` : ""}`);
    });
  }
}

describe("logisim cross-engine differentials", () => {
  it("accounts for every useful-subset matrix id with a concrete row or an explicit counted skip", () => {
    const matrixIds = (
      JSON.parse(
        readFileSync(join(repoRoot, "test-vectors/logisim/useful-subset.matrix.json"), "utf8"),
      ) as { rows: { id: string }[] }
    ).rows.map((row) => row.id);
    const classified = [...Object.keys(expectations.rows), ...Object.keys(expectations.skips)];
    const seen: Record<string, true> = {};
    for (const id of classified) {
      expect(seen[id], `duplicate classification for ${id}`).toBeUndefined();
      seen[id] = true;
    }
    expect(classified.sort()).toEqual([...matrixIds].sort());
    expect(Object.keys(expectations.rows).length).toBeGreaterThanOrEqual(20);
    for (const reason of Object.values(expectations.skips)) {
      expect(reason.length).toBeGreaterThan(10);
    }
  });

  it("js engine matches committed expectations on every concrete row", () => {
    const failures: string[] = [];
    for (const [id, row] of Object.entries(expectations.rows)) {
      try {
        runRow(row);
      } catch (error) {
        failures.push(`${id}: ${(error as Error).message}`);
      }
    }
    expect(failures, failures.join("\n")).toEqual([]);
  });

  it("js truth runner agrees with the same committed expectations where a truth leg is claimed", () => {
    let legsRun = 0;
    for (const [id, row] of Object.entries(expectations.rows)) {
      if (!row.truth) continue;
      legsRun += 1;
      const xml = readFileSync(join(repoRoot, row.fixture), "utf8");
      const parsed = parseLogisimProject(xml);
      expect(parsed.ok, id).toBe(true);
      if (!parsed.ok || !row.truth) continue;
      const result =
        row.truth.mode === "timing"
          ? runImportedTiming(parsed.project, row.truth.steps)
          : runImportedTruth(parsed.project, row.truth.vectors);
      expect(result, id).toEqual({ ok: true });
    }
    // The truth-runner leg must stay non-trivial: at least one fixture per mode.
    expect(legsRun).toBeGreaterThanOrEqual(2);
  });

  it("keeps every skip honest: skipped fixtures still parse and their blockers are visible", () => {
    for (const [id, reason] of Object.entries(expectations.skips)) {
      const row = Object.entries(expectations.rows).find(([, candidate]) =>
        candidate.fixture.endsWith(`${id}.circ`),
      );
      expect(row, `${id} double-classified`).toBeUndefined();
      expect(reason).toBeTruthy();
    }
  });

  it("fails when a committed expectation is deliberately altered", () => {
    const original = structuredClone(expectations.rows["comb-not"]);
    try {
      expectations.rows["comb-not"].vectors = original.vectors!.map((vector) => ({
        set: vector.set,
        expect: { Y: vector.expect.Y === "0" ? "1" : "0" },
      }));
      expect(() => runRow(expectations.rows["comb-not"])).toThrow(/output Y/);
    } finally {
      expectations.rows["comb-not"] = original;
    }
  });
});
