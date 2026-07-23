import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("path + curriculum spine chrome names Living Device", () => {
  it("path difficulty, spine rail, home path blurbs are not bare stubs", () => {
    expect(t("path.difficulty", "en")).toMatch(/Living Device/i);
    expect(t("path.path", "en")).toMatch(/Living Device/i);
    expect(t("path.section", "en")).toMatch(/Living Device/i);
    expect(t("path.hardnessAria", "en")).toMatch(/Living Device/i);
    expect(t("rail.curriculumSpine", "en")).toMatch(/Living Device/i);
    expect(t("rail.curriculumSpinePlain", "en")).toMatch(/Living Device/i);
    expect(t("rail.cpuFactories", "en")).toMatch(/Living Device/i);
    expect(t("cta.offlineBackup", "en")).toMatch(/Living Device/i);
    expect(t("home.pathsBlurb", "en")).toMatch(/Living Device/i);
    expect(t("home.pathDelayedBlurb", "en")).toMatch(/Living Device/i);
    expect(t("home.pathDelayedTip", "en")).toMatch(/Living Device/i);
    expect(t("home.pathsUnlockBlurb", "en")).toMatch(/Living Device/i);
    expect(t("status.lensLine", "en")).toMatch(/Living Device/i);
    expect(t("path.path", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("rail.curriculumSpine", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("home.pathsBlurb", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("cta.offlineBackup", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
