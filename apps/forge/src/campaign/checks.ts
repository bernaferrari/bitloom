import { bindIO, checkOutputs, driveRow } from "../grading/signals";
import { chipBoundary } from "../model/library";
import type { Circuit, Project, Wire } from "../model/types";
import { wireEdit } from "../model/wireEdit";
import { Engine } from "../sim/engine";
import { address, assemble, changeCircuit, kits, loadProgram, ref, wire } from "./hardware";
import { stages, type Stage, type PathProject } from "./path";
import { buildWide, checkWide } from "./wide";

type Values = Record<string, number>;
export interface Vector {
  set: Values;
  expect: Values;
  instruction?: number;
  executed?: number;
}
export type Row = Vector & ReturnType<typeof checkOutputs>;
export interface Check {
  rows: Row[];
  right: number;
  first: number;
  pass: boolean;
  open: number;
  diagnostic?: string;
}
const binary = (n: number) => ({ A: n >> 1, B: n & 1 });
function add(a: number, b: number) {
  const sum = (a + b) & 15;
  return { Sum: sum, Carry: (a + b) >> 4, Overflow: ((~(a ^ b) & (a ^ sum)) >> 3) & 1 };
}
const operation = (value: number, word: number) =>
  word & 16 ? value ^ (word & 15) : (value + word) & 15;
export const instruction = (word: number) => (word & 16 ? "XOR " : "ADD ") + (word & 15);
export const firmware = (p: Project) =>
  String(p.circuits.computer?.parts.find((part) => part.id === "rom")?.props.data ?? "");
const diagnostic = "ADD 15\nADD 2\nXOR 3\nADD 13\nXOR 10\nADD 6\nADD 1\nXOR 15";

export function vectors(p: Project, id: Stage): Vector[] {
  if (id === "cpu" || id === "pipeline" || id === "computer") {
    const words =
      id === "computer"
        ? firmware(p)
            .split(" ")
            .map((word) => parseInt(word, 16))
        : assemble(diagnostic).words!;
    let value = 0;
    return Array.from({ length: id === "cpu" ? 8 : 9 }, (_, index) => {
      const word = words[index % words.length]!;
      const executed = id === "cpu" ? word : words[index - 1];
      if (executed !== undefined) value = operation(value, executed);
      const set: Values = id === "computer" ? {} : { Operand: word & 15, "XOR?": word >> 4 };
      return { set, instruction: word, executed, expect: { Value: value } };
    });
  }
  const count = { not: 2, and: 4, half: 4, full: 8, word: 256, alu: 512 }[id];
  return Array.from({ length: count }, (_, n): Vector => {
    switch (id) {
      case "not":
        return { set: { A: n }, expect: { Y: 1 - n } };
      case "and":
        return { set: binary(n), expect: { Y: Number(n === 3) } };
      case "half":
      case "full": {
        const { A, B } = binary(id === "full" ? n >> 1 : n);
        const Cin = id === "full" ? n & 1 : 0;
        const total = A + B + Cin;
        return {
          set: id === "full" ? { A, B, Cin } : { A, B },
          expect: { Sum: total & 1, Carry: total >> 1 },
        };
      }
      case "word":
      case "alu": {
        const A = (n >> 4) & 15,
          B = n & 15;
        if (id === "word") return { set: { A, B }, expect: add(A, B) };
        return {
          set: { A, B, "XOR?": n >> 8 },
          expect: { Result: operation(A, B + ((n >> 8) << 4)) },
        };
      }
    }
  });
}

function machine(p: Project, id: Stage) {
  const engine = new Engine();
  engine.compile(p, id);
  const c = p.circuits[id]!;
  const { inputs, outputs } = chipBoundary(c);
  const pins = bindIO(
    c,
    inputs.map((pin) => ({ label: pin.label, bits: pin.width })),
    outputs.map((pin) => ({ label: pin.label, bits: pin.width })),
  );
  function run(vector: Vector) {
    driveRow(engine, pins.bound, vector.set);
    if (id === "computer") {
      engine.tick();
      engine.tick();
    } else if (id === "cpu" || id === "pipeline") {
      engine.setInput("clk", 1);
      engine.setInput("clk", 0);
    }
    return checkOutputs(engine, pins.bound, vector.expect);
  }
  return { engine, run, pins };
}

export function inspect(p: Project, id: Stage, index: number) {
  const { engine, run } = machine(p, id);
  const cases = vectors(p, id);
  if (cases[0]?.instruction !== undefined) {
    for (let i = 0; i <= index; i++) run(cases[i]!);
  } else run(cases[index]!);
  return engine;
}

export function missing(circuit: Circuit, id: Stage) {
  const connected = new Set(circuit.wires.map((w) => address(w.to)));
  return kits[id].leads.filter((w) => !connected.has(address(w.to)));
}

