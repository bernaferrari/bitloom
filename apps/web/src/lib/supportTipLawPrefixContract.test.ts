import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "home.delayedTipSupport",
  "mission.ownershipSupport",
  "status.openSupportFaq",
  "rail.pathDelayedSupport",
  "status.openSupportBeforeReset",
  "exam.delayedSupport",
  "ach.toastSupport",
  "ach.savedLocal",
] as const;

describe("remaining Support FAQ pointer tips lead with Law/Lei", () => {
  it("EN Law: and PT Lei: with Living Device self-rescue honesty", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.openSupportBeforeReset", "en")).toMatch(/softlock|wiping progress/i);
    expect(t("mission.ownershipSupport", "en")).toMatch(/ownership frontier|seal/i);
    expect(t("status.openSupportFaq", "pt-BR")).toMatch(/facilitador|auto-resgate|Suporte/i);
  });
});
