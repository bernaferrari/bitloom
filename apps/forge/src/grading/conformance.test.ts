import { expect, it } from "vitest";
import { grade as classroom, specFromBoard, type TestSpec } from "../classroom/gradeCore";
import { runLevel } from "../game/runner";
import type { Level } from "../game/levels";
import type { Project } from "../model/types";
import { Engine } from "../sim/engine";
import { challengeFrom, challengeLevel, checkChallenge } from "../state/share";
import { counter4, fullAdder, ringOscillator } from "./fixtures";
import { grade } from "./grade";
import { sampleOutput, SIMULATOR_VERSION } from "./signals";
import type { GradeTest } from "./types";

function reference(project: Project) {
  const result = specFromBoard(project);
  if (!result.ok) throw new Error(result.reason);
  return result.spec;
}

function headless(spec: Pick<TestSpec, "inputs" | "outputs">): GradeTest {
  return {
    name: "Conformance",
    points: 1,
    pins: [
      ...spec.inputs.map((pin) => ({ name: pin.label, dir: "in" as const, width: pin.bits })),
      ...spec.outputs.map((pin) => ({ name: pin.label, dir: "out" as const, width: pin.bits })),
    ],
  };
}

function compare(project: Project, spec: TestSpec) {
  // Deliberately reverse JSON property order. The declared order of the pins wins.
  const rows = spec.tests.map((test) => ({
    values: {
      ...test.set,
      ...Object.fromEntries(
        Object.entries(test.expect)
          .reverse()
          .map(([key, value]) => [key, value ?? "x"]),
      ),
    },
  }));
  const cli = grade(project, { tests: [{ ...headless(spec), rows }] });
  const browser = classroom(project, spec);
  expect(cli.simulatorVersion).toBe(SIMULATOR_VERSION);
  expect(browser.simulatorVersion).toBe(SIMULATOR_VERSION);
  const first = browser.tests.findIndex((row) => !row.pass);
  const result = cli.tests[0]!;
  expect(result.checks.passed).toBe(browser.score);
  expect(result.passed).toBe(first === -1);
  if (first === -1) expect(result.firstMismatch).toBeUndefined();
  else {
    const mismatch = browser.tests[first]!.mismatch!;
    expect(result.firstMismatch).toMatchObject({
      check: first + 1,
      label: mismatch.label,
      wrong: mismatch.wrong,
      unknown: mismatch.unknown,
    });
  }
  return browser;
}

function allModes(project: Project, solution: Project) {
  const spec = reference(solution);
  const challenge = challengeFrom(solution);
  if (!challenge.ok) throw new Error(challenge.reason);
  const browser = compare(project, spec);
  const puzzle = runLevel(challengeLevel(challenge.goal), project);
  expect(checkChallenge(challenge.goal, project)).toEqual(puzzle);
  expect(puzzle.cases).toHaveLength(browser.tests.length);
  for (const [index, row] of browser.tests.entries()) {
    const observation = puzzle.cases[index]!;
    expect(observation).toMatchObject({
      inputs: row.set,
      expected: row.expect,
      got: row.got,
      pass: row.pass,
    });
    expect(observation.mismatch).toEqual(row.mismatch);
  }
  return browser;
}

it("checks the same ordered inputs and the same first bad bit in all four modes", () => {
  const adder = fullAdder();
  expect(allModes(adder, adder).score).toBe(8);
  const wrong = allModes(fullAdder({ carryBug: true }), adder);
  expect(wrong.tests.find((test) => !test.pass)).toMatchObject({
    set: { A: 0, B: 1, Cin: 1 },
    mismatch: { label: "Cout", expected: 1, actual: 0, wrong: 1, unknown: 0 },
  });
  const floating = fullAdder();
  const main = floating.circuits[floating.main]!;
  main.wires = main.wires.filter((wire) => wire.to.part !== "x1" && wire.to.part !== "cout");
  expect(allModes(floating, adder).tests[0]?.mismatch).toMatchObject({
    label: "S",
    actual: "X",
    wrong: 1,
    unknown: 1,
  });
});

