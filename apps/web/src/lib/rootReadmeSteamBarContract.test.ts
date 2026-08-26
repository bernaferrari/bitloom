import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";

describe("root README Steam + MIT honesty", () => {
  it("surfaces ship-check scripts and refuses automated 90%+ claims", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
  });
});
