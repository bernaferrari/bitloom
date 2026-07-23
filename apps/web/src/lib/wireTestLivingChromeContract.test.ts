import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("wire mode + Test structure chrome name Living Device", () => {
  it("dock wire aria, wire banner, and Test structure point at Living Device lamps", () => {
    expect(t("chrome.wireModeGoal", "en")).toMatch(/Living Device|Wire/i);
    expect(t("chrome.wireModeBlurb", "en")).toMatch(/Living Device|pin|lamp/i);
    expect(t("chrome.wireModeBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|pino|lâmpad/i);
    expect(t("dock.wireAria", "en")).toMatch(/Living Device|Wire/i);
    expect(t("dock.wireAria", "pt-BR")).toMatch(/Dispositivo Vivo|pino|Fio|Ligar/i);
    expect(t("toolbar.testStructure", "en")).toMatch(/Living Device|Test structure/i);
    expect(t("toolbar.testStructure", "pt-BR")).toMatch(/Dispositivo Vivo|Testar estrutura/i);
    expect(t("status.pathModeLiving", "en")).toMatch(/Living Device/i);
    expect(t("status.pathModeLiving", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(app).toMatch(/dock\.wireAria/);
    expect(app).toMatch(/data-dock-tool=\{id\}/);
    expect(app).toMatch(/id === "wire"/);
  });
});
