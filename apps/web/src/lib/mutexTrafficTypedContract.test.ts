import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTrafficPhaseSnap } from "./mutexCoach";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("mutex traffic typed coach", () => {
  it("Q00 is G phase one-hot", () => {
    const s = buildTrafficPhaseSnap(0, 0);
    expect(s.phaseLabel).toMatch(/G/);
    expect(s.safe).toBe(1);
    expect(s.decodeLine).toMatch(/G=/);
  });

  it("dock uses trafficSnap without as-any", () => {
    expect(dock).toMatch(/trafficSnap/);
    expect(dock).toMatch(/TrafficPhaseSnap/);
    expect(dock).toMatch(/data-traffic-phase/);
    expect(dock).toMatch(/data-traffic-decode/);
    const start = dock.indexOf("data-mutex-coach");
    const end = dock.indexOf("data-ripple-coach");
    const block = dock.slice(start, end > start ? end : start + 5000);
    expect(block).not.toMatch(/as any/);
  });
});
