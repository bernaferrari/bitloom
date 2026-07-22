import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCmosSnap } from "./cmosCoach";
import { buildFpSnap } from "./fpCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("CMOS + FP coach UI", () => {
  it("mid Vin is invalid / fighty teaching zone", () => {
    const mid = buildCmosSnap(0.5);
    expect(mid.regionIn).toBe("invalid");
    expect(mid.yLogic === "X" || mid.path === "fight" || mid.path === "off").toBe(true);
    expect(mid.blurb.length).toBeGreaterThan(10);
  });

  it("NaN compare is unordered", () => {
    const s = buildFpSnap("nan");
    expect(s.c.ieeeOrder).toBe("unordered");
    expect(s.pitfall.toLowerCase()).toMatch(/nan|unordered|float|int/);
  });

  it("dock surfaces FETs, fields, pitfall", () => {
    expect(preferredLabCoachTab("sf.cmos-inv")).toBe("cmos");
    expect(preferredLabCoachTab("sf.fp-order")).toBe("fp");
    expect(dock).toMatch(/data-cmos-fets/);
    expect(dock).toMatch(/data-cmos-path/);
    expect(dock).toMatch(/data-cmos-blurb/);
    expect(dock).toMatch(/data-cmos-vin-steps/);
    expect(dock).toMatch(/data-fp-fields/);
    expect(dock).toMatch(/data-fp-pitfall/);
    expect(dock).toMatch(/data-fp-ieee/);
    expect(dock).toMatch(/data-fp-int/);
  });
});
