import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("crash/backup/fail/offline tips point at Support FAQ", () => {
  it("covers studio/home crash, backup, generic fail, offline, delayed, pass", () => {
    for (const key of [
      "studio.crashBody",
      "home.backupBlurb",
      "coach.genericFail",
      "banner.offlineTip",
      "settings.studioTipBlurb",
      "exam.delayedTipBlurb",
      "exam.resultPassBlurb",
    ] as const) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en).toMatch(/Support FAQ/i);
      expect(pt).toMatch(/Suporte/i);
      expect(pt).not.toBe(en);
    }
    expect(t("studio.crashBody", "en")).toMatch(/\{msg\}/);
    expect(t("home.crashBody", "en")).toMatch(/\{msg\}/);
    expect(t("home.crashBody", "en")).toMatch(/local circuits|saved/i);
    expect(t("home.crashTipSupport", "en")).toMatch(/^Open /);
  });
});
