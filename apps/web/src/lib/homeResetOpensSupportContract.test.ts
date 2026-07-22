import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("Home/Settings reset expands Support before wipe confirm", () => {
  it("reset buttons open Support FAQ first", () => {
    for (const id of ["data-reset-progress-btn", "data-reset-prefs-btn"]) {
      const idx = home.indexOf(id);
      expect(idx).toBeGreaterThan(0);
      const window = home.slice(idx, idx + 500);
      expect(window).toMatch(/setHomeSupportOpen\(true\)/);
      expect(window).toMatch(/confirm/);
    }
    // settings wipe still exists but expands support first
    expect(app).toMatch(/resetAllProgress\(\)/);
    expect(app).toMatch(/setSettingsSupportOpen\(true\)[\s\S]{0,500}resetAllProgress\(\)/);
  });
});
