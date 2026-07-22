import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { pocketModuleSeed } from "./ownership";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("pocket place status i18n", () => {
  it("placePocketModule uses localized status.pocket", () => {
    expect(app).toMatch(/function placePocketModule/);
    expect(app).toMatch(/t\("status\.pocket", localeId\(\)\)/);
    expect(app).toMatch(/pocketModuleSeed/);
    expect(app).toMatch(/placeComponent/);
    expect(t("status.pocket", "en")).toMatch(/Pocket/);
    expect(t("status.pocket", "pt-BR")).toMatch(/Bolso/);
    expect(t("status.noSeedModule", "pt-BR")).toMatch(/seed|módulo/i);
  });

  it("pocket seeds cover SoC ladder modules", () => {
    for (const id of ["input_ctrl", "display_ctrl", "alu_bit", "logic_fabric", "timer", "cpu_core", "cache"]) {
      expect(pocketModuleSeed(id), id).not.toBeNull();
    }
    expect(pocketModuleSeed("nope")).toBeNull();
  });

  it("cpu_core place coaches black-box honesty in both locales", () => {
    expect(app).toMatch(/status\.pocketCoreNote/);
    expect(app).toMatch(/moduleId === "cpu_core"/);
    expect(t("status.pocketCoreNote", "en")).toMatch(/black box|RV32I/i);
    expect(t("status.pocketCoreNote", "pt-BR")).toMatch(/caixa-preta|RV32I/i);
  });

  it("ownership frontier is visible on the pocket panel", () => {
    expect(app).toMatch(/ownershipFrontier/);
    expect(app).toMatch(/data-pocket-frontier/);
    expect(app).toMatch(/status\.pocketFrontier/);
    expect(t("status.pocketFrontier", "pt-BR")).toMatch(/autoria|emprestado|observado/i);
  });
});
