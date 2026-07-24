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
import { sampleLivingDevice, socketsForDemand } from "./livingDevice";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const adr = readFileSync(join(here, "../../../../docs/ADR/0003-signal-foundry-product.md"), "utf8");

describe("Signal Foundry product loop", () => {
  it("locks brand, Make Chip chrome, living matrix, and demand dial hooks", () => {
    expect(t("home.brand", "en")).toMatch(/Signal Foundry/);
    expect(t("home.loopFactory", "en")).toMatch(/Make Chip/);
    expect(t("menu.foldModule", "en")).toBe("Make Chip");
    expect(t("living.deviceTitle", "pt-BR")).toMatch(/Dispositivo|Vivo/i);
    expect(t("living.matrixAria", "pt-BR")).toMatch(/matriz|pixels|Vivo/i);
    expect(t("status.makeChipSealed", "en")).toMatch(/Make Chip|sealed/i);
    expect(t("toast.makeChipGoal", "pt-BR")).toMatch(/Chip|selado/i);
    expect(adr).toMatch(/Signal Foundry/);
    expect(adr).toMatch(/Make Chip/);
    expect(adr).toMatch(/Demand Dial/);

    const d0 = demandProfile(0);
    expect(d0.resolution).toBe(1);
    const d1 = raiseDemand(0);
    expect(d1.resolution).toBe(8);
    expect(easeDemand(1).level).toBe(0);
    expect(socketsForDemand(d1)).toBe(8);
    expect(demandMet(d1, estimatePixelHz(15, 64))).toBe(true);

    const snap = sampleLivingDevice({
      profile: d1,
      emitters: Array.from({ length: 8 }, (_, i) => ({
        id: `e${i}`,
        typeId: "C-LED",
        x: i,
        y: 0,
      })),
      values: { e0: "1" },
      simRunning: false,
    });
    expect(snap.coverageMet).toBe(true);
    expect(snap.grid).toBe(8);

    expect(app).toMatch(/data-living-device/);
    expect(app).toMatch(/data-living-matrix/);
    expect(app).toMatch(/data-demand-dial/);
    expect(app).toMatch(/livingDevice/);
    expect(app).toMatch(/sampleLivingDevice/);
    expect(app).toMatch(/status\.makeChipSealed|toast\.makeChipGoal/);
    expect(app).toMatch(/demandDial/);
    expect(app).toMatch(/livingDeviceGuide|data-living-guide/);
    expect(app).toMatch(/data-living-matrix/);
    expect(home).toMatch(/home\.loopFactory|home\.lede/);
  });
});
