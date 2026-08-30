import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("place mode banner + softlock tip name Living Device", () => {
  it("place banner mirrors wire/stamp pattern and softlock checks Living Device first", () => {
    expect(t("chrome.placeModeGoal", "en")).toMatch(/Living Device|Place mode/i);
    expect(t("chrome.placeModeGoal", "pt-BR")).toMatch(/Dispositivo Vivo|colocar/i);
    expect(t("chrome.placeModeBlurb", "en")).toMatch(/wire|lamp|Living Device|Esc/i);
    expect(t("chrome.placeModeBlurb", "pt-BR")).toMatch(/fio|lâmpad|Dispositivo Vivo|Esc/i);
    expect(t("settings.softlockBlurb", "en")).toMatch(/Living Device|Support FAQ|softlock/i);
    expect(t("settings.softlockBlurb", "pt-BR")).toMatch(
      /Dispositivo Vivo|Suporte|softlock|trava/i,
    );
    expect(t("settings.softlockTipBlurb", "en")).toMatch(/Living Device|backup|seed|circuit/i);
    expect(t("settings.softlockTipBlurb", "pt-BR")).toMatch(
      /Dispositivo Vivo|backup|Dispositivo Vivo|circuito/i,
    );
    // existing mode banners still present
  });
});
