import { parseLogisimVectors, specFromLogisimVectors } from "./logisimVectors";
import { SpecError, type Bonus, type GradeSpec, type GradeTest, type Limits, type PinDecl, type RawValue, type Row, type Step, type Visibility } from "./types";
import { ValueError, parseValue } from "./values";

/*
 * The Forge test spec (JSON). A full reference is in apps/forge-grader/gradescope/README.md.
 *
 *   {
 *     "format": "forge-tests/1",
 *     "title": "Full adder",
 *     "tests": [
 *       { "name": "Sum", "points": 4, "inputs": ["A", "B", "Cin"], "outputs": ["S"],
 *         "rows": [[0, 0, 0, 0], [1, 1, 1, 1]] },
 *       { "name": "Carry", "vectors": "A B Cin Cout\n1 1 x 1" },
 *       { "name": "Counts", "points": 5, "steps": [
 *           { "set": { "RST": 1 }, "tick": 1 },
 *           { "set": { "RST": 0 }, "tick": 3, "expect": { "Q": 3 } } ],
 *         "timeout": { "ticks": 100 } }
 *     ],
 *     "bonus": { "maxGates": { "limit": 5, "points": 1 } }
 *   }
 *
 * Rows are positional (inputs then outputs), objects keyed by pin, or { "set", "expect" } pairs.
 */

export const FORGE_SPEC_FORMAT = "forge-tests/1";

export interface SpecSources {
  /** Reads a file a spec refers to (`vectorsFile`), relative to the spec. Absent in the browser. */
  readFile?: (name: string) => string;
}

const VISIBILITY = new Set<Visibility>(["visible", "hidden", "after_due_date", "after_published"]);
const PIN = /^([^\s[\]]+)(?:\[(\d+)\])?$/;

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

function bad(path: string, message: string): never {
  throw new SpecError(`${path}: ${message}`);
}

function positive(v: unknown, path: string, { integer = true, zero = false } = {}): number {
  if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || (!zero && v === 0) || (integer && !Number.isInteger(v))) {
    bad(path, `expected a ${integer ? "whole " : ""}number${zero ? "" : " above 0"}`);
  }
  return v;
}

function readPin(v: unknown, path: string, dir: "in" | "out"): PinDecl {
  if (typeof v === "string") {
    const m = PIN.exec(v.trim());
    if (!m) bad(path, `"${v}" is not a pin (write "Name" or "Name[width]")`);
    return m[2] === undefined ? { name: m[1]!, dir } : { name: m[1]!, width: width(Number(m[2]), path), dir };
  }
  if (isObject(v) && typeof v.name === "string" && v.name.trim()) {
    return v.width === undefined ? { name: v.name.trim(), dir } : { name: v.name.trim(), width: width(v.width, `${path}.width`), dir };
  }
  return bad(path, 'expected a pin name or { "name", "width" }');
}

function width(v: unknown, path: string): number {
  const w = positive(v, path);
  if (w > 32) bad(path, "pins are at most 32 bits wide");
  return w;
}

function readValue(v: unknown, path: string, pin: PinDecl | undefined): RawValue {
  if (typeof v !== "number" && typeof v !== "string") bad(path, "expected a number or a string such as \"0x1F\" or \"x\"");
  try {
    parseValue(v, pin?.width ?? 32);
  } catch (error) {
    if (error instanceof ValueError) bad(path, error.message);
    throw error;
  }
  return v;
}

function readAssignments(v: unknown, path: string, pins: Map<string, PinDecl>): Record<string, RawValue> {
  if (!isObject(v)) bad(path, "expected an object of pin → value");
  const out: Record<string, RawValue> = {};
  for (const [name, value] of Object.entries(v)) out[name] = readValue(value, `${path}.${name}`, pins.get(name));
  return out;
}

/** Pins a test names in rows or steps but didn't declare join its pin list, direction from where they appear. */
function declare(pins: Map<string, PinDecl>, names: Iterable<string>, dir?: "in" | "out") {
  for (const name of names) {
    const known = pins.get(name);
    if (!known) pins.set(name, dir ? { name, dir } : { name });
    else if (dir && known.dir && known.dir !== dir) throw new SpecError(`pin "${name}" is used both as an input and an output`);
    else if (dir && !known.dir) known.dir = dir;
  }
}

