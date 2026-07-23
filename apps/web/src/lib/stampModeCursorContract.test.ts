import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const css = readFileSync(join(here, "../app.css"), "utf8");

describe("stamp mode cursor + board surface", () => {
  it("marks stamp mode on studio root/board and uses cell cursor; arm copy names Living Device", () => {
    expect(app).toMatch(/data-stamp-mode=\{armedFoundryMod\(\) \? "1" : "0"\}/);
    expect(app).toMatch(/data-board-surface/);
    expect(app).toMatch(/data-stamp-mode-banner/);
    expect(app).toMatch(/choosePlaceType\("C-SUBCIRCUIT"\)/);
    expect(css).toMatch(/data-stamp-mode="1"/);
    expect(css).toMatch(/cursor:\s*cell/);
    expect(t("status.armedModule", "en")).toMatch(/Living Device|Stamp armed|Esc/i);
    expect(t("status.armedModule", "pt-BR")).toMatch(/Dispositivo Vivo|armado|Esc/i);
    expect(t("chrome.stampModeBlurb", "en")).toMatch(/Living Device|board/i);
  });
});
