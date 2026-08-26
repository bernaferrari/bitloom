import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("foundry readiness doc honesty", () => {
  it("links automated spine and refuses MIT endorsement / auto Steam 90%+", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(supportFaqItems("en").find((x) => x.id === "mit")!.a).toMatch(/Not MIT|not MIT/i);
    expect(t("home.support", "en")).toMatch(/Support FAQ|Support/i);
    expect(t("welcome.body", "en")).toMatch(/Living Device|Make Chip/i);
  });
});
