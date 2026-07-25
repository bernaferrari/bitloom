import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const css = readFileSync(join(here, "../index.css"), "utf8");

describe("Support FAQ stays complete but collapsed by default", () => {
  it("uses details/summary on Home + Settings without dropping items", () => {
    expect(home).toMatch(/<details[^>]*data-home-support/);
    expect(home).toMatch(/data-home-support-open-hint/);
    expect(home).toMatch(/supportFaqItems\(localeId\(\)\)/);
    expect(app).toMatch(/<details[^>]*data-settings-support/);
    expect(app).toMatch(/data-settings-support-open-hint/);
    expect(app).toMatch(/supportFaqItems\(localeId\(\)\)/);
    expect(supportFaqItems("en").length).toBeGreaterThanOrEqual(11);
    expect(t("home.supportOpen", "pt-BR")).toMatch(/Mostrar|respostas/i);
    expect(t("settings.supportOpen", "en")).toMatch(/Show answers/i);
    expect(css).toMatch(/Deck-friendly tap|min-height:\s*2\.75rem/);
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(css).toMatch(/rotate\(90deg\)/);
  });
});
