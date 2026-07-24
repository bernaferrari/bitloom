
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { missionById, modelBlueprintAnswer, scoreBlueprintAnswer } from "./missions";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appAll = app + "\n" + appCoach;


describe("Stage-1 Boolean craft stranger path", () => {
  it("lab path alu-or → kmap → pla → shift2 with deck pause/controller cues", () => {
    const s1 = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    expect(s1.labPath).toEqual(["sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop", "sf.pri-enc", "sf.dec24", "sf.rom-lut", "sf.cmp-gt", "sf.fp-order", "sf.shift2"]);
    expect(s1.bossId).toBe("sf.shift2");
    const kmap = missionById("sf.kmap2")!;
    expect(kmap.scaffold).toBe("blueprint");
    const ans = modelBlueprintAnswer(kmap.blueprint!);
    expect(scoreBlueprintAnswer(ans, kmap.blueprint!).ok).toBe(true);
    expect(missionById("sf.pla-sop")).toBeTruthy();
    expect(missionById("sf.shift2")).toBeTruthy();
    // finishing stage-1 boss opens sequential stage first lab
    expect(
      nextLabPathStep(
        [...CERTIFICATION_CAPSULE_IDS, "sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop", "sf.pri-enc", "sf.dec24", "sf.rom-lut", "sf.cmp-gt", "sf.fp-order", "sf.shift2"],
        "sf.shift2",
      ),
    ).toBe("sf.counter2");
    expect(appAll).toMatch(/data-gamepad-hint/);
    expect(appAll).toMatch(/data-studio-pause/);
    expect(appAll).toMatch(/data-gamepad-hint-dismiss/);
  });
});
