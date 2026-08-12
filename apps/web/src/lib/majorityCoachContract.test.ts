import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildMajSnap,
  isMajorityCoachMission,
  majorityY,
  toggleMajInput,
} from "./majorityCoach";

const here = dirname(fileURLToPath(import.meta.url));

describe("majority PLA coach", () => {
  it("majority threshold", () => {
    expect(majorityY({ a: 1, b: 1, c: 0 })).toBe(1);
    expect(majorityY({ a: 1, b: 0, c: 0 })).toBe(0);
    expect(majorityY({ a: 1, b: 1, c: 1 })).toBe(1);
  });

  it("terms and snap", () => {
    const s = buildMajSnap({ a: 1, b: 0, c: 1 });
    expect(s.y).toBe(1);
    expect(s.terms.find((t) => t.id === "AC")?.on).toBe(true);
    expect(s.sop).toBe("AB + AC + BC");
    expect(s.rows).toHaveLength(8);
  });

  it("mission gate + toggle", () => {
    expect(isMajorityCoachMission("sf.pla-sop")).toBe(true);
    expect(toggleMajInput({ a: 0, b: 0, c: 0 }, "a").a).toBe(1);
  });

});
