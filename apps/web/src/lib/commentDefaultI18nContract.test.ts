import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("comment default i18n", () => {
  it("new comment placeholder is localized", () => {
    expect(t("comment.newDefault", "en")).not.toBe("comment.newDefault");
    expect(t("comment.newDefault", "pt-BR")).toMatch(/coment/i);
  });
});