function readLimits(v: unknown, path: string): Partial<Limits> {
  if (v === undefined) return {};
  if (!isObject(v)) bad(path, "expected an object");
  const limits: Partial<Limits> = {};
  if (v.ticks !== undefined) limits.maxTicks = positive(v.ticks, `${path}.ticks`);
  if (v.maxTicks !== undefined) limits.maxTicks = positive(v.maxTicks, `${path}.maxTicks`);
  if (v.ms !== undefined) limits.maxMs = positive(v.ms, `${path}.ms`);
  if (v.maxMs !== undefined) limits.maxMs = positive(v.maxMs, `${path}.maxMs`);
  if (v.maxFailuresShown !== undefined) limits.maxFailuresShown = positive(v.maxFailuresShown, `${path}.maxFailuresShown`);
  return limits;
}

function readTest(v: unknown, index: number, sources: SpecSources): GradeTest {
  const path = `tests[${index}]`;
  if (!isObject(v)) bad(path, "expected an object");
  const name = typeof v.name === "string" && v.name.trim() ? v.name.trim() : `Test ${index + 1}`;
  const at = `${path} ("${name}")`;
  const pins = new Map<string, PinDecl>();
  const order: PinDecl[] = [];
  const list = (key: "inputs" | "outputs", dir: "in" | "out") => {
    const raw = v[key];
    if (raw === undefined) return;
    if (!Array.isArray(raw)) bad(`${at}.${key}`, "expected a list of pin names");
    raw.forEach((p, i) => {
      const pin = readPin(p, `${at}.${key}[${i}]`, dir);
      if (pins.has(pin.name)) bad(`${at}.${key}[${i}]`, `pin "${pin.name}" is listed twice`);
      pins.set(pin.name, pin);
      order.push(pin);
    });
  };
  list("inputs", "in");
  list("outputs", "out");

  const test: GradeTest = { name, points: v.points === undefined ? 1 : positive(v.points, `${at}.points`, { integer: false, zero: true }), pins: [] };
  if (v.partial !== undefined) {
    if (typeof v.partial !== "boolean") bad(`${at}.partial`, "expected true or false");
    test.partial = v.partial;
  }
  if (v.visibility !== undefined) {
    if (!VISIBILITY.has(v.visibility as Visibility)) bad(`${at}.visibility`, `expected one of ${[...VISIBILITY].join(", ")}`);
    test.visibility = v.visibility as Visibility;
  }
  const limits = readLimits(v.timeout, `${at}.timeout`);
  if (Object.keys(limits).length) test.limits = limits;

  const kinds = ["rows", "vectors", "vectorsFile", "steps"].filter((k) => v[k] !== undefined);
  if (kinds.length !== 1) bad(at, kinds.length ? `use only one of ${kinds.join(", ")}` : "needs rows, vectors, vectorsFile or steps");

  if (v.vectors !== undefined || v.vectorsFile !== undefined) {
    let text: string;
    if (typeof v.vectors === "string") text = v.vectors;
    else if (typeof v.vectorsFile === "string") {
      if (!sources.readFile) bad(`${at}.vectorsFile`, "files can't be read here; inline the vectors instead");
      text = sources.readFile(v.vectorsFile);
    } else return bad(at, "vectors must be text");
    let table;
    try {
      table = parseLogisimVectors(text);
    } catch (error) {
      if (error instanceof SpecError) throw new SpecError(`${at}${v.vectorsFile ? ` (${v.vectorsFile as string})` : ""}: ${error.message}`);
      throw error;
    }
    for (const pin of table.pins) {
      const declared = pins.get(pin.name);
      if (declared) {
        if (declared.width !== undefined && declared.width !== pin.width) bad(at, `pin "${pin.name}" is ${declared.width} bits in "inputs"/"outputs" but ${pin.width} in the vectors`);
        declared.width = pin.width;
      } else {
        pins.set(pin.name, pin);
        order.push(pin);
      }
    }
    // Line numbers help in a file; inside a JSON string they would point nowhere a student can see.
    test.rows = v.vectorsFile !== undefined ? table.rows : table.rows.map((r) => ({ values: r.values }));
  } else if (v.rows !== undefined) {
    if (!Array.isArray(v.rows) || !v.rows.length) bad(`${at}.rows`, "expected a non-empty list");
    test.rows = v.rows.map((row, i): Row => {
      const rp = `${at}.rows[${i}]`;
      if (Array.isArray(row)) {
        if (!order.length) bad(rp, 'a positional row needs "inputs" and "outputs"');
        if (row.length !== order.length) bad(rp, `has ${row.length} values for ${order.length} pins (${order.map((p) => p.name).join(" ")})`);
        const values: Row["values"] = {};
        row.forEach((value, k) => (values[order[k]!.name] = readValue(value, `${rp}[${k}]`, order[k])));
        return { values };
      }
      if (isObject(row) && (row.set !== undefined || row.expect !== undefined)) {
        const set = row.set === undefined ? {} : readAssignments(row.set, `${rp}.set`, pins);
        const expect = row.expect === undefined ? {} : readAssignments(row.expect, `${rp}.expect`, pins);
        declare(pins, Object.keys(set), "in");
        declare(pins, Object.keys(expect), "out");
        return { values: { ...set, ...expect } };
      }
      const values = readAssignments(row, rp, pins);
      declare(pins, Object.keys(values));
      return { values };
    });
  } else {
    if (!Array.isArray(v.steps) || !v.steps.length) bad(`${at}.steps`, "expected a non-empty list");
    test.steps = v.steps.map((s, i): Step => {
      const sp = `${at}.steps[${i}]`;
      if (!isObject(s)) bad(sp, 'expected { "set", "tick", "expect" }');
      const unknown = Object.keys(s).filter((k) => !["set", "tick", "expect", "note"].includes(k));
      if (unknown.length) bad(sp, `unknown key${unknown.length > 1 ? "s" : ""} ${unknown.join(", ")} (a step has set, tick, expect and note)`);
      const step: Step = {};
      if (s.set !== undefined) {
        step.set = readAssignments(s.set, `${sp}.set`, pins);
        declare(pins, Object.keys(step.set), "in");
      }
      if (s.tick !== undefined) step.tick = positive(s.tick, `${sp}.tick`, { zero: true });
      if (s.expect !== undefined) {
        step.expect = readAssignments(s.expect, `${sp}.expect`, pins);
        declare(pins, Object.keys(step.expect), "out");
      }
      if (typeof s.note === "string") step.note = s.note;
      return step;
    });
  }
  test.pins = [...order, ...[...pins.values()].filter((p) => !order.includes(p))];
  return test;
}

