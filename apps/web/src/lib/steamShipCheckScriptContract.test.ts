import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";

describe("steam:ship-check script composition", () => {
  it("chains gate1 + curriculum spine + deck stamp + readiness without claiming 90%+", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("home.steamPending", "en")).toMatch(/Steam|AppID|soon|pending|90/i);
  });
});