function identity(bits: number) {
  const project = fullAdder();
  const main = project.circuits[project.main]!;
  main.parts = main.parts
    .filter((p) => p.id === "a" || p.id === "s")
    .map((p) => ({
      ...p,
      kind: p.id === "a" ? "number" : "probe",
      props: { bits },
    }));
  main.wires = [{ id: "w", from: { part: "a", pin: "o" }, to: { part: "s", pin: "i" } }];
  return project;
}

it("unfolds a student chip and follows its disconnected output to the same first failure", () => {
  const outer = identity(1);
  const main = outer.circuits[outer.main]!;
  outer.circuits.inner = { ...identity(1).circuits[outer.main]!, id: "inner" };
  main.parts.push({ id: "chip", kind: "chip", props: { circuit: "inner" }, x: 9, y: 0, rot: 0 });
  main.wires = [
    { id: "w1", from: { part: "a", pin: "o" }, to: { part: "chip", pin: "a" } },
    { id: "w2", from: { part: "chip", pin: "s" }, to: { part: "s", pin: "i" } },
  ];
  expect(allModes(outer, identity(1)).score).toBe(2);
  outer.circuits.inner = { ...outer.circuits.inner, wires: [] };
  expect(allModes(outer, identity(1)).tests[0]?.mismatch).toMatchObject({ label: "S", unknown: 1 });
});

it.each([31, 32])("retains the unsigned high bit of a sampled %i-bit input", (bits) => {
  const bus = identity(bits),
    spec = reference(bus);
  expect(challengeFrom(bus)).toEqual({ ok: false, reason: "tooWide" });
  const level: Level = {
    ...challengeLevel({ inputs: [], outputs: [], rows: [[]] }),
    inputs: spec.inputs,
    outputs: spec.outputs,
    fn: ([a]) => [a!],
  };
  const puzzle = runLevel(level, bus);
  expect(puzzle.pass).toBe(true);
  const good = compare(bus, spec);
  expect(good.score).toBeLessThanOrEqual(64);
  expect(puzzle.cases.map((row) => row.got)).toEqual(good.tests.map((row) => row.got));
  const highest = 2 ** (bits - 1);
  spec.tests[1]!.expect.S = highest - 1;
  expect(compare(bus, spec).tests[1]?.mismatch).toMatchObject({
    label: "S",
    wrong: highest,
    unknown: 0,
  });
});

it("rejects a 64-bit classroom bus up front and checks both words in the CLI", () => {
  const bus = identity(64);
  expect(specFromBoard(bus)).toEqual({ ok: false, reason: "unsupportedWidth" });
  expect(challengeFrom(bus)).toEqual({ ok: false, reason: "tooWide" });
  const pins = headless({
    inputs: [{ label: "A", bits: 64 }],
    outputs: [{ label: "S", bits: 64 }],
  });
  const rows = ["0x8000000000000000", "0x0000000000000000"].map((S) => ({
    values: { A: "0x8000000000000000", S },
  }));
  const result = grade(bus, { tests: [{ ...pins, rows }] }).tests[0]!;
  expect(result.firstMismatch).toEqual({
    check: 2,
    label: "S",
    wrong: 0,
    unknown: 0,
    highWrong: 0x80000000,
    highUnknown: 0,
  });
  bus.circuits[bus.main] = { ...bus.circuits[bus.main]!, wires: [] };
  const engine = new Engine();
  engine.compile(bus, bus.main);
  expect(sampleOutput(engine, "s", 64)).toMatchObject({
    u: 0xffffffff,
    highU: 0xffffffff,
    released: true,
  });
});

it("refuses feedback before a truth table is distributed", () => {
  const project = ringOscillator();
  expect(specFromBoard(project)).toEqual({ ok: false, reason: "feedback" });
  expect(challengeFrom(project)).toEqual({ ok: false, reason: "feedback" });
  const level = challengeLevel({
    inputs: [{ label: "EN" }],
    outputs: [{ label: "Y" }],
    rows: [[1], [0]],
  });
  expect(runLevel(level, project).pass).toBe(false);
});

