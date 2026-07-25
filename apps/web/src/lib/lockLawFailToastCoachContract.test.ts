import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { capsuleLockedReason, CURRICULUM_STAGES } from "./curriculumStages";

describe("lock strings Law prefix + fail toast coach/vector chips", () => {
  it("curriculum lock copy leads with Law/Lei; fail UI exposes coach and failing vector chips", () => {
    for (const k of ["lock.finishGate1", "lock.clearStageFirst", "lock.curriculumStage"] as const) {
      expect(t(k, "en"), k).toMatch(/^Law:/);
      expect(t(k, "pt-BR"), k).toMatch(/^Lei:/);
      expect(t(k, "en"), k).toMatch(/Living Device/);
      expect(t(k, "pt-BR"), k).toMatch(/Dispositivo Vivo/);
    }
    expect(t("lock.clearStageFirst", "en")).toMatch(/\{n\}|\{title\}/);
    expect(t("status.failingVectorRow", "en")).toMatch(/^Law:/);
    expect(t("coach.failVectorTip", "en")).toMatch(/^Law:/);
    expect(t("coach.failVectorTip", "en")).toMatch(/Living Device|Why|vector/i);

    const late =
      CURRICULUM_STAGES.find((s) => s.index >= 3)?.labPath?.[0] ||
      CURRICULUM_STAGES[CURRICULUM_STAGES.length - 1]?.requiredIds?.[0];
    const why = capsuleLockedReason(late!, [], false, "en");
    expect(why).toBeTruthy();
    expect(why!).toMatch(/^Law:|Finish Gate-1|Gate-1/i);

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/data-fail-coach/);
    expect(app).toMatch(/data-fail-vectors/);
    expect(app).toMatch(/failOutputs/);
    expect(app).toMatch(/status\.failingVectorRow/);
    expect(app).toMatch(/coachFirstFail|missionCheckMessageCopy/);

    const panel = readFileSync(join(__dirname, "../editor/MissionPanel.tsx"), "utf8");
    expect(panel).toMatch(/data-fail-coach/);
  });
});
