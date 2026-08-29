import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("home welcome + quit factory orientation", () => {
  it("first-hour tip names Living Device and defers demand/Make Chip calmly", () => {
    expect(t("home.welcomeTipGoal", "en")).toMatch(/Living Device|place|predict/i);
    expect(t("home.welcomeTipBlurb", "en")).toMatch(/First light|LED|Demand Dial|Make Chip/i);
    expect(t("home.welcomeTipBlurb", "pt-BR")).toMatch(
      /Primeira luz|Dispositivo Vivo|Make Chip|demanda/i,
    );
    expect(t("home.welcomeTipBlurb", "en")).toMatch(/Support FAQ|#support/i);
    expect(t("quit.tipGoal", "en")).toMatch(/chip|device/i);
    expect(t("quit.tipBlurb", "en")).toMatch(/sealed chips|backup/i);
    expect(t("settings.studioTipBlurb", "en")).toMatch(/Make Chip/i);
  });
});
