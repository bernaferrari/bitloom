import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("demand dial + blueprint edge chrome names Living Device", () => {
  it("tiers, ease, idle goal, walk-in, edge tick are not bare stubs", () => {
    expect(t("living.demandLabel", "en")).toMatch(/Living Device/i);
    expect(t("living.tier.lamp", "en")).toMatch(/Living Device/i);
    expect(t("living.tier.matrix", "en")).toMatch(/Living Device/i);
    expect(t("living.tier.color", "en")).toMatch(/Living Device/i);
    expect(t("living.tier.panel", "en")).toMatch(/Living Device/i);
    expect(t("living.tier.console", "en")).toMatch(/Living Device/i);
    expect(t("living.tier.computer", "en")).toMatch(/Living Device/i);
    expect(t("living.demandEase", "en")).toMatch(/Living Device/i);
    expect(t("living.idleGuideGoal", "en")).toMatch(/Living Device/i);
    expect(t("living.dark", "en")).toMatch(/Living Device/i);
    expect(t("why.walkIn", "en")).toMatch(/Living Device/i);
    expect(t("status.edgeTickBtn", "en")).toMatch(/Living Device/i);
    expect(t("status.foundryFloorBtn", "en")).toMatch(/Living Device/i);
    expect(t("mission.blueprintDesk", "en")).toMatch(/Living Device/i);
    expect(t("mission.blueprintPromptLabel", "en")).toMatch(/Living Device/i);
    expect(t("status.chipName", "en")).toMatch(/Living Device/i);
    expect(t("living.demandLabel", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("living.tier.lamp", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("living.tier.computer", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("why.walkIn", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.edgeTickBtn", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("mission.blueprintDesk", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
