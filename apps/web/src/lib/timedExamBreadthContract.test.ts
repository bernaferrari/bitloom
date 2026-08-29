import { describe, expect, it } from "vitest";
import { timedGate1Exam, heldOutQuiz1 } from "./quiz1Bank";

describe("timed Gate-1 exam breadth", () => {
  it("samples hold.q1 items across domains instead of only list prefix", () => {
    const all = heldOutQuiz1().filter((h) => h.id.startsWith("hold.q1."));
    expect(all.length).toBeGreaterThanOrEqual(10);
    const form = timedGate1Exam(8, 2);
    expect(form.length).toBe(8);
    expect(form.every((h) => h.id.startsWith("hold.q1."))).toBe(true);
    const domains = new Set(form.map((h) => h.domainId));
    // MIT breadth: at least 4 distinct domains in an 8-item battery
    expect(domains.size).toBeGreaterThanOrEqual(5);
    // must be able to include later CMOS/FSM/abstraction ids, not only first 8 list slots
    const ids = new Set(form.map((h) => h.id));
    const late = [
      "hold.q1.abs01",
      "hold.q1.fsm01",
      "hold.q1.cmos01",
      "hold.q1.org01",
      "hold.q1.mem01",
      "hold.q1.uarch01",
      "hold.q1.ic01",
    ];
    // across a few seeds, late items should appear at least once
    let sawLate = late.some((id) => ids.has(id));
    for (let seed = 3; seed < 12 && !sawLate; seed++) {
      const f = timedGate1Exam(8, seed);
      sawLate = late.some((id) => f.some((x) => x.id === id));
    }
    // With domain round-robin they should appear in the default form often; require presence in union of seeds 1..8
    const union = new Set<string>();
    for (let seed = 1; seed <= 8; seed++) {
      for (const x of timedGate1Exam(8, seed)) union.add(x.id);
    }
    expect(
      late.every((id) => union.has(id)),
      [...union].join(","),
    ).toBe(true);
    expect(domains.has("cmos") || union.has("hold.q1.cmos01")).toBe(true);
  });
});
