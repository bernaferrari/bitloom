import { sampleOutput, compareSignal, SIMULATOR_VERSION } from "./signals";
import {mask} from "../model/library";
import type { Circuit, Project } from "../model/types";
import { circuitArea } from "../sim/area";
import { Engine } from "../sim/engine";
import { circuitTiming } from "../sim/timing";
import { bindPins, circuitPins, suggestLabel, type BoundPin, type CircuitPins } from "./pins";
import { SpecError, type GradeResult, type GradeSpec, type GradeTest, type Limits, type Metrics, type RawValue, type TestResult } from "./types";
import { ValueError, formatValue, parseValue, shortValue, type Pattern } from "./values";

/*
 * Grading runs Forge's real Engine, one fresh machine per test (power-on: memory clear, inputs 0).
 * It is deterministic: every input change settles fully before anything is read, a clock cycle is
 * always "clock to 1, settle, clock to 0, settle", and every Clock part flips in the same delta.
 * The engine bounds settling work and reports oscillation. Tests also have separate
 * clock-cycle and wall-clock budgets, each with its own message.
 */

export const DEFAULT_LIMITS: Limits = { maxTicks: 100_000, maxMs: 10_000, maxFailuresShown: 5 };

export interface GradeOptions {
  /** Clock for the wall-clock budget (tests inject a fake one). */
  now?: () => number;
}

const INCONCLUSIVE = "The simulator reached its settling work limit. This check is inconclusive. Ask the instructor to review this circuit.";
const OSCILLATION = "The circuit never settles: a loop of gates keeps flipping (oscillation). Break the loop with a register or flip-flop, or check for a wire that feeds a gate's output back into itself.";

/** The circuit the tests are for: by id, then by name (any case), else the project's main circuit. */
export function findCircuit(project: Project, name?: string): Circuit | { missing: string } {
  if (!name) return project.circuits[project.main] ?? { missing: "main" };
  const byId = project.circuits[name];
  if (byId) return byId;
  const all = Object.values(project.circuits);
  const byName = all.find((c) => c.name === name) ?? all.find((c) => c.name.toLowerCase() === name.toLowerCase());
  return byName ?? { missing: name };
}

export function measure(project: Project, circuit: Circuit): Metrics {
  const e = new Engine();
  e.compile(project, circuit.id);
  const timing = circuitTiming(circuit, project);
  return { gates: e.stats().gates, ps: Math.round(timing.periodPs), um2: Math.round(circuitArea(circuit, project) * 10) / 10 };
}

interface Clock {
  cycle(e: Engine): void;
}

function findClock(spec: GradeSpec, pins: CircuitPins, e: Engine): Clock | string {
  const byInput = (pin: { part: { id: string } }): Clock => ({
    cycle(engine) {
      engine.setInput(pin.part.id, 1);
      if (!engine.oscillating) engine.setInput(pin.part.id, 0);
    },
  });
  if (spec.clock) {
    const pin = pins.inputs.find((p) => p.label === spec.clock);
    if (pin) return byInput(pin);
    const guess = suggestLabel(spec.clock, pins.inputs.map((p) => p.label));
    return `Clock '${spec.clock}' not found.${guess ? ` Did you name it '${guess}'?` : ` Add a Clock or a Switch named '${spec.clock}'.`}`;
  }
  if (e.hasClock()) {
    return {
      cycle(engine) {
        engine.tick();
        if (!engine.oscillating) engine.tick();
      },
    };
  }
  const named = pins.inputs.find((p) => ["clk", "clock"].includes(p.label.toLowerCase()));
  if (named) return byInput(named);
  return "This test runs the clock, but your circuit has no Clock part and no input named 'CLK'. Add a Clock and wire it to your registers.";
}

class Stop extends Error {}

interface Check {
  label: string;
  expected: Record<string, string>;
  got: Record<string, string>;
  failure: string | null;
}

