import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "exam.rebuildLabsBlurb",
  "exam.boostHint",
  "cta.seeAllPaths",
  "cta.openQuestLock",
  "studio.sandboxFirstLightHint",
  "studio.fsmPhotoBlurb",
  "exam.tipPracticeBlurb",
  "exam.takeGate1",
  "exam.resultPassGoal",
  "exam.resultPassBlurb",
  "exam.resultFailGoal",
  "exam.readyLabel",
  "exam.certDonePath",
  "exam.badgeOnFile",
  "cta.openQuestHint",
  "studio.freePlayHint",
  "studio.crashBody",
  "toast.stageUnlocksLabel",
] as const;

describe("exam fail-map/rebuild tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for fail-is-map, first light, optional Gate 1", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("exam.resultFailGoal", "en")).toMatch(/map, not a wall/i);
    expect(t("exam.tipPracticeBlurb", "en")).toMatch(/Support FAQ|retrieval/i);
    expect(t("studio.sandboxFirstLightHint", "en")).not.toMatch(/\bSandbox\b/);
    expect(t("studio.freePlayHint", "pt-BR")).toMatch(/ritmo/i);
    expect(t("exam.certDonePath", "pt-BR")).toMatch(/ofício lógico/i);
    expect(t("studio.crashBody", "en")).toMatch(/Living Device/i);
    expect(t("exam.resultPassBlurb", "en")).toMatch(/Support FAQ/i);
  });
});
