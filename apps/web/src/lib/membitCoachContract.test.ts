import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildMembitSnap,
  isMembitCoachMission,
  membitDNext,
} from "./membitCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("write-enable mem bit coach", () => {
  it("load vs hold", () => {
    expect(membitDNext(1, 1, 0)).toBe(1);
    expect(membitDNext(0, 1, 0)).toBe(0);
    expect(buildMembitSnap({ we: 1, din: 0, q: 1 }).dNext).toBe(0);
    expect(buildMembitSnap({ we: 0, din: 0, q: 1 }).formula).toMatch(/WE/);
  });

  it("mission + policy", () => {
    expect(isMembitCoachMission("sf.mem-bit")).toBe(true);
    expect(preferredLabCoachTab("sf.mem-bit")).toBe("mem");
    expect(labCoachDockAllowed("sf.mem-bit", 0)).toBe(true);
  });

  it("dock mounts mem face", () => {
    expect(dock).toMatch(/data-mem-coach/);
    expect(dock).toMatch(/data-mem-clock/);
    expect(dock).toMatch(/data-mem-formula/);
    expect(dock).toMatch(/labCoachTab\(\) === "mem"/);
  });
});
