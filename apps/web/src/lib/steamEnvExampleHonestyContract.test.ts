import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";

describe("ENV.example keeps AppID empty and non-claiming", () => {
  it("documents real AppID only + ship-check; no invented id", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
  });
});
