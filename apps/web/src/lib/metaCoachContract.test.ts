import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildMetaSnap,
  forceMetaSample,
  initialMetaState,
  isMetaCoachMission,
  stepMetaClock,
  toggleAsync,
} from "./metaCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("metastability two-flop coach", () => {
  it("force M and resolve path", () => {
    let s = initialMetaState();
    s = forceMetaSample(s);
    expect(s.ff1).toBe("M");
    expect(s.phase).toBe("sample_meta");
    // deterministic resolve away from meta with rng always 0.9
    s = stepMetaClock(s, () => 0.9);
    expect(s.ff1 === "0" || s.ff1 === "1").toBe(true);
  });

  it("async toggle arms risk", () => {
    let s = initialMetaState();
    s = toggleAsync(s);
    expect(s.asyncIn).toBe(true);
    expect(s.risk).toBe(true);
    const snap = buildMetaSnap(s);
    expect(snap.whyTwo).toMatch(/Two FF/i);
  });

  it("mission gate", () => {
    expect(isMetaCoachMission("sf.meta-sync")).toBe(true);
    expect(isMetaCoachMission("sf.and")).toBe(false);
  });

  it("studio mounts sync coach", () => {
    expect(app).toMatch(/data-meta-coach/);
    expect(app).toMatch(/labCoachTab\(\) === "meta"/);
    expect(app).toMatch(/data-meta-force/);
    expect(app).toMatch(/data-meta-ff1/);
  });
});
