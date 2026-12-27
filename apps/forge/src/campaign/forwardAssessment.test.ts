import { describe, expect, it } from "vitest";
import { diagnosticBody, forwardExample, forwardStarter } from "../../scripts/forwardExample";
import { evidence, reviewEvidence } from "./evidence";
import { completedPath } from "./exampleComputer";
import { assessForwarding, forwardProgram, runForwardLab } from "./forwardAssessment";
import { initialForwarding, readForwarding, wrapForwardProgram } from "./forwarding";
import { buildWide } from "./wide";

const project = forwardExample();
const processor = project.computerPath.processor!;
const reference = processor.forwarding!;
const wide = buildWide(project, processor.chain);
const run = (source: string) => runForwardLab(wide, { ...reference, source });

describe("forwarding rubric", () => {
  it("scores partial work by criterion, with all four x0 rows required for one point", () => {
    const starter = initialForwarding();
    expect(runForwardLab(wide, starter)).toMatchObject({
      grade: { score: 0 },
      problem: "incomplete",
      trials: [],
    });
    const criteria = [
      "register",
      "writeback",
      "memory",
      "priority",
      "zero",
      "zero",
      "zero",
      "zero",
    ];
    for (const [row, missing] of criteria.entries()) {
      const lab = structuredClone(reference);
      lab.choices[row] = "";
      const result = runForwardLab(wide, lab);
      expect(result.problem).toBe("incomplete");
      expect(result.pipeline).toBeUndefined();
      expect(result.trials).toEqual([]);
      expect(result.grade.score).toBe(4);
      expect(result.grade.results.filter((item) => !item.passed).map((item) => item.id)).toEqual([
        missing,
        "pipeline",
        "stale",
        "dropped",
      ]);
    }
  });

  it("requires a correct table even when the integration program and control both pass", () => {
    const lab = structuredClone(reference);
    lab.choices[5] = "wb";
    const report = runForwardLab(wide, lab);
    expect(report).toMatchObject({
      problem: "repair",
      grade: { score: 5 },
      pipeline: { passed: true },
      trials: [{ id: "control", run: { passed: true } }],
    });
    expect(report.grade.results.find((r) => r.id === "zero")?.passed).toBe(false);
  });

  it("keeps a failing student trace and never uses it as a baseline for fault credit", () => {
    const lab = structuredClone(reference);
    lab.choices[3] = "wb";
    const report = runForwardLab(wide, lab);
    expect(report).toMatchObject({
      problem: "repair",
      grade: { score: 4 },
      pipeline: { passed: false },
      trials: [{ id: "control", stored: 8, run: { passed: false } }],
    });
    expect(report.trials[0]!.run.trace.some((frame) => frame.a.index === 3)).toBe(true);
  });

  it("ties both points to changed live operands and different final stores", () => {
    const before = structuredClone(reference);
    const report = runForwardLab(wide, reference);
    expect(reference).toEqual(before);
    expect(report.grade.score).toBe(8);
    expect(report.pipeline?.stores.at(-1)).toMatchObject({ address: 64, value: 17 });
    expect(report.trials.map((trial) => [trial.id, trial.stored])).toEqual([
      ["control", 14],
      ["stale", 8],
      ["dropped", 15],
    ]);
    const [control, ...faults] = report.trials;
    for (const fault of faults) {
      const { frame, lane, expected, actual } = fault.witness!;
      const base = control!.run.trace[frame]!;
      const changed = fault.run.trace[frame]!;
      expect(lane).toBe("a");
      expect(changed).toMatchObject({ cycle: base.cycle, pc: base.pc, blocked: false });
      expect(base[lane]).toMatchObject({ index: fault.id === "stale" ? 3 : 1, value: expected });
      expect(changed[lane]).toMatchObject({ index: base[lane].index, value: actual });
      expect(expected).not.toBe(actual);
    }
  });

  it("accepts a different diagnostic on lane B with zero as the correct final result", () => {
    const report = run(`addi a1, zero, -2
addi a1, zero, 4
xor a2, zero, a1
slli a3, t6, 2
nop
sub a0, a2, a3`);
    expect(report.grade.score).toBe(8);
    expect(report.trials).toMatchObject([
      { id: "control", stored: 0 },
      { id: "stale", stored: 0xfffffffa, witness: { lane: "b" } },
      { id: "dropped", stored: 0xfffffffc, witness: { lane: "b" } },
    ]);
  });

  it.each([
    ["stale", "addi x5, x0, 3\naddi x5, x0, 9\nadd x10, x5, x0"],
    ["dropped", "addi x5, x31, 3\nnop\nadd x10, x5, x0"],
  ])("can award just the %s fault point", (id, source) => {
    const { grade } = run(source);
    expect(grade.score).toBe(7);
    expect(
      grade.results
        .slice(6)
        .filter((r) => r.passed)
        .map((r) => r.id),
    ).toEqual([id]);
  });

  it("distinguishes changed selectors, changed operands and observable wrong results", () => {
    const equal = run("addi a1, zero, 5\naddi a1, zero, 5\nadd a0, zero, a1");
    expect(equal.grade.score).toBe(6);
    const stale = equal.trials[1]!;
    expect(stale.run.trace.some((f) => f.b.index === 3 && f.b.chosen === "wb")).toBe(true);
    expect(stale.witness).toBeUndefined();
    const masked = run(diagnosticBody + "\naddi x10, x0, 21");
    expect(masked.grade.score).toBe(6);
    expect(masked.trials.map((trial) => trial.stored)).toEqual([21, 21, 21]);
    for (const trial of masked.trials.slice(1)) {
      expect(trial.run.passed).toBe(false);
      expect(trial.witness).toBeDefined();
    }
  });
});

