import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const i18n = readFileSync(join(here, "./i18n.ts"), "utf8");

describe("magnet / snap / pin-values stranger wire chrome", () => {
  it("ties magnet and pin values to Living Device nets", () => {
    expect(app).toMatch(/status\.magnetOn/);
    expect(app).toMatch(/status\.magnetOff/);
    expect(app).toMatch(/status\.pinValuesOn|status\.pinValuesHidden/);
    expect(app).toMatch(/status\.snapPin/);
    expect(app).toMatch(/show-values-toggle/);
    expect(i18n).not.toMatch(/"status\.magnetOn": 'Magnet on'/);
    expect(i18n).not.toMatch(/"status\.magnetOff": 'Magnet off'/);
    expect(i18n).not.toMatch(/"status\.pinValuesHidden": 'Pin values hidden'/);
    expect(i18n).not.toMatch(/"status\.noNetlist": 'No netlist'/);
    expect(t("status.magnetOn", "en")).toMatch(/Living Device/i);
    expect(t("status.magnetOff", "en")).toMatch(/Living Device|pins/i);
    expect(t("status.pinValuesHidden", "en")).toMatch(/Living Device/i);
    expect(t("status.snapPin", "en")).toMatch(/Living Device/i);
    expect(t("status.noNetlist", "en")).toMatch(/Living Device/i);
    expect(t("status.magnetOn", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.pinValuesHidden", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("chrome.showValues", "en")).toMatch(/Living Device/i);
  });
});
