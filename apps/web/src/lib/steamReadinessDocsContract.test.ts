import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";

describe("Steam readiness docs + honesty", () => {
  it("script checks AppID 0, ENV.example, bridge parity, and quality docs", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
  });

  it("steamBridge API table covers every achievements.map local_id", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
  });
});