describe("student diagnostic program", () => {
  it("assembles and re-emits up to eight instructions without altering the driver", () => {
    const source = "loop: addi a0, t6, -1 # sw a0, 64(zero)\n" + "nop\n".repeat(7);
    const canonical = ["addi x10, x31, -1", ...Array(7).fill("addi x0, x0, 0")].join("\n");
    expect(forwardProgram(source)).toBe(wrapForwardProgram(canonical));
    expect(() => forwardProgram(source + "nop")).toThrow("length");
    expect(() => forwardProgram("add t0, a0, t6 # writes x10")).toThrow("output");
    expect(() => forwardProgram("# no program")).toThrow("length");
  });

  it("rejects writes to the counter and attempts to replace the driver or its final store", () => {
    for (const instruction of [
      "addi x31, x0, 99",
      "add t6, a0, zero",
      "sw a0, 64(zero)",
      "lw a0, 64(zero)",
      "beq zero, zero, loop",
      "j loop",
      "jalr ra, 0(t6)",
      "ret",
      "ebreak",
      "halt",
      "fence",
    ]) {
      expect(() => forwardProgram("loop: addi a0, zero, 1\n" + instruction)).toThrow("operation");
    }
  });

  it("reports a syntax error on the student's line and keeps independently earned credit", () => {
    expect(run("nop\naddi x10, x32, 2")).toMatchObject({
      grade: { score: 6 },
      pipeline: { passed: true },
      problem: expect.stringContaining("Line 2"),
      trials: [],
    });
  });
});

describe("forwarding evidence", () => {
  it("distinguishes a missing lab from a completed table with a broken ADD32", () => {
    const missing = reviewEvidence(JSON.stringify(evidence(completedPath())));
    const empty = assessForwarding(missing);
    expect(empty.score).toBe(0);
    expect(empty.results).toHaveLength(8);
    expect(empty.results.every((r) => !r.passed && r.detail.includes("No forwarding"))).toBe(true);

    const work = forwardExample();
    work.computerPath.processor!.chain[2] = "cin";
    const forged = { ...evidence(work), advisory: { adder32: { pass: true } } };
    const review = reviewEvidence(JSON.stringify(forged));
    expect(review.advisory?.adder32.pass).toBe(false);
    const grade = assessForwarding(review);
    expect(grade.score).toBe(5);
    expect(grade.results.slice(5).every((r) => !r.passed && r.detail.includes("ADD32"))).toBe(true);
  });

  it("recomputes the diagnostic from the saved source and discards a forged full-credit report", () => {
    const work = forwardStarter();
    const lab = work.computerPath.processor!.forwarding!;
    lab.choices = [...reference.choices];
    lab.explanation = "My explanation";
    lab.prediction = "My prediction";
    const saved = structuredClone(lab);
    const report = { score: 8, grade: { score: 8 }, trials: [{ id: "stale", stored: 8 }] };
    Object.assign(lab, { report, ...report });
    const review = reviewEvidence(JSON.stringify({ ...evidence(work), report }));
    expect(review.project.computerPath.processor?.forwarding).toEqual(saved);
    expect(assessForwarding(review).score).toBe(6);
  });

  it("preserves bounded drafts and rejects invalid choices and malformed or oversized fields", () => {
    const draft = {
      ...initialForwarding(),
      source: "a".repeat(1500),
      prediction: "b".repeat(500),
      explanation: "c".repeat(2000),
    };
    const saved = readForwarding(draft);
    expect(saved).toEqual(draft);
    expect(saved.choices).not.toBe(draft.choices);
    for (const invalid of [
      { choices: "raw" },
      { choices: Array(7).fill("") },
      { choices: Array(8) },
      { choices: Array(9).fill("raw") },
      { choices: [...draft.choices.slice(1), "MEM"] },
      { choices: [...draft.choices.slice(1), null] },
      { source: 1 },
      { prediction: false },
      { explanation: [] },
      { source: draft.source + "!" },
      { prediction: draft.prediction + "!" },
      { explanation: draft.explanation + "!" },
    ])
      expect(() => readForwarding({ ...draft, ...invalid })).toThrow("forwarding");
  });
});
