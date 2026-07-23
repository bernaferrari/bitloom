import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("canvas/mission/chrome tools name Living Device", () => {
  it("palette/probes/layout tools are not bare stubs", () => {
    expect(t("canvas.probesTitle", "en")).toMatch(/Living Device/i);
    expect(t("canvas.versionsTitle", "en")).toMatch(/Living Device/i);
    expect(t("canvas.paletteTitle", "en")).toMatch(/Living Device/i);
    expect(t("canvas.peers", "en")).toMatch(/Living Device/i);
    expect(t("canvas.selectTool", "en")).toMatch(/Living Device/i);
    expect(t("canvas.paletteAria", "en")).toMatch(/Living Device/i);
    expect(t("canvas.editorToolsAria", "en")).toMatch(/Living Device/i);
    expect(t("mission.truthTable", "en")).toMatch(/Living Device/i);
    expect(t("mission.readiness", "en")).toMatch(/Living Device/i);
    expect(t("status.achievements", "en")).toMatch(/Living Device/i);
    expect(t("status.actionCopy", "en")).toMatch(/Living Device/i);
    expect(t("status.ungrouped", "en")).toMatch(/Living Device/i);
    expect(t("chrome.newCircuit", "en")).toMatch(/Living Device/i);
    expect(t("chrome.switchCircuit", "en")).toMatch(/Living Device/i);
    expect(t("chrome.moreTools", "en")).toMatch(/Living Device/i);
    expect(t("chrome.bringFront", "en")).toMatch(/Living Device/i);
    expect(t("chrome.rotate", "en")).toMatch(/Living Device/i);
    expect(t("chrome.alignLeft", "en")).toMatch(/Living Device/i);
    expect(t("chrome.zoomIn", "en")).toMatch(/Living Device/i);
    expect(t("chrome.undo", "en")).toMatch(/Living Device/i);
    expect(t("chrome.home", "en")).toMatch(/Living Device/i);
    expect(t("canvas.paletteTitle", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("mission.truthTable", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("chrome.newCircuit", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("chrome.undo", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
