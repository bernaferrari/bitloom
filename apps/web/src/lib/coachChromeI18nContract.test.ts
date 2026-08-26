import { describe, expect, it } from "vitest";
import { coachTitleLabel, coachCtaLabel } from "./coachCta";
import { t, setLocale } from "./i18n";

describe("first-hour coach chrome i18n", () => {
  it("titles and steps are localized helpers", () => {
    expect(coachTitleLabel("sf.blink", "en")).toMatch(/Place NOT|LED/i);
    expect(coachTitleLabel("sf.blink", "pt-BR")).toMatch(/NOT|LED|Coloque/i);
    expect(coachCtaLabel("sf.blink", "pt-BR")).toMatch(/Monte|luz/i);
    setLocale("pt-BR");
    expect(t("coach.stepTest")).toMatch(/Testar|estrutura/i);
  });
});
