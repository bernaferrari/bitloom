import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const css = readFileSync(join(here, "../index.css"), "utf8");
const appCssPath = join(here, "../app.css");
let appCss = "";
try {
  appCss = readFileSync(appCssPath, "utf8");
} catch {
  /* optional */
}

describe("Home Support FAQ order + focus", () => {
  it("places collapsed Support above destructive reset and styles focus-visible", () => {
    const support = home.indexOf("data-home-support");
    const reset = home.indexOf("data-reset-progress-btn");
    expect(support).toBeGreaterThan(0);
    expect(reset).toBeGreaterThan(0);
    expect(support).toBeLessThan(reset);
    expect(home).toMatch(/<details[^>]*data-home-support/);
    const styles = css + appCss;
    expect(styles).toMatch(/data-home-support[\s\S]*focus-visible|focus-visible[\s\S]*data-home-support/);
    expect(styles).toMatch(/data-settings-support/);
  });
});
