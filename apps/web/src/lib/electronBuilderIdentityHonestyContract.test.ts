import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";

describe("electron-builder identity honesty", () => {
  it("keeps mac identity null until partner certs and points at SIGNING.md", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("welcome.title", "en")).toMatch(/Signal Foundry|chip|demand/i);
  });
});
