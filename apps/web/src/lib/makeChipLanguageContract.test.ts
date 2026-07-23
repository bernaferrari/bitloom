import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { floorBayStatusLine, chainStatusLine } from "./foundryFloor";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("Make Chip factory language", () => {
  it("hierarchy/selection chrome and clear demand nudge use chip vocabulary", () => {
    expect(t("status.selectPartsFold", "en")).toMatch(/Make Chip/i);
    expect(t("status.couldNotFold", "en")).toMatch(/Make Chip/i);
    expect(t("status.hierarchyFoldHint", "en")).toMatch(/Make Chip/i);
    expect(t("status.foldRelief", "en")).toMatch(/Make Chip|Chip/i);
    expect(t("status.selectPartsFold", "pt-BR")).toMatch(/Make Chip/i);
    expect(t("living.clearDemandNudgeGoal", "pt-BR")).toMatch(/demanda/i);
    expect(t("living.clearDemandNudgeBlurb", "en")).toMatch(/Demand Dial|bottleneck/i);
    expect(app).toMatch(/maybeNudgeDemandAfterClear/);
    expect(app).toMatch(/raiseDemand\(/);
    expect(app).toMatch(/living\.clearDemandNudge|clearDemandNudge/);
    expect(app).toMatch(/createSignal<DemandLevel>\(0\)/);
    expect(t("status.pocketModulesTitle", "en")).toMatch(/chip/i);
    expect(t("status.pocketModulesTitle", "pt-BR")).toMatch(/[Cc]hip/);
    expect(floorBayStatusLine("Job", "stay", 2)).toMatch(/chip/);
    expect(chainStatusLine(0)).toMatch(/chip/i);
  });
});
