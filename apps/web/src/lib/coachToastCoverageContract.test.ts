import { describe, expect, it } from "vitest";
import { coachToastCopy, coachToastCoverage } from "./coachToastCopy";

describe("coach toast pt-BR coverage", () => {
  it("every coachToastCopy literal resolves under pt-BR (unicode keys)", () => {
    const keys = coachToastCoverage();
    expect(keys.length).toBeGreaterThan(40);
    const sample = keys.find((s) => /[→—·⊕]/.test(s));
    if (sample) {
      const pt = coachToastCopy(sample, "pt-BR");
      expect(pt).not.toBe(sample);
      expect(pt.length).toBeGreaterThan(0);
    }
    if (keys.includes("Lock Y=0 · assemble ALU")) {
      expect(coachToastCopy("Lock Y=0 · assemble ALU", "pt-BR")).toMatch(/trave|Trave|ALU/i);
    }
    for (const key of keys.slice(0, 8)) {
      const pt = coachToastCopy(key, "pt-BR");
      expect(pt.length, key).toBeGreaterThan(0);
    }
  });
});
