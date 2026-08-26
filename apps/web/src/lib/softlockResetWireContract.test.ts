import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("softlock reset wiring", () => {
  it("resolves cert-and-prefs reset copy in both locales", () => {
    for (const key of [
      "settings.softlockPrefsBtn",
      "confirm.resetCertAndPrefs",
      "home.resetProgressAndPrefs",
      "home.resetPrefsBlurb",
    ] as const) {
      expect(t(key, "en")).not.toBe(key);
      expect(t(key, "pt-BR")).not.toBe(key);
      expect(t(key, "pt-BR")).not.toBe(t(key, "en"));
    }
  });
});
