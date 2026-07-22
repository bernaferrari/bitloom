import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { addModeForMission, bitEq, bitGt, buildAddSnap } from "./addCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("compare EQ/GT coach", () => {
  it("EQ is XNOR; GT is A and not B", () => {
    expect(bitEq(1, 1)).toBe(1);
    expect(bitEq(1, 0)).toBe(0);
    expect(bitGt(1, 0)).toBe(1);
    expect(bitGt(0, 1)).toBe(0);
    expect(addModeForMission("sf.cmp-eq")).toBe("eq");
    expect(addModeForMission("sf.cmp-gt")).toBe("gt");
    expect(buildAddSnap({ mode: "eq", a: 0, b: 0 }).y).toBe(1);
    expect(buildAddSnap({ mode: "eq", a: 1, b: 0 }).formula).toMatch(/XNOR/);
    expect(buildAddSnap({ mode: "eq", a: 1, b: 1 }).blurb.toLowerCase()).toMatch(/xnor|igual|match/);
  });

  it("policy + dock", () => {
    expect(preferredLabCoachTab("sf.cmp-eq")).toBe("add");
    expect(dock).toMatch(/data-add-mode/);
    expect(dock).toMatch(/data-add-y/);
    expect(dock).toMatch(/data-add-match/);
  });
});
