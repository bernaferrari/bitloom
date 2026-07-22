import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("spine/live-face/practice tips point at Support FAQ", () => {
  it("keeps Test-structure honesty and post-spine rescue", () => {
    for (const key of [
      "coach.liveFaceTip",
      "toast.spineComplete",
      "home.scaleUnlockBlurb",
      "home.certSpineBlurb",
      "home.sharedSpine",
      "path.unlockStage1",
      "quiz.practiceBlurb",
      "home.steamLiveBlurb",
      "studio.fsmPhotoBlurb",
      "settings.backupTipGoal",
      "settings.softlockTipGoal",
    ] as const) {
      expect(t(key, "en")).toMatch(/Support FAQ/i);
      expect(t(key, "pt-BR")).toMatch(/Suporte/i);
    }
    expect(t("coach.liveFaceTip", "en")).toMatch(/Test structure/i);
    expect(t("toast.spineComplete", "en").toLowerCase()).toMatch(/elective|free|endgame|spine/);
    // closed-book exam tip stays free of Support spam
    expect(t("exam.tipExamBlurb", "en")).not.toMatch(/Support FAQ/i);
  });
});