function pattern(value: RawValue, pin: BoundPin, test: GradeTest): Pattern {
  try {
    return parseValue(value, pin.width);
  } catch (error) {
    if (!(error instanceof ValueError)) throw error;
    // The spec didn't give a width, so the value is checked against the student's pin.
    const declared = test.pins.find((p) => p.name === pin.name)?.width;
    if (declared === undefined) throw new ValueError(`Pin '${pin.name}' is ${pin.width} bit${pin.width === 1 ? "" : "s"} wide, too narrow for the tested value (${error.message}).`);
    throw new SpecError(`test "${test.name}", pin ${pin.name}: ${error.message}`);
  }
}

function runTest(project: Project, circuit: Circuit, spec: GradeSpec, test: GradeTest, pins: CircuitPins, now: () => number): TestResult & { problems: string[] } {
  const limits: Limits = { ...DEFAULT_LIMITS, ...spec.limits, ...test.limits };
  const base = { name: test.name, maxPoints: test.points, ...(test.visibility ? { visibility: test.visibility } : {}) };
  const total = test.rows?.length ?? test.steps?.filter((s) => s.expect && Object.keys(s.expect).length).length ?? 0;
  const failed = (message: string, problems: string[] = []): TestResult & { problems: string[] } => ({
    ...base, passed: false, points: 0, expected: {}, got: {}, message, details: [message], checks: { passed: 0, total }, problems,
  });

  const { bound, problems } = bindPins(test.pins, pins);
  if (problems.length) return failed(problems.join(" "), problems);

  const e = new Engine();
  e.compile(project, circuit.id);
  if (e.settleFailure === "budget") return failed(INCONCLUSIVE, [INCONCLUSIVE]);
  if (e.oscillating) return failed(`${OSCILLATION} (It never settled at power-on.)`);

  const started = now();
  let ticks = 0;
  let clock: Clock | string | null = null;
  const checks: Check[] = [];
  let firstMismatch: TestResult["firstMismatch"];
  const current = new Map<string, string>();
  for (const pin of bound.values()) if (pin.dir === "in") current.set(pin.name, "0");

  const inputsLabel = () => [...bound.values()].filter((p) => p.dir === "in").map((p) => `${p.name}=${current.get(p.name) ?? "0"}`).join(" ");
  const budget = () => {
    if (now() - started > limits.maxMs) throw new Stop(`Stopped after ${limits.maxMs} ms: the test ran out of time. A very large circuit or a long clock run can cause this.`);
  };
  const set = (values: Record<string, RawValue>, where: string) => {
    const drives=new Map<string,number|bigint|null>();
    for (const [name, raw] of Object.entries(values)) {
      const pin = bound.get(name)!;
      if (pin.dir !== "in") continue;
      if(String(raw).toLowerCase()==="<float>"){current.set(name,"Z");drives.set(pin.part.id,null);continue;}
      let p: Pattern;
      try {
        p = pattern(raw, pin, test);
      } catch (error) {
        if (error instanceof ValueError) throw new Stop(error.message);
        throw error;
      }
      if (p.care !== mask(pin.width) || (pin.width>32 && p.highCare!==mask(pin.width-32))) throw new SpecError(`test "${test.name}"${where}: input ${name} can't be "don't care"`);
      const value=pin.width<=32 ? p.v : (BigInt(p.high!)<<32n)|BigInt(p.v);
      current.set(name,typeof value==="number"?shortValue(value,pin.width):value.toString());
      drives.set(pin.part.id,value);
    }
    e.driveInputs(drives);
    if (e.settleFailure === "budget") throw new Stop(INCONCLUSIVE);
    if (e.oscillating) throw new Stop(`After setting ${inputsLabel()}: ${OSCILLATION}`);
  };
  const tick = (n: number) => {
    if (n <= 0) return;
    clock ??= findClock(spec, pins, e);
    if (typeof clock === "string") throw new Stop(clock);
    for (let i = 0; i < n; i++) {
      if (++ticks > limits.maxTicks) throw new Stop(`Stopped after ${limits.maxTicks} clock cycles, the limit for this test.`);
      clock.cycle(e);
      if (e.settleFailure === "budget") throw new Stop(INCONCLUSIVE);
      if (e.oscillating) throw new Stop(`During clock cycle ${ticks}: ${OSCILLATION}`);
      if (i % 256 === 255) budget();
    }
  };
  const check = (values: Record<string, RawValue>, label: string) => {
    const expected: Record<string, string> = {};
    const got: Record<string, string> = {};
    const wrong: string[] = [];
    let floating = false;
    for (const [name, pin] of bound) {
      if (pin.dir !== "out" || !Object.hasOwn(values, name)) continue;
      const raw = values[name]!;
      const sample = sampleOutput(e, pin.part.id, pin.width);
      const { v, u, high, highU, released } = sample;
      if (String(raw).toLowerCase() === "<float>") {
        expected[name] = "Z";
        got[name] = released ? "Z" : formatValue(v, ~u, pin.width, high, ~highU);
        if (!released) {
          wrong.push(name);
          firstMismatch ??= { check: checks.length + 1, label: name, wrong: (mask(pin.width) & ~sample.z) >>> 0, unknown: u, highWrong: pin.width > 32 ? mask(pin.width - 32) : 0, highUnknown: highU };
        }
        continue;
      }
      let want: Pattern;
      try {
        want = pattern(raw, pin, test);
      } catch (error) {
        if (error instanceof ValueError) throw new Stop(error.message);
        throw error;
      }
      expected[name] = formatValue(want.v, want.care, pin.width,want.high,want.highCare);
      got[name] = formatValue(v, ~u, pin.width,high,~highU);
      const comparison = compareSignal(sample, want);
      if (!comparison.pass) {
        firstMismatch ??= { check: checks.length + 1, label: name, wrong: comparison.wrong, unknown: u, highWrong: comparison.highWrong, highUnknown: highU };
        wrong.push(name);
        if ((u & want.care) || (highU & (want.highCare??0))) floating = true;
      }
    }
    let failure: string | null = null;
    if (wrong.length) {
      failure = wrong.length === 1
        ? `${label}: expected ${wrong[0]}=${expected[wrong[0]!]}, got ${got[wrong[0]!]}`
        : `${label}: expected ${wrong.map((n) => `${n}=${expected[n]}`).join(" ")}, got ${wrong.map((n) => `${n}=${got[n]}`).join(" ")}`;
      if (floating) failure += " (X means nothing drives that output: check its wire and every gate input before it)";
    }
    checks.push({ label, expected, got, failure });
  };

  let stopped: string | null = null;
  try {
    if (test.rows) {
      let previousSet:number|undefined;
      for (const row of test.rows) {
        budget();
        if(row.sequence!==undefined && (!row.sequence||row.setId!==previousSet)){
          e.reset();
          e.driveInputs(new Map([...bound.values()].filter(p=>p.dir==="in").map(p=>[p.part.id,0])));
        }
        previousSet=row.sequence?row.setId:undefined;
        set(row.values, row.line ? ` line ${row.line}` : "");
        const at = row.line ? ` (line ${row.line})` : "";
        check(row.values, `Row ${inputsLabel() || "(no inputs)"}${at}`);
      }
    } else {
      let cycle = 0;
      test.steps!.forEach((step, i) => {
        budget();
        if (step.set) set(step.set, ` step ${i + 1}`);
        tick(step.tick ?? 0);
        cycle += step.tick ?? 0;
        if (step.expect && Object.keys(step.expect).length) {
          const inputs = inputsLabel();
          check(step.expect, `Step ${i + 1}${step.note ? ` (${step.note})` : ""}, after ${cycle} clock cycle${cycle === 1 ? "" : "s"}${inputs ? ` with ${inputs}` : ""}`);
        }
      });
    }
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    if (error.message === INCONCLUSIVE) return failed(INCONCLUSIVE, [INCONCLUSIVE]);
    stopped = error.message;
  }

  const passedChecks = checks.filter((c) => !c.failure).length;
  const failures = checks.filter((c) => c.failure);
  const passed = !stopped && failures.length === 0 && checks.length === total;
  const details = failures.slice(0, limits.maxFailuresShown).map((c) => c.failure!);
  if (failures.length > limits.maxFailuresShown) details.push(`…and ${failures.length - limits.maxFailuresShown} more failing ${test.rows ? "rows" : "steps"}.`);
  if (stopped) details.push(stopped);
  const shown = failures[0] ?? checks.at(-1);
  const points = passed ? test.points : test.partial && total ? Math.round(((test.points * passedChecks) / total) * 100) / 100 : 0;
  const summary = passed
    ? `Passed ${total} ${test.rows ? "row" : "check"}${total === 1 ? "" : "s"}.`
    : failures[0]?.failure ?? stopped ?? "Failed.";
  return {
    ...base,
    passed,
    points,
    ...(firstMismatch && { firstMismatch }),
    expected: shown?.expected ?? {},
    got: shown?.got ?? {},
    message: summary,
    details: passed ? [] : details,
    checks: { passed: passedChecks, total },
    problems: [],
  };
}

