import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "toast.stageGateSupport",
  "status.edgeStepSupport",
  "toast.nextUnlockSupport",
  "toast.pathChoiceSupport",
  "status.failWaveSupport",
  "status.pocketSupport",
  "dock.clearedSupport",
  "status.wallMeterSupport",
  "status.foundryInvSupport",
  "status.blueprintNeedConcepts",
  "status.upToParent",
] as const;

describe("support pointer toasts lead with Law/Lei", () => {
  it("EN Law: and PT Lei: with Living Device / Dispositivo Vivo", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("toast.pathChoiceSupport", "en")).toMatch(/path choice is depth|not a wall/i);
    expect(t("status.wallMeterSupport", "en")).toMatch(/Make Chip/);
    expect(t("status.blueprintNeedConcepts", "en")).toMatch(/\{list\}/);
  });
});
