import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "home.supportBlurb",
  "home.certSpineBlurb",
  "path.unlockStage1",
  "analytics.tip",
  "banner.viewerTip",
  "toast.stageGateBlurb",
  "settings.softlock",
  "settings.softlockTipGoal",
  "status.resetProgressSoft",
  "settings.supportBlurb",
  "coach.boardEmpty",
  "menu.resetProgress",
] as const;

describe("softlock loanword pt-BR framing", () => {
  it("pairs softlock with trava on stranger-facing copy", () => {
    for (const key of KEYS) {
      const pt = t(key, "pt-BR");
      if (/softlock/i.test(pt)) {
        expect(pt.toLowerCase(), key).toMatch(/trava/);
      }
    }
    expect(t("menu.resetProgress", "en").toLowerCase()).toMatch(/softlock|help/);
    expect(t("settings.softlock", "pt-BR").toLowerCase()).toMatch(/trava\/softlock|softlock/);
  });
});
