import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("first glow + demand + path choice keep Living Device factory story", () => {
  it("LED halo is Deck-readable and demand/path chrome name Living Device", () => {
    expect(t("living.coachFirstGlowGoal", "en")).toMatch(/Living Device|First glow/i);
    expect(t("living.coachFirstGlowBlurb", "en")).toMatch(/Living Device|Make Chip|demand|LED/i);
    expect(t("living.demandRaise", "en")).toMatch(/Living Device|demand|socket/i);
    expect(t("living.demandRaiseAria", "en")).toMatch(/Living Device|demand/i);
    expect(t("toast.pathChoiceGoal", "en")).toMatch(/Living Device|factory|Cert|Support FAQ/i);
    expect(t("toast.pathChoiceBlurb", "en")).toMatch(/Living Device|Logic craft|Support FAQ/i);
    expect(t("living.coachFirstGlowGoal", "pt-BR")).toMatch(/Dispositivo Vivo|luz/i);
    expect(t("living.demandRaise", "pt-BR")).toMatch(/Dispositivo Vivo|demanda/i);
    expect(t("toast.pathChoiceGoal", "pt-BR")).toMatch(/Dispositivo Vivo|f[aá]brica|Cert|Suporte/i);
  });
});
