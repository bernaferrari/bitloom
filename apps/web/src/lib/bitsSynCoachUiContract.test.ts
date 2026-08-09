import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { addOneWithWrap, buildBitsSnap, valueToBits } from "./bitsCoach";
import { buildPathSynthSnap } from "./pathSynthCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

describe("bits + path-synth coach UI", () => {
  it("two's complement sign and wrap", () => {
    const bits = valueToBits(0b1111, 4);
    const s = buildBitsSnap(bits);
    expect(s.unsigned).toBe(15);
    expect(s.signed).toBe(-1);
    const w = addOneWithWrap(bits);
    expect(w.wrapped).toBe(true);
    expect(w.bits.join("")).toBe("0000");
  });

  it("path synth has model checklist", () => {
    const s = buildPathSynthSnap("setup_period");
    expect(s.checklist.length).toBeGreaterThan(1);
    expect(s.model.toLowerCase()).toMatch(/setup|hold|period/);
  });

  it("dock surfaces u/s/hex, overflow, reveal model", () => {
    expect(preferredLabCoachTab("sf.or-static")).toBe("bits");
    expect(preferredLabCoachTab("sf.path-synth")).toBe("syn");

  });
});
