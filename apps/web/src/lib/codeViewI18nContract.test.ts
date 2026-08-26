import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("code view i18n/a11y", () => {
  it("localizes CODE fallback title in both locales", () => {
    expect(t("code.titleFallback", "en")).not.toBe("code.titleFallback");
    expect(t("code.titleFallback", "pt-BR")).not.toBe("code.titleFallback");
    expect(t("code.titleFallback", "pt-BR")).not.toBe(t("code.titleFallback", "en"));
  });
});
