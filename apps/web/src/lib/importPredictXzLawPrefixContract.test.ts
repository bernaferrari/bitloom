import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.predMismatchHint",
  "why.statXTip",
  "status.importedParts",
  "status.fromPickTarget",
  "mission.prereqSoftGapHint",
  "status.difficultyNow",
  "status.fsmEdit",
  "status.grewTo",
  "status.starlarkResult",
] as const;

describe("import/predict/X tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for commit-then-verify, X fight, and import Test", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("why.statXTip", "en")).toMatch(/fight|contention|Why/i);
    expect(t("status.importedParts", "en")).toMatch(/Test structure|import/i);
    expect(t("status.predMismatchHint", "en")).toMatch(/commit-then-verify|re-forecast/i);
    expect(t("status.difficultyNow", "pt-BR")).toMatch(/[Rr]ígido|Prever/i);
    expect(t("status.difficultyNow", "pt-BR")).not.toMatch(/\bHardline\b/);
  });
});