function bonusTests(spec: GradeSpec, metrics: Metrics, allPass: boolean): TestResult[] {
  const bonus = spec.bonus;
  if (!bonus) return [];
  const gate = bonus.requireAllPass !== false;
  const entries: [string, { limit: number; points: number }, number, string][] = [];
  if (bonus.maxGates) entries.push([`Bonus: at most ${bonus.maxGates.limit} gates`, bonus.maxGates, metrics.gates, `${metrics.gates} gate${metrics.gates === 1 ? "" : "s"}`]);
  if (bonus.maxPs) entries.push([`Bonus: at most ${bonus.maxPs.limit} ps`, bonus.maxPs, metrics.ps, `${metrics.ps} ps`]);
  return entries.map(([name, b, value, text]) => {
    const met = value <= b.limit;
    const passed = met && (allPass || !gate);
    const message = passed
      ? `${text}, within ${b.limit}.`
      : !met
        ? `${text}; the bonus needs ${b.limit} or fewer.`
        : `${text} is within ${b.limit}, but the bonus counts only when every test passes.`;
    return { name, passed, points: passed ? b.points : 0, maxPoints: b.points, expected: { limit: String(b.limit) }, got: { value: String(value) }, message, details: passed ? [] : [message], bonus: true, checks: { passed: passed ? 1 : 0, total: 1 } };
  });
}

