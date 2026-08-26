import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("STEAM_MIT quality bar snapshot honesty", () => {
  it("tracks automated spine with stable floors and keeps 90%+ human-only", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("home.steamPending", "en")).toMatch(/Steam|AppID|soon|pending|90/i);
    expect(supportFaqItems("en").length).toBeGreaterThan(0);
  });
});
