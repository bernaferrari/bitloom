import { describe, expect, it } from "vitest";
import { heldOutQuiz1 } from "./quiz1Bank";
import { quizPromptCopy, quizPromptCoverageIds } from "./quizCopy";

describe("held-out MIT domain depth", () => {
  it("covers abstraction/FSM/CMOS held-outs with pt-BR", () => {
    const items = heldOutQuiz1();
    const byDom = new Map<string, number>();
    for (const it of items) byDom.set(it.domainId, (byDom.get(it.domainId) ?? 0) + 1);
    expect(byDom.get("digital_abstraction") ?? 0).toBeGreaterThanOrEqual(6);
    expect(byDom.get("fsm") ?? 0).toBeGreaterThanOrEqual(6);
    expect(byDom.get("cmos") ?? 0).toBeGreaterThanOrEqual(6);
    expect(byDom.get("sequential_timing") ?? 0).toBeGreaterThanOrEqual(6);
    expect(byDom.get("combinational_hdl") ?? 0).toBeGreaterThanOrEqual(6);
    expect(byDom.get("boolean_algebra") ?? 0).toBeGreaterThanOrEqual(6);
    const cov = new Set(quizPromptCoverageIds());
    for (const id of [
      "hold.q1.01",
      "hold.q1.02",
      "hold.q1.03",
      "hold.q1.04",
      "hold.q1.05",
      "hold.q1.06",
      "hold.q1.07",
      "hold.q1.08",
      "hold.q1.abs01",
      "hold.q1.abs02",
      "hold.q1.fsm01",
      "hold.q1.fsm02",
      "hold.q1.cmos01",
      "hold.q1.seq01",
      "hold.q1.seq02",
      "hold.q1.comb01",
      "hold.q1.comb02",
      "hold.q1.bool01",
      "hold.q1.comb03",
      "hold.q1.fsm03",
      "hold.q1.seq03",
      "hold.q1.abs03",
      "hold.q1.bool02",
      "hold.q1.cmos02",
      "hold.q1.cmos03",
      "hold.q1.bool03",
      "hold.q1.abs04",
      "hold.q1.seq04",
      "hold.q1.fsm04",
      "hold.q1.comb04",
    ]) {
      expect(
        items.some((x) => x.id === id),
        id,
      ).toBe(true);
      expect(cov.has(id), id).toBe(true);
      const it = items.find((x) => x.id === id)!;
      expect(quizPromptCopy(it, "pt-BR")).not.toBe(it.prompt);
      expect(it.prompt.length).toBeGreaterThan(80);
      expect(it.minPhrases).toBeGreaterThanOrEqual(3);
    }
  });
});
