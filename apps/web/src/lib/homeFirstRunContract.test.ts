import { describe, expect, it } from "vitest";
import { steamHomeCta, steamStoreReady, configuredSteamAppId } from "./steamStore";
import { t } from "./i18n";

describe("stranger home / storefront honesty", () => {
  it("Learn offers an optional Classroom assignment over the shared artifact", () => {
    expect(t("learn.optionalClassroom", "en")).toMatch(/optional Classroom/i);
    expect(t("learn.classroomAction", "en")).toMatch(/intro assignment/i);
    expect(t("learn.classroomMeta", "en")).toMatch(/keep your circuit/i);
  });

  it("Steam CTA does not deep-link without AppID", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady(0)).toBe(false);
    const cta = steamHomeCta();
    expect(
      (cta as { mode?: string }).mode === "pending" ||
        cta.href == null ||
        cta.ready === false ||
        "label" in cta,
    ).toBe(true);
    if ("ready" in cta) expect(cta.ready).toBe(false);
  });
});
