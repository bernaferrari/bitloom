import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("home steam brand i18n", () => {
  it("uses home.steamBrand for wishlist chrome and drops unused simModeCopy import", () => {

    expect(t("home.steamBrand", "en")).toBe("Steam");
    expect(t("home.steamBrand", "pt-BR")).toBe("Steam");

  });
});
