import { describe, expect, it } from "vitest";
import {
  missionById,
  modelBlueprintAnswer,
  scoreBlueprintAnswer,
  blueprintModelPasses,
} from "./missions";
import { needsBuildRescue } from "./firstHour";

describe("sf.kmap2 stage coach", () => {
  it("model notes pass scoring", () => {
    const m = missionById("sf.kmap2")!;
    expect(m.scaffold).toBe("blueprint");
    expect(blueprintModelPasses(m.blueprint!)).toBe(true);
    const ans = modelBlueprintAnswer(m.blueprint!);
    expect(scoreBlueprintAnswer(ans, m.blueprint!).ok).toBe(true);
  });

  it("UI one-click fill+submit", () => {
    expect(
      needsBuildRescue({
        mission: missionById("sf.kmap2")!,
        components: [],
        predictionLocked: true,
        blueprintComplete: false,
      }),
    ).toBe(true);
  });
});
