import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.fourStateTip",
  "status.xzUnsettled",
  "status.assertPlaced",
  "status.assertAllOk",
  "status.assertFail",
  "status.predMismatch",
  "status.lockedFixBoard",
  "settings.softlockTipBlurb",
  "settings.privacyTip",
] as const;

describe("four-state/assert tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for X/Z honesty and assert high", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.fourStateTip", "en")).toMatch(/X=fight|Z=silence|0\/1/i);
    expect(t("status.assertFail", "en")).toMatch(/Why|expected high/i);
    expect(t("status.predMismatch", "en")).toMatch(/Forecast|Living Device/i);
    expect(t("settings.softlockTipBlurb", "pt-BR")).not.toMatch(/\bReset\b/);
    expect(t("settings.privacyTip", "pt-BR")).not.toMatch(/local-first/i);
  });
});
