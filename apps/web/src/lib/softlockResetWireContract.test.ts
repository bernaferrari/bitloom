import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("softlock reset wiring", () => {
  it("settings and home actually call resetLocalProgress including prefs scope", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    const home = readFileSync(join(root, "src/pages/HomePage.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    // CRITICAL: settings must wipe before reload (not reload-only)
    const settingsBlk = app.slice(
      app.indexOf("data-settings-reset-btn"),
      app.indexOf("data-settings-reset-btn") + 500,
    );
    expect(settingsBlk).toContain('resetLocalProgress("progress")');
    expect(settingsBlk).toContain("if (!ok) return");
    expect(app).toContain("data-settings-reset-prefs-btn");
    expect(app).toContain('resetLocalProgress("progress_and_prefs")');
    expect(home).toContain('resetLocalProgress("progress")');
    expect(home).toContain("data-reset-prefs-btn");
    expect(home).toContain('resetLocalProgress("progress_and_prefs")');
    for (const k of [
      "settings.softlockPrefsBtn",
      "confirm.resetCertAndPrefs",
      "home.resetProgressAndPrefs",
      "home.resetPrefsBlurb",
    ]) {
      expect(i18n.split(`"${k}"`).length).toBeGreaterThanOrEqual(3);
    }
  });
});