/** Grade a project against a spec. Throws SpecError only for a broken spec, never for a student's mistake. */
export function grade(project: Project, spec: GradeSpec, opts: GradeOptions = {}): GradeResult {
  const now = opts.now ?? (() => Date.now());
  const found = findCircuit(project, spec.circuit);
  const maxScore = spec.tests.reduce((n, t) => n + t.points, 0);
  const title = { simulatorVersion: SIMULATOR_VERSION, ...(spec.title && { title: spec.title }) };
  if ("missing" in found) {
    const names = Object.values(project.circuits).map((c) => `'${c.name}'`).join(", ");
    const problem = `Circuit '${found.missing}' not found. Your circuits: ${names || "none"}. Rename the circuit the tests are for to '${found.missing}'.`;
    return {
      ...title,
      score: 0,
      maxScore,
      metrics: { gates: 0, ps: 0, um2: 0 },
      problems: [problem],
      tests: spec.tests.map((t) => ({ name: t.name, passed: false, points: 0, maxPoints: t.points, expected: {}, got: {}, message: problem, details: [problem], checks: { passed: 0, total: t.rows?.length ?? t.steps?.length ?? 0 }, ...(t.visibility ? { visibility: t.visibility } : {}) })),
    };
  }
  const pins = circuitPins(found);
  const metrics = measure(project, found);
  const problems = new Set<string>();
  const tests: TestResult[] = spec.tests.map((test) => {
    const { problems: own, ...result } = runTest(project, found, spec, test, pins, now);
    for (const p of own) problems.add(p);
    return result;
  });
  const allPass = tests.every((t) => t.passed);
  tests.push(...bonusTests(spec, metrics, allPass));
  const score = Math.round(tests.reduce((n, t) => n + t.points, 0) * 100) / 100;
  return { ...title, score, maxScore, tests, metrics, problems: [...problems] };
}
