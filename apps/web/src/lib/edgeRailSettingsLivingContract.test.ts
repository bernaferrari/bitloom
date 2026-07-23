import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("edge-step, rail tools, settings name Living Device", () => {
  it("seq edge, rail promise/compare, settings support are not bare stubs", () => {
    expect(t("status.edgeStepBtn", "en")).toMatch(/Living Device/i);
    expect(t("status.waveIdle", "en")).toMatch(/Living Device/i);
    expect(t("status.assist.delayed", "en")).toMatch(/Living Device/i);
    expect(t("status.assist.creative", "en")).toMatch(/Living Device/i);
    expect(t("toast.gateFallback", "en")).toMatch(/Living Device/i);
    expect(t("mission.signalFoundry", "en")).toMatch(/Living Device/i);
    expect(t("rail.promise", "en")).toMatch(/Living Device/i);
    expect(t("rail.arrange", "en")).toMatch(/Living Device/i);
    expect(t("rail.compare", "en")).toMatch(/Living Device/i);
    expect(t("rail.restore", "en")).toMatch(/Living Device/i);
    expect(t("rail.stateMachines", "en")).toMatch(/Living Device/i);
    expect(t("rail.hdlExport", "en")).toMatch(/Living Device/i);
    expect(t("rail.freePlayPlain", "en")).toMatch(/Living Device/i);
    expect(t("mission.firstStimulus", "en")).toMatch(/Living Device/i);
    expect(t("mission.yourOutputs", "en")).toMatch(/Living Device/i);
    expect(t("mission.done", "en")).toMatch(/Living Device/i);
    expect(t("status.gridOn", "en")).toMatch(/Living Device/i);
    expect(t("status.locked", "en")).toMatch(/Living Device/i);
    expect(t("settings.support", "en")).toMatch(/Living Device/i);
    expect(t("settings.keyboard", "en")).toMatch(/Living Device/i);
    expect(t("chrome.mobileCode", "en")).toMatch(/Living Device/i);
    expect(t("status.edgeStepBtn", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("rail.promise", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("mission.done", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("settings.support", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
