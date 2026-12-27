import { describe, expect, it } from "vitest";
import { completedPath } from "./exampleComputer";
import { runComparison, storedResult } from "./experiment";
import { studentRVSource } from "./rvBridge";
import { buildWide, correctChain } from "./wide";
import { evidence, reviewEvidence } from "./evidence";
describe("processor lab", () => {
  const p = completedPath();
  const adder = buildWide(p, correctChain);
  const solution = studentRVSource.replace("x2, x0, 4", "x2, x0, 6");
  it("distinguishes a valid run from the requested loop change", () => {
    const first = runComparison(adder, studentRVSource);
    expect(first.passed).toBe(true);
    expect(first.goal).toBe(false);
    expect(first.reports.map(storedResult)).toEqual([40, 40]);
    expect(first.reports.map((r) => r.dataMisses)).toEqual([8, 0]);
    const solved = runComparison(adder, solution + "\n# my answer");
    expect(solved.reports.map(storedResult)).toEqual([60, 60]);
    expect(solved.goal).toBe(true);
    expect(runComparison(adder, "addi x6, x0, 60\nsw x6, 32(x0)\nhalt").goal).toBe(false);
    expect(runComparison(adder, "oops").passed).toBe(false);
  });
  it("rebuilds the netlist, preserves the source and ignores forged reports", () => {
    const work = evidence(p);
    const lab = {
      chain: [...correctChain],
      source: solution,
      prediction: "16" as const,
      explanation: "Same cache index.",
    };
    work.project = { ...p, computerPath: { ...p.computerPath, processor: lab } };
    const review = () =>
      reviewEvidence(JSON.stringify({ ...work, advisory: { adder32: { pass: true } } }));
    expect(review().project.computerPath.processor).toEqual(lab);
    expect(review().advisory?.adder32.pass).toBe(true);
    lab.chain[4] = "cin";
    expect(review().advisory?.adder32.pass).toBe(false);
    lab.chain[4] = "s4" as (typeof lab.chain)[number];
    expect(review).toThrow();
    expect(reviewEvidence(JSON.stringify(evidence(p))).advisory).toBeUndefined();
  });
});
