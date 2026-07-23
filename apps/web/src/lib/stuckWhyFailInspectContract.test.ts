import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("stuck softlock rescue offers Why on failing Living Device vectors", () => {
  it("dedupes seed restore and wires stuck Why to askWhyOnFail", () => {
    expect(app).toMatch(/function restoreActiveMissionSeed\(/);
    expect(app).toMatch(/function askWhyOnFail\(/);
    expect(app).toMatch(/data-stuck-reseed/);
    expect(app).toMatch(/data-stuck-why/);
    expect(app).toMatch(/data-stuck-osc-why/);
    expect(app).toMatch(/data-stuck-reseed[\s\S]{0,200}restoreActiveMissionSeed\(/);
    expect(app).toMatch(/data-stuck-why[\s\S]{0,400}askWhyOnFail\(/);
    expect(app).toMatch(/lastSig !== "predict-first"/);
    expect(t("stuck.failNext", "en")).toMatch(/Living Device|Why|Quest/i);
    expect(t("stuck.restoreSeed", "en")).toMatch(/seed|Living Device/i);
    expect(t("chrome.whyPanel", "en")).toMatch(/Why|Por/i);
    expect(t("status.seedRestored", "en")).toMatch(/Living Device|seed/i);
    expect(t("stuck.failNext", "pt-BR")).toMatch(/Dispositivo Vivo|Por quê|Missão/i);
    expect(t("status.seedRestored", "pt-BR")).toMatch(/Dispositivo Vivo|restaurad/i);
  });
});
