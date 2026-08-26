import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Home softlock recovery discoverability", () => {
  it("exposes recovery and reset progress copy in both locales", () => {
    for (const key of ["home.recovery", "home.resetProgress", "home.resetBlurb"] as const) {
      expect(t(key, "en")).not.toBe(key);
      expect(t(key, "pt-BR")).not.toBe(key);
      expect(t(key, "pt-BR")).not.toBe(t(key, "en"));
    }
  });
});
