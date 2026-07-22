import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildAddSnap, halfAdd, fullAdd, isAddCoachMission } from "./addCoach";
import { buildMuxSnap, isMuxCoachMission, muxY } from "./muxCoach";
import { preferredLabCoachTab, labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("mux + adder coaches", () => {
  it("mux steers A/B by S", () => {
    expect(muxY(0, 1, 0)).toBe(0);
    expect(muxY(0, 1, 1)).toBe(1);
    expect(buildMuxSnap(1, 0, 1).formula).toMatch(/B/);
    expect(isMuxCoachMission("sf.mux21")).toBe(true);
    expect(preferredLabCoachTab("sf.mux21")).toBe("mux");
    expect(labCoachDockAllowed("sf.mux21", 0)).toBe(false);
    expect(labCoachDockAllowed("sf.mux21", 5)).toBe(true);
  });

  it("half and full adder truth", () => {
    expect(halfAdd(1, 1)).toEqual({ sum: 0, cout: 1 });
    expect(fullAdd(1, 1, 1)).toEqual({ sum: 1, cout: 1 });
    expect(buildAddSnap({ mode: "half", a: 1, b: 0 }).sum).toBe(1);
    expect(isAddCoachMission("sf.half-add")).toBe(true);
    expect(preferredLabCoachTab("sf.full-add")).toBe("add");
    expect(labCoachDockAllowed("sf.half-add", 0)).toBe(true);
  });

  it("dock mounts mux/add faces", () => {
    expect(dock).toMatch(/data-mux-coach/);
    expect(dock).toMatch(/data-mux-s/);
    expect(dock).toMatch(/data-add-coach/);
    expect(dock).toMatch(/data-add-formula/);
    expect(dock).toMatch(/labCoachTab\(\) === "mux"/);
    expect(dock).toMatch(/labCoachTab\(\) === "add"/);
  });
});
