import { describe, expect, it } from "vitest";
import {
  examHomeHref,
  examPassAttr,
  examPassClassList,
  examPathAttr,
  examRowTitle,
  examScoreClassList,
  hasSpecialtyElectives,
  hasWeakDomains,
  isPathMode,
} from "./assessmentResultViewModel";

describe("assessment result view leftovers", () => {
  it("keeps pass/score classes, row titles, and weak-domain gates", () => {
    expect(
      examPassClassList(true)["border-emerald-500/40 bg-emerald-500/10 text-emerald-100"],
    ).toBe(true);
    expect(examPassAttr(false)).toBe("0");
    expect(examRowTitle("ALU", "q1")).toBe("ALU · q1");
    expect(examRowTitle("", "q1")).toBe("q1");
    expect(examScoreClassList(true)["text-emerald-400"]).toBe(true);
    expect(hasWeakDomains(["alu"])).toBe(true);
    expect(hasWeakDomains([])).toBe(false);
    expect(examPathAttr(true)).toBe("1");
    expect(examHomeHref()).toBe("/#support");
    expect(hasSpecialtyElectives(["alu"], 2)).toBe(true);
    expect(hasSpecialtyElectives(["alu"], 0)).toBe(false);
    expect(isPathMode("path")).toBe(true);
  });
});
