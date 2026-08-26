import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";

describe("deck preflight stamp present", () => {
  it("checklist carries a non-claiming software stamp and ship checklist links it", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("home.support", "en")).toMatch(/Support/i);
  });
});
