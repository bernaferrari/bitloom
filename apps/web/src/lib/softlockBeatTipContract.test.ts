import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("softlock + lab path tips name MIT beats", () => {
  it("EN/PT softlock tips mention Living Device and lab beat", () => {
    expect(t("settings.softlockTipGoal", "en")).toMatch(/Living Device/i);
    expect(t("settings.softlockTipGoal", "en")).toMatch(/lab beat|MIT/i);
    expect(t("settings.softlockTipBlurb", "en")).toMatch(/lab beat|MIT/i);
    expect(t("settings.softlockTipGoal", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("settings.softlockTipBlurb", "pt-BR")).toMatch(/batida/i);
  });

  it("lab path tip names MIT beat loop on Living Device", () => {
    expect(t("spine.labPathTip", "en")).toMatch(/Living Device/i);
    expect(t("spine.labPathTip", "en")).toMatch(/beat|MIT/i);
    expect(t("spine.labPathTip", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("spine.labPathTip", "pt-BR")).toMatch(/batida/i);
  });
});
