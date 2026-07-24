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


const stage1Done = [
  ...CERTIFICATION_CAPSULE_IDS,
  "sf.alu-or",
  "sf.or-cover",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.pri-enc",
  "sf.dec24",
  "sf.rom-lut",
  "sf.cmp-gt",
  "sf.fp-order",
  "sf.shift2",
];

describe("Stage-2 sequential stranger path", () => {
  it("lab path counter4 → gray2 → … → uart-shift → alu-bit", () => {
    const s2 = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;
    expect(s2.labPath).toEqual([
      "sf.counter2",
      "sf.counter4",
      "sf.gray2",
      "sf.ring3",
      "sf.edge-rise",
      "sf.traffic",
      "sf.mutex-light",
      "sf.seq-10",
      "sf.sr-nor",
      "sf.jk-ff",
      "sf.setup-live",
      "sf.setup-hold",
      "sf.two-ff",
      "sf.meta-sync",
      "sf.uart-shift",
    ]);
    expect(s2.bossId).toBe("sf.uart-shift");
    expect(missionById("sf.counter4")?.scaffold).toBe("living");
    expect(missionById("sf.gray2")?.scaffold).toBe("living");
    expect(missionById("sf.setup-live")?.scaffold).toBe("living");
    const sh = missionById("sf.setup-hold")!;
    expect(sh.scaffold).toBe("blueprint");
    expect(scoreBlueprintAnswer(modelBlueprintAnswer(sh.blueprint!), sh.blueprint!).ok).toBe(
      true,
    );
    expect(missionById("sf.uart-shift")?.seed).toBe("uart-shift");
    expect(nextLabPathStep(stage1Done, "sf.counter4")).toBe("sf.gray2");
    expect(
      nextLabPathStep(
        [...stage1Done, "sf.counter2", "sf.counter4", "sf.gray2", "sf.ring3", "sf.edge-rise", "sf.traffic", "sf.mutex-light", "sf.seq-10", "sf.sr-nor", "sf.jk-ff", "sf.setup-live", "sf.setup-hold", "sf.two-ff", "sf.meta-sync", "sf.uart-shift"],
        "sf.uart-shift",
      ),
    ).toBe("sf.alu-bit");
    expect(CURRICULUM_STAGES.find((s) => s.id === "width")?.labPath[0]).toBe("sf.alu-bit");
    expect(appAll).toMatch(/sf\.counter4/);
    expect(appAll).toMatch(/sf\.uart-shift/);
  });
});
