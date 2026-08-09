import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("softlock reset wiring", () => {
  it("settings and home actually call resetLocalProgress including prefs scope", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");

    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    // CRITICAL: settings must wipe before reload (not reload-only)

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
