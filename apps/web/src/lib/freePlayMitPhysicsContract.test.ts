import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("free play keeps MIT physics + Predict loop invitation", () => {
  it("EN+pt-BR free-play tips name physics, Predict/test, Living Device, Support FAQ", () => {
    const en = t("freePlay.tipBlurb", "en");
    const pt = t("freePlay.tipBlurb", "pt-BR");
    expect(en).toMatch(/Living Device/i);
    expect(en).toMatch(/Predict|truth|budget|hierarchy/i);
    expect(en).toMatch(/Support FAQ/i);
    expect(pt).toMatch(/Dispositivo Vivo/i);
    expect(pt).toMatch(/Prever|física|orçamento|hierarquia/i);
    expect(pt).toMatch(/Suporte|FAQ/i);
    expect(t("rail.freePlayTip", "en")).toMatch(/MIT|First light|Predict/i);
    expect(t("rail.freePlayTip", "pt-BR")).toMatch(/MIT|Primeira luz|Prever/i);
    expect(en).not.toBe(pt);
  });

  it("SVG export failure surfaces Living Device honesty", () => {
    expect(t("status.svgFailed", "en")).toMatch(/Living Device|SVG/i);
    expect(t("status.svgFailed", "pt-BR")).toMatch(/Dispositivo Vivo|SVG/i);
    expect(t("status.svgDownloaded", "en")).toMatch(/Living Device/i);
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/statusToolFailed\("svg"|status\.svgFailed/);
  });
});
