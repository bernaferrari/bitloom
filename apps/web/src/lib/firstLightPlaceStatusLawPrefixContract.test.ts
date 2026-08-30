import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.firstLightHint",
  "status.couldNotPlaceAnd",
  "status.editCodeBody",
  "status.placeBetween",
  "status.bluespecFsm",
  "status.backupRestored",
  "home.backupBlurb",
  "home.feat2b",
  "status.edgeStepAria",
] as const;

describe("first-light/place/status tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for First light, place coach, and local backup", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.firstLightHint", "en")).toMatch(/First light|predict|Test structure/i);
    expect(t("status.firstLightHint", "pt-BR")).toMatch(/Primeira luz/i);
    expect(t("status.firstLightHint", "pt-BR")).not.toMatch(/First light/);
    expect(t("home.backupBlurb", "en")).toMatch(/Support FAQ|local-first/i);
    expect(t("status.couldNotPlaceAnd", "pt-BR")).toMatch(/Portas/i);
    expect(t("quiz.draftRestored", "en")).toMatch(/draft restored.*answers.*remaining time/i);
    expect(t("quiz.draftRestored", "pt-BR")).toMatch(
      /rascunho restaurado.*respostas.*tempo restante/i,
    );
  });
});
