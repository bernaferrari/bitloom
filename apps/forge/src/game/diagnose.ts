import { LIBRARY } from "../model/library";
import type { Circuit } from "../model/types";
import type { Level } from "./levels";
import type { CaseResult, RunResult } from "./runner";

/**
 * "Why it failed", in one plain sentence. Looks at the failing rows (and, when given, the wiring
 * of the level's pins) and names the most likely mistake. Pure: returns a string key for i18n
 * plus its placeholder values, so the UI can say it in any language.
 */

export type DiagnosisKey =
  | "budget"
  | "oscillating"
  | "unwiredOut"
  | "unwiredIn"
  | "floating"
  | "stuck"
  | "inverted"
  | "invertedLoop"
  | "orXor"
  | "allOnes"
  | "ignores"
  | "inputsSwapped"
  | "swapped"
  | "follows"
  | "noLoop"
  | "forgets"
  | "jumpy"
  | "signMix"
  | "lowByOne"
  | "highByOne"
  | "bitsReversed"
  | "lateTick"
  | "earlyTick"
  | "oneRow"
  | "oneOutput"
  | "generic";

export interface Diagnosis {
  key: DiagnosisKey;
  vars: Record<string, string | number>;
  /** Index of the row worth looking at first, if one stands out. */
  row?: number;
}

const d = (key: DiagnosisKey, vars: Diagnosis["vars"] = {}, row?: number): Diagnosis => ({ key, vars, ...(row !== undefined ? { row } : {}) });

const rowText = (c: CaseResult) =>
  Object.entries(c.inputs)
    .map(([k, v]) => `${k}=${v}`)
    .join(" ");

/** Level pins with no wire attached in the player's circuit. */
export function unwiredPins(level: Level, circuit: Circuit) {
  const io = (label: string, dir: "input" | "output") => circuit.parts.find((p) => p.label === label && LIBRARY[p.kind]?.boundary === dir);
  const outs = level.outputs.filter((o) => {
    const p = io(o.label, "output");
    return !p || !circuit.wires.some((w) => w.to.part === p.id || w.from.part === p.id);
  });
  const ins = level.inputs.filter((i) => {
    const p = io(i.label, "input");
    return !p || !circuit.wires.some((w) => w.from.part === p.id || w.to.part === p.id);
  });
  return { inputs: ins.map((i) => i.label), outputs: outs.map((o) => o.label) };
}

/** Can this circuit remember anything? It needs a memory part, a chip (which may hold one), or a wire loop. */
export function canRemember(circuit: Circuit): boolean {
  if (circuit.parts.some((p) => p.kind === "chip" || LIBRARY[p.kind]?.category === "memory")) return true;
  const next = new Map<string, string[]>();
  for (const w of circuit.wires) next.set(w.from.part, [...(next.get(w.from.part) ?? []), w.to.part]);
  const state = new Map<string, 1 | 2>();
  const loops = (id: string): boolean => {
    if (state.get(id) === 1) return true;
    if (state.get(id) === 2) return false;
    state.set(id, 1);
    const found = (next.get(id) ?? []).some(loops);
    state.set(id, 2);
    return found;
  };
  return circuit.parts.some((p) => loops(p.id));
}

