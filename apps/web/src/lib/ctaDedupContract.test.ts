
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { hasPrimaryAssembleCoach, needsBuildRescue } from "./firstHour";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("single primary CTA per cert mission", () => {
  it("every cert capsule has a primary assemble coach", () => {
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      expect(hasPrimaryAssembleCoach(id), id).toBe(true);
    }
  });

  it("studio hides build-rescue when primary coach owns mission", () => {
    expect(appSrc).toMatch(/hasPrimaryAssembleCoach\(activeMission\(\)\?\.id\)/);
    expect(appSrc).toMatch(/!hasPrimaryAssembleCoach/);
    expect(appSrc).toMatch(/data-toast-lock-pred/);
    expect(appSrc).toMatch(/data-guided-tour/);
    expect(appSrc).toMatch(/hasPrimaryAssembleCoach\(activeMission\(\)\?\.id\)/);
    expect(appSrc).toMatch(/hasPrimaryAssembleCoach\(activeMission\(\)\?\.id\)/);
    // helper still true for unfinished boards (wire-bridge tests rely on this)
    expect(
      needsBuildRescue({
        mission: { id: "sf.and", requirePrediction: true } as never,
        components: [
          { typeId: "C-INPUT" },
          { typeId: "C-INPUT" },
          { typeId: "C-OUTPUT" },
        ],
        predictionLocked: false,
        wireCount: 0,
      }),
    ).toBe(true);
  });
});
