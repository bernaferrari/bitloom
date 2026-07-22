import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("exam/privacy/cloud tips point at Support FAQ", () => {
  it("keeps fail-as-map and local-first backup language in EN + pt-BR", () => {
    for (const key of ["home.examTip", "settings.privacyTip", "settings.cloud"] as const) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en).toMatch(/Support FAQ/i);
      expect(pt).toMatch(/Suporte/i);
      expect(pt).not.toBe(en);
    }
    expect(t("home.examTip", "en").toLowerCase()).toMatch(/fail|map|retrieval|retry/);
    expect(t("settings.cloud", "en").toLowerCase()).toMatch(/local|backup|cloud/);
  });
});
