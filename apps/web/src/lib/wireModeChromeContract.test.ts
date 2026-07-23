import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const css = readFileSync(join(here, "../app.css"), "utf8");

describe("wire mode chrome for Living Device ports", () => {
  it("marks wire mode on board, shows banner, uses crosshair; copy names chip ports", () => {
    expect(app).toMatch(/data-wire-mode=\{tool\(\) === "wire"/);
    expect(app).toMatch(/data-wire-mode-banner/);
    expect(app).toMatch(/chrome\.wireModeGoal/);
    expect(app).toMatch(/chrome\.wireModeBlurb/);
    expect(css).toMatch(/data-wire-mode="1"/);
    expect(css).toMatch(/cursor:\s*crosshair/);
    expect(t("chrome.wireModeGoal", "en")).toMatch(/Wire mode|Living Device/i);
    expect(t("chrome.wireModeBlurb", "en")).toMatch(/pin|Chip ports|Esc/i);
    expect(t("chrome.wireModeBlurb", "pt-BR")).toMatch(/pino|chip|Esc/i);
    expect(t("canvas.tipWire", "en")).toMatch(/chip ports|Living Device/i);
  });
});