/** Patterns about one output across all checked rows. */
function diagnoseOutput(level: Level, cases: CaseResult[], out: string): Diagnosis | null {
  const rows = cases.filter((c) => out in c.expected);
  const bad = rows.filter((c) => c.got[out] !== c.expected[out]);
  if (!bad.length) return null;
  const bits = level.outputs.find((o) => o.label === out)?.bits ?? 1;
  const got = rows.map((c) => c.got[out]);
  const want = rows.map((c) => c.expected[out]);

  if (got.some((g) => g === "X")) return d("floating", { name: out }, cases.indexOf(rows[got.findIndex((g) => g === "X")]!));

  if (new Set(got).size === 1 && new Set(want).size > 1) return d("stuck", { name: out, v: String(got[0]) });

  if (bits === 1 && rows.every((c) => c.got[out] === 1 - c.expected[out]!)) return d(level.fn ? "inverted" : "invertedLoop", { name: out });

  // Bus answers that are almost right
  if (bits > 1) {
    const m = (1 << bits) - 1;
    const rev = (v: number) => Array.from({ length: bits }, (_, i) => ((v >> i) & 1) << (bits - 1 - i)).reduce((x, y) => x | y, 0);
    const num = (c: CaseResult) => c.got[out] as number;
    if (bad.every((c) => num(c) === ((c.expected[out]! - 1) & m))) return d("lowByOne", { out }, cases.indexOf(bad[0]!));
    if (bad.every((c) => num(c) === ((c.expected[out]! + 1) & m))) return d("highByOne", { out }, cases.indexOf(bad[0]!));
    if (bad.every((c) => num(c) === rev(c.expected[out]!))) return d("bitsReversed", { out }, cases.indexOf(bad[0]!));
  }

  const sequential = !level.fn;
  if (sequential) {
    // A tick behind or ahead: what it shows now was due one tick earlier (or later).
    // A tick is checked once or twice (clock low and high), so look one or two checks away.
    // (Rows at the very start or end have nothing to compare with, so they don't count either way.)
    const shifted = (k: number) => {
      const seen = bad.map((c) => rows[rows.indexOf(c) + k]).map((r, i) => (r ? bad[i]!.got[out] === r.expected[out] : null));
      return seen.filter((x) => x === true).length >= 2 && !seen.includes(false);
    };
    if (shifted(-1) || shifted(-2)) return d("lateTick", { out }, cases.indexOf(bad[0]!));
    if (shifted(1) || shifted(2)) return d("earlyTick", { out }, cases.indexOf(bad[0]!));
    // Q just mirrors one of the inputs: no memory at all
    for (const io of level.inputs) {
      if (rows.every((c) => c.got[out] === c.inputs[io.label]) && rows.some((c) => c.expected[out] !== c.inputs[io.label])) {
        return d("follows", { out, in: io.label }, cases.indexOf(bad[0]!));
      }
    }
    // Right whenever something is being set, wrong only on rows that should hold the last value
    const holds = rows.map((c, i) => i > 0 && c.expected[out] === rows[i - 1]!.expected[out]);
    if (bad.every((c) => holds[rows.indexOf(c)])) return d("forgets", { out }, cases.indexOf(bad[0]!));
    // Wrong only where it should sit still, and it moves more often than it should: it reacts to every flicker
    const moves = (v: (c: CaseResult) => number | "X" | undefined) => rows.filter((c, i) => i > 0 && v(c) !== v(rows[i - 1]!)).length;
    const still = (c: CaseResult) => {
      const i = rows.indexOf(c);
      return i === 0 ? c.expected[out] === 0 : holds[i];
    };
    if (bad.every(still) && moves((c) => c.got[out]) > moves((c) => c.expected[out])) return d("jumpy", { out }, cases.indexOf(bad[0]!));
  } else {
    const ins = level.inputs.map((i) => i.label);
    const key = (c: CaseResult, skip: string) => ins.filter((l) => l !== skip).map((l) => c.inputs[l]).join(",");
    // Two inputs plugged into each other's places
    const byInputs = new Map(rows.map((c) => [ins.map((l) => c.inputs[l]).join(","), c]));
    for (let i = 0; i < ins.length; i++)
      for (let j = i + 1; j < ins.length; j++) {
        const [a, b2] = [ins[i]!, ins[j]!];
        if ((level.inputs[i]!.bits ?? 1) !== (level.inputs[j]!.bits ?? 1)) continue;
        const swapped = (c: CaseResult) => byInputs.get(ins.map((l) => (l === a ? c.inputs[b2] : l === b2 ? c.inputs[a] : c.inputs[l])).join(","));
        if (rows.every((c) => swapped(c) && c.got[out] === swapped(c)!.expected[out])) return d("inputsSwapped", { a, b: b2 }, cases.indexOf(bad[0]!));
      }
    // An input the output never reacts to, although the answer depends on it
    for (const name of ins) {
      const groups = new Map<string, CaseResult[]>();
      for (const c of rows) groups.set(key(c, name), [...(groups.get(key(c, name)) ?? []), c]);
      const full = [...groups.values()].every((g) => g.length > 1);
      if (!full) continue;
      const deaf = [...groups.values()].every((g) => new Set(g.map((c) => c.got[out])).size === 1);
      const matters = [...groups.values()].some((g) => new Set(g.map((c) => c.expected[out])).size > 1);
      if (deaf && matters) return d("ignores", { out, in: name }, cases.indexOf(bad[0]!));
    }
    // Comparing numbers: wrong exactly when the two have different top bits (signed vs unsigned)
    const buses = level.inputs.filter((i) => (i.bits ?? 1) > 1);
    if (buses.length === 2 && buses[0]!.bits === buses[1]!.bits && bad.length > 1) {
      const top = (c: CaseResult, l: string) => (c.inputs[l]! >> (buses[0]!.bits! - 1)) & 1;
      const [a, b2] = [buses[0]!.label, buses[1]!.label];
      if (bad.every((c) => top(c, a) !== top(c, b2))) return d("signMix", { out, a, b: b2 }, cases.indexOf(bad[0]!));
    }
    // Wrong only where every input is 1
    const ones = (c: CaseResult) => level.inputs.every((io) => c.inputs[io.label] === (1 << (io.bits ?? 1)) - 1);
    if (bad.length === 1 && ones(bad[0]!)) {
      const xorish = level.inputs.length === 2 && bits === 1 && bad[0]!.expected[out] === 0 && bad[0]!.got[out] === 1;
      return d(xorish ? "orXor" : "allOnes", { out, a: ins[0]!, b: ins[1] ?? "" }, cases.indexOf(bad[0]!));
    }
  }
  if (bad.length === 1) return d("oneRow", { out, row: rowText(bad[0]!) }, cases.indexOf(bad[0]!));
  return null;
}

