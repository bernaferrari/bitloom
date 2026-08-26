import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("studio error boundary", () => {
  it("resolves crash title, body, and retry in EN and pt-BR", () => {
    for (const key of ["studio.crashTitle", "studio.crashBody", "studio.crashRetry"] as const) {
      expect(t(key, "en")).not.toBe(key);
      expect(t(key, "pt-BR")).not.toBe(key);
    }
    expect(t("studio.crashRetry", "pt-BR")).toContain("Tentar studio de novo");
  });
});
