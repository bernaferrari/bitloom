import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("home steam brand i18n", () => {
  it("uses home.steamBrand for wishlist chrome and drops unused simModeCopy import", () => {
    expect(home).toMatch(/home\.steamBrand/);
    expect(home).toMatch(/data-steam-brand/);
    expect(home).not.toMatch(/aria-label="Steam"/);
    expect(home).not.toMatch(/>Steam</);
    expect(t("home.steamBrand", "en")).toBe("Steam");
    expect(t("home.steamBrand", "pt-BR")).toBe("Steam");
    expect(app).not.toMatch(/simModeCopy/);
  });
});
