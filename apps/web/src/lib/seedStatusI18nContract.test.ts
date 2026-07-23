import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("seed/module status i18n", () => {
  it("seed restore and module arm use t() keys", () => {
    expect(app).toMatch(/t\("status\.seedApplyFailed", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.seedApplied", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.seedRestored", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.hierarchyFoldHint", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.placeClockRegister", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.armedModule", localeId\(\)\)/);
    expect(app).not.toMatch(/setStatus\("Lab seed/);
    expect(app).not.toMatch(/setStatus\("Could not apply lab seed"\)/);
  });

  it("pt-BR seed strings teach rebuild", () => {
    expect(t("status.seedRestored", "pt-BR")).toMatch(/Seed|restaurado|remonte/i);
    expect(t("status.hierarchyFoldHint", "pt-BR")).toMatch(/Make Chip|hierarquia|recorte/i);
    expect(t("status.ready", "pt-BR")).toMatch(/Pronto/);
  });
});
