import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "fail.predictTipBlurb",
  "fail.rebuild",
  "fail.openQuestLock",
  "fail.predictNext",
  "why.empty",
  "why.unknown",
  "why.fallbackNoProbe",
  "toast.ioReady",
  "toast.stageStartBeat",
  "coach.placeStarter",
  "coach.applyLabSeed",
] as const;

describe("fail/why/toast coaches lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for predict/rebuild/why tips", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("fail.openQuestLock", "pt-BR")).toMatch(/Missão/i);
    expect(t("fail.openQuestLock", "pt-BR")).not.toMatch(/\bQuest\b/);
    expect(t("coach.applyLabSeed", "pt-BR")).toMatch(/placa inicial/i);
    expect(t("coach.applyLabSeed", "pt-BR")).not.toMatch(/\bseed\b/i);
    expect(t("toast.ioReady", "pt-BR")).toMatch(/E\/S/);
    expect(t("toast.ioReady", "pt-BR")).not.toMatch(/\bI\/O\b/);
  });
});
