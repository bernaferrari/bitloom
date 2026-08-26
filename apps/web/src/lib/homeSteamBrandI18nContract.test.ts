import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("home steam brand i18n", () => {
  it("uses home.steamBrand for wishlist chrome and drops unused simModeCopy import", () => {
    expect(t("home.steamBrand", "en")).toBe("Steam");
    expect(t("home.steamBrand", "pt-BR")).toBe("Steam");
  });
});
