import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("path picker keeps factory loop after cert", () => {
  it("cert-done / shapez / paths blurb name Living Device or factory and Support", () => {
    expect(t("path.certDonePick", "en")).toMatch(/Living Device|Make Chip|Support FAQ|Cert done/i);
    expect(t("path.certDonePick", "pt-BR")).toMatch(/Dispositivo Vivo|Make Chip|Suporte|Cert/i);
    expect(t("path.shapez", "en")).toMatch(/Living Device|machine story|path/i);
    expect(t("path.shapez", "pt-BR")).toMatch(/Dispositivo Vivo|máquina|trilha/i);
    expect(t("home.pathsBlurb", "en")).toMatch(/factory|Support FAQ|cert/i);
    expect(t("path.pickerTip", "en")).toMatch(/Make Chip|Living Device|Support FAQ/i);
    expect(t("toast.pathChoiceGoal", "en")).toMatch(/factory/i);
    expect(t("path.enterPath", "en")).toMatch(/Living Device|Enter path|\{name\}/i);
    expect(t("path.unlockStage1", "en")).toMatch(/Living Device|Make Chip|Support FAQ/i);
    expect(t("path.staticTip", "en")).toMatch(/Living Device|Support FAQ|warm-up/i);
    expect(t("path.chooseToast", "en")).toMatch(/factory|architecture/i);
  });
});
