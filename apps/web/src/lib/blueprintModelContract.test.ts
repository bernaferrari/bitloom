
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  missionById,
  modelBlueprintAnswer,
  scoreBlueprintAnswer,
  blueprintModelPasses,
} from "./missions";

const here = dirname(fileURLToPath(import.meta.url));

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
