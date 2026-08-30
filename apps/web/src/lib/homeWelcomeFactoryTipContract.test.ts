import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("home welcome + quit factory orientation", () => {
  it("first-hour tip names board and defers demand/Make Chip calmly", () => {
    expect(t("home.welcomeTipGoal", "en")).toMatch(/board|place|predict/i);
    expect(t("home.welcomeTipBlurb", "en")).toMatch(/First light|LED|Demand Dial|Make Chip/i);
    expect(t("home.welcomeTipBlurb", "pt-BR")).toMatch(/Primeira luz|placa|Make Chip|demanda/i);
    expect(t("home.welcomeTipSupport", "en")).toMatch(/^Open .+help/i);
    expect(t("quit.tipGoal", "en")).toMatch(/chip|device/i);
    expect(t("quit.tipBlurb", "en")).toMatch(/sealed chips|backup/i);
    expect(t("settings.studioTipBlurb", "en")).toMatch(/Make Chip/i);
  });
});
