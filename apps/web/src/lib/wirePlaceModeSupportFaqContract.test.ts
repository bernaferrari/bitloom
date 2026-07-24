import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("wire/place mode banners self-serve Support FAQ softlock", () => {
  it("pointer-events chip deep-links Support FAQ on Living Device chrome", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(app).toMatch(/data-wire-mode-support-faq/);
    expect(app).toMatch(/data-place-mode-support-faq/);
    expect(app).toMatch(/chrome\.wireModeSupport/);
    expect(app).toMatch(/chrome\.placeModeSupport/);
    expect(app).toMatch(/data-support-faq=\"softlock\"/);
    expect(app).toMatch(/pointer-events-auto mt-1\.5/);
    expect(t("chrome.wireModeSupport", "en")).toMatch(/Support FAQ|Living Device|pin/i);
    expect(t("chrome.wireModeSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|pino/i);
    expect(t("chrome.placeModeSupport", "en")).toMatch(/Support FAQ|Living Device|place/i);
    expect(t("chrome.placeModeSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|colocar/i);
  });
});
