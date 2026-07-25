import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "analytics.placed",
  "analytics.placeHint",
  "analytics.missionsCleared",
  "analytics.crashLogTip",
  "status.stampName",
  "status.placeQ",
  "status.mission",
  "status.foundryStampTitle",
  "status.chainWidth",
  "status.armModule",
  "status.achievements",
  "share.placeCount",
  "settings.achievements",
  "rail.labPath",
  "rail.labGlossary",
  "rail.coreEfficiency",
  "rail.achievement",
  "mission.blueprintHintLabel",
  "menu.resetProgress",
  "home.pathLabName",
  "home.lightReact",
  "home.labContinue",
  "syllabus.week1Title",
  "syllabus.week4Title",
  "volt.specCmos",
] as const;

describe("analytics/status/rail tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for place/clear analytics, stamp, softlock help", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("analytics.crashLogTip", "en")).toMatch(/Support FAQ|on-device/i);
    expect(t("menu.resetProgress", "en").toLowerCase()).toMatch(/softlock|help/);
    expect(t("menu.resetProgress", "pt-BR").toLowerCase()).toMatch(/softlock|ajuda/);
    expect(t("share.placeCount", "pt-BR")).toMatch(/coloc/i);
    expect(t("syllabus.week4Title", "pt-BR")).toMatch(/Caminho de dados/i);
    expect(t("status.mission", "en")).toMatch(/honesty check|Mission:/i);
  });
});
