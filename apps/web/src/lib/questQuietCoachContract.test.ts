
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;
const mp = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("quest rail quiet on primary coach beats", () => {
  it("hides first-hour checklist under primary assemble coach", () => {
    expect(app).toMatch(/data-onboard-checklist/);
    expect(app).toMatch(/!hasPrimaryAssembleCoach\(activeMission\(\)\?\.id\)/);
  });

  it("collapses full pred coach to lite note when center CTA owns beat", () => {
    expect(mp).toMatch(/hasPrimaryAssembleCoach/);
    expect(mp).toMatch(/showPredCoachLite/);
    expect(mp).toMatch(/data-pred-coach-lite/);
    expect(mp).toMatch(/!primaryCoachOwns\(\)/);
    expect(mp).toMatch(/readiness\(\) && !primaryCoachOwns\(\)/);
    expect(mp).toMatch(/frontier\(\) && !primaryCoachOwns\(\)/);
  });
});
