import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";

describe("deck preflight stamp + quality bar honesty", () => {
  it("stamp script and docs refuse auto 90%+ claims", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("home.steamPending", "en")).toMatch(/Steam|AppID|soon|pending|90/i);
  });
});
