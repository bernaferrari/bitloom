import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";

describe("Steam VDF AppID honesty", () => {
  it("keeps AppID 0 until partner setup and points at set-steam-appid", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
  });
});
