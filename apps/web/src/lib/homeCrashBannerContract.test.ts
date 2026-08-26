import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { loadCrashes } from "./telemetry";

describe("home crash recovery banner", () => {
  it("resolves crash banner copy and exposes crash persistence", () => {
    for (const key of [
      "home.crashTitle",
      "home.crashBody",
      "home.crashDismiss",
      "home.crashReset",
      "shell.analytics",
    ] as const) {
      expect(t(key, "en")).not.toBe(key);
      expect(t(key, "pt-BR")).not.toBe(key);
    }
    expect(typeof loadCrashes).toBe("function");
    expect(Array.isArray(loadCrashes())).toBe(true);
  });
});
