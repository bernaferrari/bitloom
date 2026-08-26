import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("Deck playtest checklist factory loop", () => {
  it("tracks Living Device / demand / Make Chip software and human rows", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("welcome.body", "en")).toMatch(/Living Device/);
    expect(t("welcome.body", "en")).toMatch(/Demand Dial|Make Chip/i);
    const factory = supportFaqItems("en").find((x) => x.id === "factory")!;
    expect(factory.a).toMatch(/Make Chip|Demand Dial|Living Device/i);
  });
});
