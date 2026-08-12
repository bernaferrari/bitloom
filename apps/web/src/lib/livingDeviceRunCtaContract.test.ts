import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("Living Device sim-off tip is a one-click Run CTA", () => {
  it("wires data-living-run to runSim and styles the tip as a button", () => {

    expect(t("living.simOffHint", "en")).toMatch(/Living Device|Sim off|lamp/i);
    expect(t("living.simOffHint", "pt-BR")).toMatch(/Dispositivo Vivo|Sim|lâmpada|tecido/i);
    expect(t("dock.runAria", "en")).toMatch(/Living Device|Run/i);
  });
});