export function diagnose(level: Level, result: Pick<RunResult, "cases" | "pass" | "oscillating" | "settleFailure">, circuit?: Circuit): Diagnosis | null {
  if (result.pass) return null;
  if (result.oscillating) return d(result.settleFailure === "budget" ? "budget" : "oscillating");
  const firstBad = result.cases.findIndex((c) => !c.pass);

  if (circuit) {
    const loose = unwiredPins(level, circuit);
    if (loose.outputs.length) return d("unwiredOut", { name: loose.outputs[0]! });
    if (loose.inputs.length) return d("unwiredIn", { name: loose.inputs[0]! });
  }
  if (firstBad < 0) return null;

  const outs = level.outputs.map((o) => o.label);
  const wrong = outs.filter((o) => result.cases.some((c) => o in c.expected && c.got[o] !== c.expected[o]));

  // Floating anywhere is the first thing to fix
  for (const o of wrong) if (result.cases.some((c) => c.got[o] === "X")) return diagnoseOutput(level, result.cases, o);

  // Memory levels need a loop (or a part that remembers) before anything else can work
  if (!level.fn && circuit && !canRemember(circuit)) return d("noLoop", {}, firstBad);

  // Two outputs wired the wrong way round
  if (wrong.length === 2 && outs.length >= 2) {
    const [a, b] = wrong as [string, string];
    const rows = result.cases.filter((c) => a in c.expected && b in c.expected);
    if (rows.length && rows.every((c) => c.got[a] === c.expected[b] && c.got[b] === c.expected[a])) return d("swapped", { a, b }, firstBad);
  }

  if (wrong.length === 1) {
    const one = diagnoseOutput(level, result.cases, wrong[0]!);
    if (one) return one;
    if (outs.length > 1) return d("oneOutput", { ok: outs.filter((o) => o !== wrong[0]).join(", "), bad: wrong[0]! }, firstBad);
  } else {
    for (const o of wrong) {
      const one = diagnoseOutput(level, result.cases, o);
      if (one && one.key !== "oneRow") return one;
    }
  }
  return d("generic", { n: result.cases.filter((c) => !c.pass).length }, firstBad);
}
