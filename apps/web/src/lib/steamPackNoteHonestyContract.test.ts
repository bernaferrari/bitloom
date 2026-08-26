import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";

describe("steam pack note honesty", () => {
  it("refuses automated 90%+ claims and points at AppID/signing/human soaks", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
  });
});