it("starts cleared, changes only on rising edges, holds omitted inputs and resets between runs", () => {
  const inputs = ["RST", "EN", "CLK"].map((label) => ({ label, bits: 1 })),
    outputs = [{ label: "Q", bits: 4 }];
  const values = [
    [0, 1, 0, 0],
    [0, 1, 1, 1],
    [0, 1, 0, 1],
    [0, 1, 1, 2],
    [0, 0, 0, 2],
    [0, 0, 1, 2],
  ];
  const steps = values.map(([RST, EN, CLK, Q], i) => ({
    set: { ...(i === 0 && { RST: RST! }), ...((i === 0 || i === 4) && { EN: EN! }), CLK: CLK! },
    expect: { Q: Q! },
  }));
  const template = challengeLevel({ inputs, outputs, rows: [] });
  const { fn: _discard, ...base } = template;
  const test = { ...headless({ inputs, outputs }), steps };
  for (const stepBy of [1, 2]) {
    const project = counter4({ clockPart: false, stepBy });
    expect(specFromBoard(project)).toEqual({ ok: false, reason: "clocked" });
    expect(challengeFrom(project)).toEqual({ ok: false, reason: "clocked" });
    const puzzle = runLevel({ ...base, steps }, project);
    expect(puzzle.cases.map((row) => row.got.Q)).toEqual([
      0,
      stepBy,
      stepBy,
      2 * stepBy,
      2 * stepBy,
      2 * stepBy,
    ]);
    for (const cli of grade(project, { tests: [test, test] }).tests) {
      expect(cli.passed).toBe(puzzle.pass);
      if (stepBy !== 1)
        expect(cli.firstMismatch).toMatchObject({ check: 2, label: "Q", wrong: 3, unknown: 0 });
    }
  }
});

it("reports inconclusive work separately from feedback in every checker", () => {
  const bus = identity(1);
  const referenceSpec = reference(bus);
  const challenge = challengeFrom(bus);
  if (!challenge.ok) throw new Error(challenge.reason);
  const project = identity(1),
    main = project.circuits[project.main]!;
  // Stagger four waves on a long feed-forward chain. The simulator reaches
  // its bounded work limit without a repeated state or a single feedback edge.
  const gate = (id: string, kind = "not") => {
    main.parts.push({
      id,
      kind,
      x: 0,
      y: main.parts.length * 5,
      rot: 0,
      props: kind === "xor" ? { inputs: 4 } : {},
    });
    return id;
  };
  const wire = (from: string, to: string, pin = "i0") =>
    main.wires.push({
      id: `w${main.wires.length}`,
      from: { part: from, pin: "o" },
      to: { part: to, pin },
    });
  main.wires = [];
  for (let i = 0; i < 2010; i++) wire(i ? "p" + (i - 1) : "a", gate("p" + i));
  const xor = gate("xor", "xor");
  [2000, 2003, 2006, 2009].forEach((index, i) => wire("p" + index, xor, "i" + i));
  for (let i = 0; i < 128; i++) wire(i ? "t" + (i - 1) : xor, gate("t" + i));
  wire("t127", "s", "i");
  expect(specFromBoard(project)).toEqual({ ok: false, reason: "budget" });
  expect(challengeFrom(project)).toEqual({ ok: false, reason: "budget" });
  expect(classroom(project, referenceSpec)).toMatchObject({ error: "budget" });
  expect(checkChallenge(challenge.goal, project)).toMatchObject({
    settleFailure: "budget",
    pass: false,
  });
  const cli = grade(project, {
    tests: [{ ...headless(referenceSpec), rows: [{ values: { A: 1, S: 1 } }] }],
  });
  expect(cli.problems[0]).toContain("inconclusive");
  expect(cli.tests[0]!.message).not.toContain("oscillation");
});
