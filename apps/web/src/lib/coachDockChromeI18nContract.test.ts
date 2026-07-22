import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("coach dock chrome i18n", () => {
  it("header and high-traffic buttons use t()", () => {
    expect(dock).toMatch(/t\("coach\.dockTitle", localeId\(\)\)/);
    expect(dock).toMatch(/t\("coach\.dockHint", localeId\(\)\)/);
    expect(dock).toMatch(/t\("coach\.posedgeClk", localeId\(\)\)/);
    expect(dock).toMatch(/t\("coach\.nextDemo", localeId\(\)\)/);
    expect(dock).not.toMatch(/>\s*Lab coach\s*</);
    expect(dock).not.toMatch(/>\s*Live faces · not a lecture\s*</);
  });

  it("pt-BR dock chrome is not English lecture", () => {
    expect(t("coach.dockTitle", "pt-BR")).toMatch(/Coach/i);
    expect(t("coach.dockHint", "pt-BR")).toMatch(/Faces ao vivo|não é aula/i);
    expect(t("coach.applyLabSeed", "pt-BR")).toMatch(/seed|placa|circuito/i);
    expect(t("coach.toggleA", "pt-BR")).toMatch(/Alternar/i);
    expect(t("coach.transferIff", "pt-BR")).toMatch(/VALID|READY|transfere/i);
  });

  it("toggle faces use t() not hard English", () => {
    expect(dock).toMatch(/coach\.toggleA/);
    expect(dock).toMatch(/coach\.toggleWe|coach\.toggleDin|coach\.posedgePlus1/);
    expect(dock).not.toMatch(/>\s*Toggle A\s*</);
  });

  it("tab chips localize via tabLabel ids", () => {
    expect(dock).toMatch(/tabLabel\(tab\.id/);
    expect(t("coach.tab.kmap", "pt-BR")).toMatch(/Mapa-K|K-map/i);
    expect(t("coach.tab.delay", "pt-BR")).toMatch(/Atraso|Delay/i);
    expect(t("coach.tab.add", "pt-BR")).toMatch(/Soma|Add/i);
  });
});
