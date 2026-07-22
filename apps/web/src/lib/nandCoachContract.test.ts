import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  bitNand,
  bitOrNot,
  buildNandSnap,
  isNandCoachMission,
} from "./nandCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("NAND / De Morgan coach", () => {
  it("matches De Morgan on all rows", () => {
    for (const a of [0, 1] as const) {
      for (const b of [0, 1] as const) {
        expect(bitNand(a, b)).toBe(bitOrNot(a, b));
        expect(buildNandSnap(a, b).match).toBe(true);
      }
    }
    expect(bitNand(1, 1)).toBe(0);
  });

  it("gate1-boss prefers nand not alu", () => {
    expect(isNandCoachMission("sf.gate1-boss")).toBe(true);
    expect(preferredLabCoachTab("sf.gate1-boss")).toBe("nand");
    expect(preferredLabCoachTab("sf.alu-or")).toBe("alu");
    expect(labCoachDockAllowed("sf.gate1-boss", 0)).toBe(true);
  });

  it("dock mounts nand face", () => {
    expect(dock).toMatch(/data-nand-coach/);
    expect(dock).toMatch(/data-nand-formula/);
    expect(dock).toMatch(/data-nand-both1/);
    expect(dock).toMatch(/labCoachTab\(\) === "nand"/);
  });
});
