import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("remix local-first + pause MIT loop", () => {
  it("remix copy states local-only Living Device proof", () => {
    for (const loc of ["en", "pt-BR"] as const) {
      expect(t("status.remixCopied", loc)).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(t("status.remixCopied", loc).toLowerCase()).toMatch(
        /local|no cloud|sem nuvem|device|aparelho/,
      );
      expect(t("share.copyRemix", loc).toLowerCase()).toMatch(/local|no cloud|sem nuvem|snapshot/);
    }
  });

  it("pause tip names Predict→test Make Chip MIT loop", () => {
    expect(t("pause.tipGoal", "en")).toMatch(/Predict|MIT|Make Chip/i);
    expect(t("pause.tipBlurb", "en")).toMatch(/Predict/i);
    expect(t("pause.tipBlurb", "en")).toMatch(/Support FAQ/i);
    expect(t("pause.tipGoal", "pt-BR")).toMatch(/Prever|MIT|Make Chip/i);
    expect(t("pause.tipBlurb", "pt-BR")).toMatch(/Preveja|Suporte/i);
  });

  it("delayed exam tip is mastery spacing not FOMO", () => {
    expect(t("exam.delayedTipBlurb", "en")).toMatch(/not FOMO|mastery|Living Device/i);
    expect(t("exam.delayedTipBlurb", "pt-BR")).toMatch(/FOMO|maestria|Dispositivo Vivo/i);
  });
});
