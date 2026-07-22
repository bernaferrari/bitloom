import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDelaySnap,
  isDelayCoachMission,
  phaseAt,
  stepDelayTime,
  yAt,
} from "./delayCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("gate delay coach", () => {
  it("hold then X then settle", () => {
    expect(phaseAt(0, 1, 3)).toBe("hold");
    expect(phaseAt(1, 1, 3)).toBe("contaminate");
    expect(phaseAt(3, 1, 3)).toBe("settled");
    expect(yAt({ t: 0, aNew: 1, yOld: 1, tcd: 1, tpd: 3 })).toBe(1);
    expect(yAt({ t: 1, aNew: 1, yOld: 1, tcd: 1, tpd: 3 })).toBe("X");
    expect(yAt({ t: 3, aNew: 1, yOld: 1, tcd: 1, tpd: 3 })).toBe(0);
  });

  it("snap blurb and step wrap", () => {
    const s = buildDelaySnap({ a: 0, t: 2 });
    expect(s.phase).toBe("contaminate");
    expect(stepDelayTime(3, 3)).toBe(-1);
    expect(isDelayCoachMission("sf.timing-delay")).toBe(true);
  });

  it("studio mounts delay coach", () => {
    expect(app).toMatch(/data-delay-coach/);
    expect(app).toMatch(/labCoachTab\(\) === "delay"/);
    expect(app).toMatch(/data-delay-flip/);
    expect(app).toMatch(/buildDelaySnap/);
  });
});
