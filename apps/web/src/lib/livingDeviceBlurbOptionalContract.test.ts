import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Living Device blurb + certified home avoid must-grow FOMO", () => {
  it("device blurb is optional demand honesty EN+pt-BR", () => {
    for (const loc of ["en", "pt-BR"] as const) {
      const b = t("living.deviceBlurb", loc);
      expect(b).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(b.toLowerCase()).toMatch(/optional|opcional|fomo|honest/);
      expect(b.toLowerCase()).not.toMatch(/\bmust make chip\b|\bprecisar de make chip\b/);
      expect(t("home.certified", loc)).toMatch(
        /Living Device|Dispositivo Vivo|Support FAQ|Suporte/i,
      );
      expect(t("home.certified", loc).toLowerCase()).not.toMatch(/keep growing|continue crescendo/);
    }
  });
});
