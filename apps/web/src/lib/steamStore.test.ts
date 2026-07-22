
import { describe, expect, it } from "vitest";
import { steamHomeCta, steamStoreReady, steamStoreUrl } from "./steamStore";

describe("steam store honesty", () => {
  it("treats AppID 0 as not ready", () => {
    expect(steamStoreReady(0)).toBe(false);
    expect(steamStoreUrl(0)).toBeNull();
    const cta = steamHomeCta(0);
    expect(cta.ready).toBe(false);
    expect(cta.href).toBeNull();
    expect(cta.label).toMatch(/soon/i);
  });

  it("builds store URL only for real AppIDs", () => {
    expect(steamStoreReady(123456)).toBe(true);
    expect(steamStoreUrl(123456)).toBe("https://store.steampowered.com/app/123456/");
    const cta = steamHomeCta(999001);
    expect(cta.ready).toBe(true);
    expect(cta.href).toContain("/app/999001/");
    expect(cta.label).toMatch(/Wishlist/i);
  });
});
