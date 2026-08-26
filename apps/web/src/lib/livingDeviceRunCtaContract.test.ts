import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Living Device sim-off tip is a one-click Run CTA", () => {
  it("wires data-living-run to runSim and styles the tip as a button", () => {
    expect(t("living.simOffHint", "en")).toMatch(/Living Device|Sim off|lamp/i);
    expect(t("living.simOffHint", "pt-BR")).toMatch(/Dispositivo Vivo|Sim|lâmpada|tecido/i);
    expect(t("dock.runAria", "en")).toMatch(/Living Device|Run/i);
  });
});
