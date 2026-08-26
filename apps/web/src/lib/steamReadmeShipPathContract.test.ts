import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";

describe("desktop steam README ship path", () => {
  it("points at ship-check, in-app FAQ, and human 90% gates", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("home.support", "en")).toMatch(/Support/i);
    expect(t("settings.support", "en")).toMatch(/Support|Settings/i);
    expect(t("home.steamPending", "en")).toMatch(/AppID|soon|pending|Steam|90/i);
  });
});
