import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildRippleSnap,
  isRippleCoachMission,
  rippleAdd4,
} from "./rippleCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("4-bit ripple coach", () => {
  it("adds nibbles with carry chain", () => {
    const r = rippleAdd4(0xf, 0x1);
    expect(r.sum).toBe(0);
    expect(r.cout).toBe(1);
    expect(r.carries).toEqual([0, 1, 1, 1, 1]);
    expect(buildRippleSnap(0xa, 0x5).sum).toBe(0xf);
  });

  it("mission + policy", () => {
    expect(isRippleCoachMission("sf.add-w4")).toBe(true);
    expect(preferredLabCoachTab("sf.add-w4")).toBe("rip");
    expect(labCoachDockAllowed("sf.add-w4", 0)).toBe(true);
    // CLA mission still prefers cla
    expect(preferredLabCoachTab("sf.cla-idea")).toBe("cla");
  });

  it("dock mounts ripple face", () => {
    expect(dock).toMatch(/data-ripple-coach/);
    expect(dock).toMatch(/data-ripple-carries/);
    expect(dock).toMatch(/data-ripple-demo/);
    expect(dock).toMatch(/labCoachTab\(\) === "rip"/);
  });
});
