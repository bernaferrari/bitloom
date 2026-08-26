import { describe, expect, it } from "vitest";
import { hasPrimaryAssembleCoach, needsBuildRescue } from "./firstHour";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("single primary CTA per cert mission", () => {
  it("every cert capsule has a primary assemble coach", () => {
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      expect(hasPrimaryAssembleCoach(id), id).toBe(true);
    }
  });

  it("studio hides build-rescue when primary coach owns mission", () => {
    expect(
      needsBuildRescue({
        mission: { id: "sf.and", requirePrediction: true } as never,
        components: [{ typeId: "C-INPUT" }, { typeId: "C-INPUT" }, { typeId: "C-OUTPUT" }],
        predictionLocked: false,
        wireCount: 0,
      }),
    ).toBe(true);
  });
});
