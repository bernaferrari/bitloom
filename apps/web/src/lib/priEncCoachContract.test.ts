import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildPriSnap,
  encodePriority,
  isPriEncCoachMission,
} from "./priEncCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("priority encoder coach", () => {
  it("A beats B", () => {
    expect(encodePriority({ a: 1, b: 1 })).toEqual({ y1: 1, y0: 0, v: 1 });
    expect(encodePriority({ a: 0, b: 1 })).toEqual({ y1: 0, y0: 1, v: 1 });
    expect(encodePriority({ a: 0, b: 0 }).v).toBe(0);
  });

  it("snap table", () => {
    const s = buildPriSnap({ a: 1, b: 0 });
    expect(s.code).toBe("10");
    expect(s.table).toHaveLength(4);
    expect(isPriEncCoachMission("sf.pri-enc")).toBe(true);
  });

  it("studio mounts pri coach", () => {
    expect(app).toMatch(/data-pri-coach/);
    expect(app).toMatch(/labCoachTab\(\) === "pri"/);
    expect(app).toMatch(/data-pri-both/);
    expect(app).toMatch(/buildPriSnap/);
  });
});
