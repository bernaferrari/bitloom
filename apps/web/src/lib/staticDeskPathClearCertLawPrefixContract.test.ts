import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "living.coachFlowingGoal",
  "status.staticDeskMissing",
  "status.assist.blueprint",
  "status.pathCapsules",
  "clear.explainDeskBlurb",
  "clear.nextMission",
  "clear.certPickPath",
  "clear.certComplete",
  "path.certComplete",
  "home.pathDifficultyLabel",
  "home.enterPath",
  "status.placeArmedNext",
  "status.placeArmedShift",
  "status.arrowNext",
  "status.seqCoachTitle",
  "why.walkIn",
  "home.feat3b",
] as const;

describe("static-desk/path/clear/cert tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for closed-tool dark desk, cert unlock, place-armed", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.staticDeskMissing", "en")).toMatch(/dark on closed-tool|Blueprint Desk/i);
    expect(t("status.assist.blueprint", "en")).toMatch(/dark on purpose/i);
    expect(t("clear.certPickPath", "en")).toMatch(/architecture path|factory continues/i);
    expect(t("home.pathDifficultyLabel", "en")).toMatch(/honesty check/i);
    expect(t("why.walkIn", "pt-BR")).toMatch(/causal|proveniência/i);
    expect(t("living.coachFlowingGoal", "en")).toMatch(/optional Make Chip/i);
    expect(t("home.feat3b", "en")).toMatch(/optional closed-tool|Zen factory/i);
    expect(t("quiz.sessionComplete", "en")).toBe("Review complete");
    expect(t("quiz.sessionComplete", "pt-BR")).toBe("Revisão concluída");
  });
});
