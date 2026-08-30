import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "dock.commentOn",
  "chrome.canvasControls",
  "canvas.selectToolHint",
  "status.clickPlace",
  "status.clickPlaceWire",
  "status.blankCanvas",
  "project.emptyCircuitBody",
  "coach.placeNot",
  "toast.gateArmed",
  "debug.fanout",
] as const;

describe("canvas + fan-out chrome localized in pt-BR", () => {
  it("uses área de desenho / distribui instead of bare canvas/fan-out", () => {
    for (const k of KEYS) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/\bcanvas\b/i);
      expect(pt, k).not.toMatch(/\bfan-out\b/i);
    }
    expect(t("status.blankCanvas", "pt-BR")).toMatch(/Dispositivo Vivo|Dispositivo Vivo|branco/i);
    expect(t("toast.gateArmed", "pt-BR")).toMatch(/Dispositivo Vivo|Dispositivo Vivo|Portas/i);
    expect(t("debug.fanout", "pt-BR")).toMatch(/distribui/i);
    expect(t("status.blankCanvas", "en")).toMatch(/[Bb]oard|blank|Living Device/i);
  });
});
