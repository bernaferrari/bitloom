import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { demandProfile } from "./demandDial";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

const TIER_KEYS = {
  lamp: "living.tier.lamp",
  matrix: "living.tier.matrix",
  color: "living.tier.color",
  panel: "living.tier.panel",
  console: "living.tier.console",
  computer: "living.tier.computer",
} as const;

describe("demand dial tier labels + a11y", () => {
  it("shows MIT growth tiers lamp→computer and labels raise/ease for Living Device", () => {
    expect(app).toMatch(/data-demand-tier=/);
    expect(app).toMatch(/living\.demandLevelAria/);
    expect(app).toMatch(/living\.demandRaiseAria/);
    expect(app).toMatch(/living\.demandEaseAria/);
    expect(app).toMatch(/data-demand-raise/);
    expect(app).toMatch(/data-demand-ease/);
    for (const level of [0, 1, 2, 3, 4, 5] as const) {
      const p = demandProfile(level);
      expect(p.tier in TIER_KEYS).toBe(true);
      const key = TIER_KEYS[p.tier];
      expect(t(key, "en").length).toBeGreaterThan(2);
      expect(t(key, "pt-BR").length).toBeGreaterThan(2);
    }
    expect(t("living.tier.lamp", "en")).toMatch(/Lamp/i);
    expect(t("living.tier.computer", "en")).toMatch(/Computer/i);
    expect(t("living.demandRaiseAria", "en")).toMatch(/Living Device|demand/i);
    expect(t("living.demandEaseAria", "pt-BR")).toMatch(/Dispositivo Vivo|demanda/i);
    expect(t("living.demandLevelAria", "en")).toMatch(/\{n\}|\{tier\}/);
    expect(t("living.demandMaxHint", "en")).toMatch(/Make Chip|Computer|Max demand/i);
    expect(t("living.demandMaxHint", "pt-BR")).toMatch(/Make Chip|Computador|máxima/i);
    expect(t("living.demandMinHint", "en")).toMatch(/Lamp|Minimum|raise/i);
    expect(app).toMatch(/living\.demandMaxHint/);
    expect(app).toMatch(/living\.demandMinHint/);
  });
});
