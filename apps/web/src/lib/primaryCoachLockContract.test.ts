
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;
const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appAll = app + "\n" + appCoach;


describe("primary coach locks first-row outputs", () => {
  it("universal first-row lock before assemble branches", () => {
    expect(appAll).toMatch(/requirePrediction &&/);
    expect(appAll).toMatch(/missionNow\.rows\?\.\[0\]/);
    expect(appAll).toMatch(/Object\.keys\(draft\)\.length === missionNow\.outputs\.length/);
    expect(appAll).toMatch(/setPredDraft\(draft\)/);
  });

  it("cert capsules with requirePrediction have named outputs", () => {
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      const m = missionById(id);
      if (!m?.requirePrediction) continue;
      expect(m.outputs.length, id).toBeGreaterThan(0);
      expect(m.rows?.[0]?.out, id).toBeTruthy();
    }
  });

  it("half/full adder labels name both bits", () => {
    expect(appAll).toMatch(/Build half-adder · lock Sum=0 Carry=0/);
    expect(appAll).toMatch(/Build full-adder · lock Sum=0 Cout=0/);
  });
});
