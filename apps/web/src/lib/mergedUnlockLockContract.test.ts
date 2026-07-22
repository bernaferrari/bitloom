import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("merged unlock lock + prereq i18n", () => {
  it("uses campaignForUnlocks/mergedCompletedIds and localizes prereq soft-gap", () => {
    expect(app).toMatch(/function campaignForUnlocks/);
    expect(app).toMatch(/function mergedCompletedIds/);
    expect(app).toMatch(/campaignForUnlocks\(\)/);
    expect(app.match(/campaignForUnlocks\(\)/g)?.length ?? 0).toBeGreaterThanOrEqual(5);
    expect(app).toMatch(/missingSkillPrereqs\([^\n]+localeId\(\)\)/);
    expect(app).not.toMatch(
      /const camp = loadCampaign\(\);\n\s*const unlocked = unlockedCapsuleIds\(camp\);\n\s*if \(!unlocked\.has\(id\)/,
    );
    expect(app).toMatch(/t\("mission\.prereqSoftGap"/);
    expect(app).toMatch(/t\("mission\.prereqSoftGapHint"/);
    expect(app).not.toMatch(/Prereq soft-gap:/);
    expect(app).not.toMatch(/still playable; expect a bumpier fight/);
    expect(t("mission.prereqSoftGap", "pt-BR")).toMatch(/Pré-req|pre-req|flex/i);
    expect(t("mission.prereqSoftGapHint", "pt-BR")).toMatch(/jogável|jogavel|luta/i);
    expect(app).toMatch(/relatedMissionLinks\([^\n]+localeId\(\)\)/);
    expect(app).not.toMatch(/const camp = loadCampaign\(\);\n\s*const unlocked = unlockedCapsuleIds\(camp\)/);

  });
});
