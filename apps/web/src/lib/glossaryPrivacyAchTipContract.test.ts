import { describe, expect, it } from "vitest";
import { labCoachDockAllowed } from "./labCoachPolicy";
import { t } from "./i18n";

describe("glossary + privacy + achievements tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches glossary use, local privacy, mastery achievements", () => {
    expect(t("settings.privacyTip", "pt-BR")).not.toEqual(t("settings.privacyTip", "en"));
    expect(t("settings.achievementsTip", "pt-BR")).not.toEqual(t("settings.achievementsTip", "en"));
  });
});
