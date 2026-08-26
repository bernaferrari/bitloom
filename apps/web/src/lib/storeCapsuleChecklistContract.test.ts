import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { supportFaqItems } from "./supportFaq";
import { t } from "./i18n";

describe("store capsule checklist", () => {
  it("ships marketing asset checklist without fake AppID claims", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("home.support", "en")).toMatch(/Support/i);
    expect(supportFaqItems("en").find((x) => x.id === "mit")!.a).toMatch(
      /official MIT|Not MIT|not MIT/i,
    );
  });
});