function readBonus(v: unknown): Bonus | undefined {
  if (v === undefined) return undefined;
  if (!isObject(v)) bad("bonus", "expected an object");
  const bonus: Bonus = {};
  for (const key of ["maxGates", "maxPs"] as const) {
    const b = v[key];
    if (b === undefined) continue;
    if (!isObject(b)) bad(`bonus.${key}`, 'expected { "limit", "points" }');
    bonus[key] = { limit: positive(b.limit, `bonus.${key}.limit`, { integer: false, zero: true }), points: positive(b.points, `bonus.${key}.points`, { integer: false }) };
  }
  if (v.requireAllPass !== undefined) {
    if (typeof v.requireAllPass !== "boolean") bad("bonus.requireAllPass", "expected true or false");
    bonus.requireAllPass = v.requireAllPass;
  }
  return bonus;
}

export function readForgeSpec(raw: unknown, sources: SpecSources = {}): GradeSpec {
  if (!isObject(raw)) throw new SpecError("a Forge test spec is a JSON object");
  if (raw.format !== undefined && raw.format !== FORGE_SPEC_FORMAT) throw new SpecError(`unknown format "${String(raw.format)}" (this grader reads ${FORGE_SPEC_FORMAT})`);
  if (!Array.isArray(raw.tests) || !raw.tests.length) throw new SpecError('a spec needs a non-empty "tests" list');
  const spec: GradeSpec = { tests: raw.tests.map((t, i) => readTest(t, i, sources)) };
  const names = new Set<string>();
  for (const t of spec.tests) {
    if (names.has(t.name)) throw new SpecError(`two tests are named "${t.name}"`);
    names.add(t.name);
  }
  if (typeof raw.title === "string") spec.title = raw.title;
  if (typeof raw.circuit === "string" && raw.circuit.trim()) spec.circuit = raw.circuit.trim();
  if (typeof raw.clock === "string" && raw.clock.trim()) spec.clock = raw.clock.trim();
  if (raw.leaderboard === true) spec.leaderboard = true;
  const limits = readLimits(raw.limits, "limits");
  if (Object.keys(limits).length) spec.limits = limits;
  const bonus = readBonus(raw.bonus);
  if (bonus) spec.bonus = bonus;
  return spec;
}

/** Either format from text: JSON when it starts with `{`, otherwise a Logisim test vector file. */
export function parseSpec(text: string, sources: SpecSources & { name?: string } = {}): GradeSpec {
  const trimmed = text.trimStart();
  if (trimmed.startsWith("{")) {
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch (error) {
      throw new SpecError(`the spec is not valid JSON (${(error as Error).message})`);
    }
    return readForgeSpec(raw, sources);
  }
  return specFromLogisimVectors(text, sources.name ? { name: sources.name } : {});
}
