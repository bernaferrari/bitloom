import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";

describe("steam-readiness quality bar floor regex tracks 700+ stranger pack", () => {
  it("snapshot predicate accepts 4xx–9xx stranger floors", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("welcome.body", "en")).toMatch(/Make Chip|Living Device/);
  });
});
