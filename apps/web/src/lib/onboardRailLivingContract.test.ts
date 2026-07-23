import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("onboard + rail + mission chrome names Living Device", () => {
  it("first-hour dismiss, crystallize, live, truth badges are not bare", () => {
    expect(t("onboard.dismiss", "en")).toMatch(/Living Device/i);
    expect(t("onboard.hide", "en")).toMatch(/Living Device/i);
    expect(t("onboard.title", "en")).toMatch(/Living Device/i);
    expect(t("rail.settings", "en")).toMatch(/Living Device/i);
    expect(t("rail.inspector", "en")).toMatch(/Living Device/i);
    expect(t("rail.toggleGrid", "en")).toMatch(/Living Device/i);
    expect(t("rail.cleared", "en")).toMatch(/Living Device/i);
    expect(t("rail.related", "en")).toMatch(/Living Device/i);
    expect(t("rail.labGlossary", "en")).toMatch(/Living Device/i);
    expect(t("rail.crystallize", "en")).toMatch(/Living Device/i);
    expect(t("status.live", "en")).toMatch(/Living Device/i);
    expect(t("status.mission", "en")).toMatch(/Living Device/i);
    expect(t("status.scaffoldLabel", "en")).toMatch(/Living Device/i);
    expect(t("mission.staticBadge", "en")).toMatch(/Living Device/i);
    expect(t("mission.blueprintHintLabel", "en")).toMatch(/Living Device/i);
    expect(t("chrome.partsLibrary", "en")).toMatch(/Living Device/i);
    expect(t("chrome.componentCode", "en")).toMatch(/Living Device/i);
    expect(t("cta.cancel", "en")).toMatch(/Living Device/i);
    expect(t("onboard.dismiss", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("rail.crystallize", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.live", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("mission.staticBadge", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