function exercise(p: Project, id: Stage): Check {
  const { run, pins, engine } = machine(p, id);
  const rows: Row[] = [];
  let right = 0;
  let invalid = pins.problems[0];
  const open = missing(p.circuits[id]!, id).length;
  for (const vector of vectors(p, id)) {
    const result = run(vector);
    rows.push({ ...vector, ...result });
    if (result.pass) right++;
    if (engine.oscillating) {
      invalid = engine.settleFailure === "budget" ? "budget" : "Feedback";
      break;
    }
  }
  const first = rows.findIndex((row) => !row.pass);
  return { rows, right, first, open, pass: !invalid && !open && first < 0, diagnostic: invalid };
}

// Only the current netlist and its dependencies can affect a check. A change
// to a prediction, text draft, or unrelated later chip needs no simulation.
export function makeExaminer() {
  const cache = new Map<Stage, { parts: Circuit[]; check: Check }>();
  return (p: PathProject) => {
    const checks = new Map<Stage, Check>();
    const parts: Circuit[] = [];
    for (const id of stages) {
      const c = p.circuits[id];
      if (!c) break;
      parts.push(c);
      const cached = cache.get(id);
      if (cached && parts.every((part, i) => part === cached.parts[i])) {
        checks.set(id, cached.check);
        continue;
      }
      const check = exercise(p, id);
      // An all-zero student ROM must never mask a broken instruction path.
      if (id === "computer" && check.pass) {
        const probe = exercise(loadProgram(p, assemble(diagnostic).data!), id);
        if (!probe.pass) {
          check.pass = false;
          check.diagnostic = "ROM";
        }
      }
      cache.set(id, { parts: [...parts], check });
      checks.set(id, check);
    }
    return checks;
  };
}

export function goalMet(p: PathProject, id: Stage) {
  const journal = p.computerPath;
  if (id === "half") return !!journal.prediction && journal.observed && journal.identified;
  if (id === "alu")
    return journal.flag === "overflow" && (journal.explanation?.trim().length ?? 0) >= 8;
  if (id === "computer") return assemble(journal.program).data === firmware(p);
  return true;
}

// Only consecutive, packaged definitions can be taken to a blank design.
// A broken subchip disqualifies all of its dependants until it is repaired.
export function earnedChips(p: PathProject, checks: Map<Stage, Check>) {
  const chips: Record<string, Circuit> = {};
  for (const key of stages) {
    if (key === p.main || !checks.get(key)?.pass || !goalMet(p, key)) break;
    chips[key] = p.circuits[key]!;
  }
  return chips;
}

/** Recheck the optional wide adder only when a learner actually imports chips. */
export function reusableChips(p: PathProject, checks: Map<Stage, Check>) {
  const chips = earnedChips(p, checks);
  const lab = p.computerPath.processor;
  if (!lab || !chips.word || !checks.get("computer")?.pass) return chips;
  const adder = buildWide(p, lab.chain);
  if (checkWide(adder).pass) Object.assign(chips, adder.circuits);
  return chips;
}

export function advance(p: PathProject, id: Stage, checks: Map<Stage, Check>): PathProject {
  const i = stages.indexOf(id);
  if (!stages.slice(0, i + 1).every((key) => checks.get(key)?.pass && goalMet(p, key))) return p;
  const next = stages[i + 1];
  if (!next) return { ...p, computerPath: { ...p.computerPath, finished: true, current: id } };
  const journal = { ...p.computerPath, current: next };
  if (p.circuits[next]) return { ...p, computerPath: journal };
  return {
    ...p,
    main: next,
    circuits: { ...p.circuits, [next]: kits[next].circuit },
    computerPath: journal,
  };
}

export function patchLead(p: PathProject, id: Stage, a: string, b: string) {
  const c = p.circuits[id]!;
  const edit = wireEdit(p, c, { kind: "connect", a: ref(a), b: ref(b) }, () => wire(a, b).id);
  const { from, to, status } = edit.assessment;
  if (edit.circuit === c || !from || !to) return { project: p, status };
  const dest = address(to.ref);
  if (!kits[id].leads.some((w) => address(w.to) === dest)) return { project: p, status: "fixed" };
  // Feedback through memory is intentional. Combinational feedback is not
  // part of the kit and could make a 512-vector sweep run indefinitely.
  const visit = (key: string, seen: Set<string>): boolean => {
    if (seen.has(key)) return false;
    seen.add(key);
    const kind = c.parts.find((part) => part.id === key)?.kind;
    if (kind === "reg" || kind === "counter") return false;
    if (key === from.ref.part) return true;
    return edit.circuit.wires.some((w) => w.from.part === key && visit(w.to.part, seen));
  };
  if (visit(to.ref.part, new Set())) return { project: p, status: "loop" };
  const wires = edit.circuit.wires.map((w) =>
    address(w.to) === dest ? wire(address(w.from), dest) : w,
  );
  return { project: changeCircuit(p, { ...c, wires }), status };
}

export function nextHint(c: Circuit, id: Stage): Wire | undefined {
  const pending = missing(c, id);
  const leads = kits[id].leads;
  return (
    pending[0] ??
    leads.find(
      (w) =>
        !c.wires.some(
          (actual) =>
            address(actual.to) === address(w.to) && address(actual.from) === address(w.from),
        ),
    )
  );
}
