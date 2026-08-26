import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";
import { missionTrackOf } from "./missionTrack";

describe("deck checklist automation evidence", () => {
  it("documents code-backed spine/fail/deck items without claiming live 90%", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(missionTrackOf({ id: "sf.rv32i-build", scaffold: "living", title: "Assemble" })).toBe(
      "build",
    );
    expect(t("welcome.body", "en")).toMatch(/Living Device|Make Chip/i);
  });

  it("FAQ teaches MIT loop and local-first Steam honesty", () => {
    const faq = supportFaqItems("en")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    expect(faq).toMatch(/Predict/i);
    expect(faq).toMatch(/local-first|backup|Living Device/i);
    expect(t("track.build", "en")).toMatch(/BUILD/);
    expect(t("track.run", "en")).toMatch(/RUN/);
    expect(t("track.explain", "en")).toMatch(/EXPLAIN/);
  });
});
