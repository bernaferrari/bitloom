import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const LAW_KEYS = [
  "status.fsmOpen",
  "status.fsmFailed",
  "status.pinValuesHidden",
  "status.noExplanation",
  "status.namedWire",
] as const;

const CHROME_KEYS = [
  "coach.illegal11",
  "coach.hold00",
  "coach.posedge",
  "coach.forceTaken",
  "coach.forceSample",
  "coach.forceMulti",
  "coach.force11",
  "coach.runCore",
  "coach.fail",
  "coach.sec.core",
  "coach.toggleWe",
  "coach.toggleDin",
  "coach.toggleValid",
  "coach.toggleReady",
  "coach.toggleAsync",
  "coach.nextPhase",
  "coach.nextScenario",
] as const;

describe("FSM/one-hot/handshake tips on Living Device", () => {
  it("status tips lead with Law/Lei; coach chrome stays short + Living Device", () => {
    for (const key of LAW_KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    for (const key of CHROME_KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
      expect(en.length, key).toBeLessThan(48);
    }
    expect(t("status.fsmOpen", "en")).toMatch(/state, input, next, output/i);
    expect(t("coach.illegal11", "en")).toMatch(/Illegal 11|one-hot|multi-hot/i);
    expect(t("coach.forceTaken", "pt-BR")).toMatch(/tomado/i);
    expect(t("coach.forceTaken", "pt-BR")).not.toMatch(/\btaken\b/i);
    expect(t("coach.fail", "pt-BR")).toMatch(/FALHOU/);
    expect(t("coach.toggleAsync", "pt-BR")).toMatch(/Alternar/i);
    expect(t("status.noExplanation", "pt-BR")).toMatch(/Por quê\?|Dispositivo Vivo/i);
  });
});
