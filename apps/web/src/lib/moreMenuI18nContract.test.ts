import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("More menu i18n", () => {
  it("menu items use t()", () => {
    expect(app).toMatch(/t\("menu\.runSim", localeId\(\)\)/);
    expect(app).toMatch(/t\("menu\.foldModule", localeId\(\)\)/);
    expect(app).toMatch(/t\("menu\.settings", localeId\(\)\)/);
    expect(app).toMatch(/t\("menu\.resetProgress", localeId\(\)\)/);
    expect(app).not.toMatch(/>Run simulation</);
    expect(t("menu.runSim", "pt-BR")).toMatch(/simulação/);
    // Product lock: Make Chip is the player-facing seal action (brand-stable EN/PT).
    expect(t("menu.foldModule", "en")).toBe("Make Chip");
    expect(t("menu.foldModule", "pt-BR")).toBe("Make Chip");
    expect(t("clear.foldHint", "pt-BR")).toMatch(/chip|carimb/i);
  });
});
