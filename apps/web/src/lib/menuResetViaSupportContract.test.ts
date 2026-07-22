import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("More menu reset routes through Support FAQ", () => {
  it("does not wipe from the menu without opening Support", () => {
    expect(app).toMatch(/data-menu-reset-via-support/);
    expect(app).toMatch(/menu\.resetProgress[\s\S]*setSettingsSupportOpen\(true\)|setSettingsSupportOpen\(true\)[\s\S]*menu\.resetProgress/);
    // no immediate resetAllProgress adjacent to menu.resetProgress
    const idx = app.indexOf("menu.resetProgress");
    expect(idx).toBeGreaterThan(0);
    const window = app.slice(Math.max(0, idx - 200), idx + 200);
    expect(window).not.toMatch(/resetAllProgress\(\)/);
    expect(window).toMatch(/setSettingsSupportOpen\(true\)/);
    expect(t("status.openSupportBeforeReset", "en")).toMatch(/Support FAQ|softlock/i);
    expect(t("status.openSupportBeforeReset", "pt-BR")).toMatch(/Suporte|softlock/i);
  });
});
