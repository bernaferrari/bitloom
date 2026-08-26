import { describe, expect, it } from "vitest";
import {
  missionById,
  modelBlueprintAnswer,
  scoreBlueprintAnswer,
  blueprintModelPasses,
} from "./missions";

describe("static blueprint teaching notes", () => {
  it("model answer passes or-static and voltage", () => {
    for (const id of ["sf.or-static", "sf.voltage", "sf.fsm-door"] as const) {
      const m = missionById(id)!;
      expect(m.blueprint).toBeTruthy();
      const ans = modelBlueprintAnswer(m.blueprint!);
      const scored = scoreBlueprintAnswer(ans, m.blueprint!);
      expect(scored.ok).toBe(true);
      expect(blueprintModelPasses(m.blueprint!)).toBe(true);
      expect(ans.length).toBeGreaterThan(20);
    }
  });
});
