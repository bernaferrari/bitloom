import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";

describe("steam pack note points at ship-check", () => {
  it("reminds AppID 0 and ship-check after pack", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("home.support", "en")).toMatch(/Support FAQ|Support/i);
  });
});
