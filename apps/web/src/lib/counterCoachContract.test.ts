import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildCounterSnap,
  counterWidthForMission,
  isCounterCoachMission,
  toBits,
} from "./counterCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("binary up-counter coach", () => {
  it("wraps mod 4 / mod 16", () => {
    expect(toBits(3, 2)).toBe("11");
    expect(buildCounterSnap({ width: 2, q: 3 }).next).toBe(0);
    expect(buildCounterSnap({ width: 4, q: 15 }).nextBits).toBe("0000");
    expect(buildCounterSnap({ width: 4, q: 6 }).nextBits).toBe("0111");
  });

  it("mission + policy split from gray", () => {
    expect(isCounterCoachMission("sf.counter4")).toBe(true);
    expect(isCounterCoachMission("sf.gray2")).toBe(false);
    expect(counterWidthForMission("sf.counter4")).toBe(4);
    expect(preferredLabCoachTab("sf.counter2")).toBe("cnt");
    expect(preferredLabCoachTab("sf.counter4")).toBe("cnt");
    expect(preferredLabCoachTab("sf.gray2")).toBe("gray");
    expect(labCoachDockAllowed("sf.counter4", 0)).toBe(true);
  });

  it("dock mounts counter face", () => {
    expect(dock).toMatch(/data-counter-coach/);
    expect(dock).toMatch(/data-counter-clock/);
    expect(dock).toMatch(/data-counter-next/);
    expect(dock).toMatch(/labCoachTab\(\) === "cnt"/);
  });
});
