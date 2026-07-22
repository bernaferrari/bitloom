import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import {
  demandMet,
  demandProfile,
  easeDemand,
  estimatePixelHz,
  raiseDemand,
} from "./demandDial";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const adr = readFileSync(join(here, "../../../../docs/ADR/0003-signal-foundry-product.md"), "utf8");

describe("Signal Foundry product loop", () => {
  it("locks brand, Make Chip chrome, demand dial model, and studio hooks", () => {
    expect(t("home.brand", "en")).toBe("Signal Foundry");
    expect(t("home.loopFactory", "en")).toMatch(/Make Chip/);
    expect(t("menu.foldModule", "en")).toBe("Make Chip");
    expect(t("living.deviceTitle", "pt-BR")).toMatch(/Dispositivo|Vivo/i);
    expect(adr).toMatch(/Signal Foundry/);
    expect(adr).toMatch(/Make Chip/);
    expect(adr).toMatch(/Demand Dial/);

    const d0 = demandProfile(0);
    expect(d0.resolution).toBe(1);
    const d1 = raiseDemand(0);
    expect(d1.resolution).toBe(8);
    expect(easeDemand(1).level).toBe(0);
    expect(demandMet(d1, estimatePixelHz(15, 64))).toBe(true);
    expect(demandMet(d1, estimatePixelHz(1, 1))).toBe(false);

    expect(app).toMatch(/living\.deviceTitle|data-living-device/);
    expect(app).toMatch(/living\.demandLabel|data-demand-dial/);
    expect(app).toMatch(/demandDial/);
    expect(home).toMatch(/home\.loopFactory|home\.lede/);
  });
});
