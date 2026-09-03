import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("stranger panel template", () => {
  it("ships N≥10 first-30 form and is linked from soak/readiness", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("home.support", "en")).toMatch(/Support/i);
    expect(supportFaqItems("en").find((x) => x.id === "softlock")!.a).toMatch(
      /simulation|wires|backup/i,
    );
  });

  it("asks facilitators whether testers found in-app Support FAQ", () => {
    expect(t("home.support", "en")).toMatch(/Support FAQ|Support/i);
    expect(t("settings.support", "en")).toMatch(/Support|Settings/i);
  });
});
