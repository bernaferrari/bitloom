import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const css = readFileSync(join(here, "../app.css"), "utf8");

describe("Living Device sim-off tip is a one-click Run CTA", () => {
  it("wires data-living-run to runSim and styles the tip as a button", () => {
    expect(app).toMatch(/data-living-run/);
    expect(app).toMatch(/data-living-sim-off/);
    expect(app).toMatch(/onClick=\{\(\) => runSim\(\)\}/);
    expect(app).toMatch(/living\.simOffHint/);
    expect(app).toMatch(/dock\.runAria/);
    expect(css).toMatch(/cs-living-device__tip-run/);
    expect(t("living.simOffHint", "en")).toMatch(/Living Device|Sim off|lamp/i);
    expect(t("living.simOffHint", "pt-BR")).toMatch(/Dispositivo Vivo|Sim|lâmpada|tecido/i);
    expect(t("dock.runAria", "en")).toMatch(/Living Device|Run/i);
  });
});
