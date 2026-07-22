
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t, setLocale } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const analytics = readFileSync(join(here, "../pages/AnalyticsPage.tsx"), "utf8");

describe("backup + analytics i18n", () => {
  beforeEach(() => localStorage.clear());

  it("home backup and analytics strings are localized", () => {
    expect(home).toMatch(/t\("home\.backupTitle", localeId\(\)\)/);
    expect(home).toMatch(/t\("home\.backupBlurb", localeId\(\)\)/);
    expect(home).toMatch(/t\("home\.spineLabel", localeId\(\)\)/);
    expect(home).not.toMatch(/import\([^\)]*localeId/);
    expect(analytics).toMatch(/t\("analytics\.crashes", (localeId\(\)|props\.locale)\)/);
    expect(analytics).toMatch(/t\("analytics\.activity", localeId\(\)\)/);
    expect(analytics).toMatch(/t\("analytics\.heading", localeId\(\)\)/);
    expect(analytics).toMatch(/t\("analytics\.empty", localeId\(\)\)/);
    setLocale("pt-BR");
    expect(t("home.backupTitle")).toMatch(/Backup/i);
    expect(t("analytics.noCrashes")).toMatch(/Nenhum|crash/i);
    expect(t("home.spineLabel")).toMatch(/eixo|espinha|spine/i);
  });
});
