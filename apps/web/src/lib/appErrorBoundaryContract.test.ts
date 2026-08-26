import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("app shell error boundary", () => {
  it("resolves crash retry and home actions in both locales", () => {
    for (const key of [
      "app.crashTitle",
      "app.crashBody",
      "app.crashRetry",
      "app.crashHome",
    ] as const) {
      expect(t(key, "en")).not.toBe(key);
      expect(t(key, "pt-BR")).not.toBe(key);
    }
    expect(t("app.crashRetry", "pt-BR")).toContain("Tentar de novo");
    expect(t("app.crashHome", "pt-BR")).toMatch(/Ir para o Início/);
  });
});
