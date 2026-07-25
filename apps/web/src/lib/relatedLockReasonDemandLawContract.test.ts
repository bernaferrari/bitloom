import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { capsuleLockedReason, CURRICULUM_STAGES } from "./curriculumStages";

describe("related chip lock reason + clear-demand Law tips", () => {
  it("locked related chips surface reason; demand nudge leads with Law/Lei", () => {
    expect(t("living.clearDemandNudgeGoal", "en")).toMatch(/^Law:/);
    expect(t("living.clearDemandNudgeGoal", "pt-BR")).toMatch(/^Lei:/);
    expect(t("living.clearDemandNudgeGoal", "en")).toMatch(/Living Device|Make Chip/);
    expect(t("status.relatedLockedTip", "en")).toMatch(/^Law:/);
    expect(t("status.relatedLockedTip", "pt-BR")).toMatch(/^Lei:/);
    expect(t("status.relatedLockedTip", "en")).toMatch(/Living Device|locked|reason/i);

    // Empty progress locks a late stage capsule with a non-empty reason
    const late = CURRICULUM_STAGES.find((s) => s.index >= 2)?.labPath?.[0] || CURRICULUM_STAGES[2]?.requiredIds?.[0];
    expect(late).toBeTruthy();
    const why = capsuleLockedReason(late!, [], false, "en");
    expect(why && why.length).toBeGreaterThan(8);
    expect(why!).not.toMatch(/undefined/);

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/data-related-chip/);
    expect(app).toMatch(/data-related-locked/);
    expect(app).toMatch(/capsuleLockedReason/);
    expect(app).toMatch(/status\.relatedLockedTip/);
    expect(app).toMatch(/disabled=\{!open\}/);
    // title attribute carries reason when locked
    expect(app).toMatch(/title=\{open \? relTitle : why\}/);
  });
});
