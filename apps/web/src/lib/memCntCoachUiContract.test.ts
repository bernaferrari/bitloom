import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildMembitSnap, membitDNext } from "./membitCoach";
import { buildCounterSnap } from "./counterCoach";
import { notTipForMission } from "./notTip";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("membit + counter coach UI", () => {
  it("WE=0 holds Q as Dnext", () => {
    expect(membitDNext(0, 1, 0)).toBe(0);
    expect(membitDNext(1, 1, 0)).toBe(1);
    expect(buildMembitSnap({ we: 0, din: 1, q: 1 }).blurb.toLowerCase()).toMatch(/hold|recirculate/);
  });

  it("counter wraps", () => {
    const s = buildCounterSnap({ width: 2, q: 3 });
    expect(s.next).toBe(0);
    expect(s.nextBits).toBe("00");
  });

  it("dock + tips", () => {
    expect(preferredLabCoachTab("sf.mem-bit")).toBe("mem");
    expect(preferredLabCoachTab("sf.counter2")).toBe("cnt");
    expect(notTipForMission("sf.mem-bit")!.goal).toMatch(/WE|hold|load/i);
    expect(notTipForMission("sf.counter2")!.truth).toMatch(/bit|Gray|flip|mod/i);
    expect(dock).toMatch(/data-mem-formula/);
    expect(dock).toMatch(/data-mem-hold-demo/);
    expect(dock).toMatch(/data-mem-blurb/);
    expect(dock).toMatch(/data-counter-formula/);
    expect(dock).toMatch(/data-counter-wrap-demo/);
    expect(dock).toMatch(/data-counter-bits/);
    expect(dock).toMatch(/data-counter-blurb/);
  });
});
