import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("settings mute/backup honesty for exam + local-first", () => {
  it("mute keeps Living Device proof; backup denies cloud save", () => {
    for (const loc of ["en", "pt-BR"] as const) {
      expect(t("settings.mute", loc)).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(t("settings.mute", loc).toLowerCase()).toMatch(
        /library|biblioteca|exam|prova|mute|silen/,
      );
      expect(t("settings.backupTipBlurb", loc)).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(t("settings.backupTipBlurb", loc).toLowerCase()).toMatch(
        /no cloud|não há save na nuvem|ainda não há|no cloud save/,
      );
      expect(t("settings.backupTipBlurb", loc)).toMatch(/Support FAQ|Suporte/i);
      expect(t("settings.reduceMotion", loc)).toMatch(/Living Device|Dispositivo Vivo/i);
    }
    expect(t("settings.mute", "en")).not.toBe(t("settings.mute", "pt-BR"));
  });
});
