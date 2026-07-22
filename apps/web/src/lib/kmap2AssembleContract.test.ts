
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
import { needsBuildRescue } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


describe("sf.kmap2 stage coach", () => {
  it("model notes pass scoring", () => {
    const m = missionById("sf.kmap2")!;
    expect(m.scaffold).toBe("blueprint");
    expect(blueprintModelPasses(m.blueprint!)).toBe(true);
    const ans = modelBlueprintAnswer(m.blueprint!);
    expect(scoreBlueprintAnswer(ans, m.blueprint!).ok).toBe(true);
  });

  it("UI one-click fill+submit", () => {
    expect(appSrcAll).toMatch(/Fill K-map notes · submit/);
    expect(appSrcAll).toMatch(/sf\.kmap2/);
    expect(appSrcAll).toMatch(/modelBlueprintAnswer/);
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
