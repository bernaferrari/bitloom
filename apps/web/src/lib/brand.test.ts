import { describe, expect, it } from "vitest";
import { applyPlayerBrandMetadata, PLAYER_BRAND, playerBrand, type BrandLocale } from "./brand";

describe("player brand source", () => {
  it("keeps localized player copy together without changing the active name", () => {
    const locales: BrandLocale[] = ["en", "pt-BR"];

    expect(PLAYER_BRAND.name).toBe("Signal Foundry");
    expect(PLAYER_BRAND.monogram).toBe("SF");
    for (const locale of locales) {
      const brand = playerBrand(locale);
      expect(brand.name).toBe(PLAYER_BRAND.name);
      expect(brand.monogram).toBe(PLAYER_BRAND.monogram);
      expect(brand.tagline.length).toBeGreaterThan(3);
      expect(brand.storeDescription).toContain(brand.name);
    }
  });

  it("applies title and store description at the document seam", () => {
    let description = "stale copy";
    const documentStub = {
      title: "stale title",
      querySelector: () => ({
        setAttribute: (name: string, value: string) => {
          if (name === "content") description = value;
        },
      }),
    } as unknown as Document;

    applyPlayerBrandMetadata(documentStub, "pt-BR");

    expect(documentStub.title).toBe(playerBrand("pt-BR").name);
    expect(description).toBe(playerBrand("pt-BR").storeDescription);
  });
});
