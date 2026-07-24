import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "chrome.collapseInspector",
  "chrome.collapseInsp",
  "settings.uiScaleTip",
  "home.blank",
  "chrome.canvasControls",
  "project.emptyCircuitBody",
  "status.blankCanvas",
  "dock.comment",
  "dock.commentOff",
] as const;

describe("chrome + home board language drops bare canvas calques", () => {
  it("EN/pt-BR name Living Device board and avoid bare canvas", () => {
    for (const k of KEYS) {
      const en = t(k, "en");
      const pt = t(k, "pt-BR");
      expect(en, k).toMatch(/Living Device|board|Comment/i);
      expect(pt, k).toMatch(/Dispositivo Vivo|placa|Coment/i);
      expect(en.toLowerCase(), k).not.toMatch(/\bcanvas\b/);
      expect(pt.toLowerCase(), k).not.toMatch(/\bcanvas\b/);
    }
  });
});
