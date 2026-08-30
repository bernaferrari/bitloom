import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.progressResetHome",
  "status.progressResetFirst",
  "settings.softlockPrefsBtn",
  "settings.softlockBtn",
  "rail.spineComplete",
  "rail.curriculumSpinePlain",
  "mission.readiness",
  "mission.certCount",
  "home.unlocksAfterCert",
  "home.resetProgressAndPrefs",
  "home.resetProgress",
  "home.certifyFirst",
  "home.certification",
  "home.certProgress",
  "cta.nestRv32i",
  "cta.backHome",
] as const;

describe("spine/cert reset tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for cert spine restart without Home/Settings EN leaks", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.progressResetHome", "pt-BR")).not.toMatch(/\bHome\b/);
    expect(t("status.progressResetHome", "pt-BR")).toMatch(/Início/i);
    expect(t("cta.backHome", "pt-BR")).toMatch(/Início/i);
    expect(t("mission.readiness", "pt-BR")).toMatch(/eixo/i);
    expect(t("mission.readiness", "pt-BR")).not.toMatch(/espinha/i);
    expect(t("home.certification", "pt-BR")).toMatch(/eixo|Certifica/i);
    expect(t("settings.softlockBtn", "pt-BR")).toMatch(/certifica/i);
    expect(t("rail.spineComplete", "en")).toMatch(/free build|fabric grows free/i);
    expect(t("home.certificationProject", "en")).toBe("Certification");
    expect(t("home.certificationProject", "pt-BR")).toBe("Certificação");
  });
});
