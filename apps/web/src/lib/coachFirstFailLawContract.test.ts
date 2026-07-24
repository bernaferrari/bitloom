import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "coach.andBuild",
  "coach.halfAdd",
  "coach.muxDrop",
  "coach.blinkNot",
  "coach.placeNot",
  "coach.regHold",
  "coach.timingDelay",
  "coach.plaMajority",
  "coach.mutexMultiHot",
  "coach.rippleAdd",
  "coach.aluWidth",
  "coach.buildFirst",
  "coach.budgetBroke",
  "coach.labelPins",
  "coach.muxSelect",
  "coach.codeAnd",
  "coach.setupHold",
  "coach.handshake",
  "coach.cmosNand",
  "coach.rv32iBuild",
  "coach.genericFail",
  "coach.failVectorTip",
  "coach.placeSeed",
  "coach.gate1Boss",
  "coach.blinkBackward",
  "coach.fullAdd",
  "coach.rule.addStamp",
  "coach.widthTitle",
  "coach.widthBody",
] as const;

describe("first-fail coaches lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: before the fix step", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en, key).toMatch(/Living Device/);
      expect(pt, key).toMatch(/Dispositivo Vivo/);
      // calm PT wire phrasing
      expect(pt, key).not.toMatch(/W pino/);
      expect(pt, key).not.toMatch(/\bI\/O\b/);
      expect(pt, key).not.toMatch(/\bem Gates\b/);
    }
    expect(t("coach.andBuild", "pt-BR")).toMatch(/placa|pino a pino|atalho W/i);
    expect(t("coach.halfAdd", "pt-BR")).toMatch(/vai-um|Carry/i);
    expect(t("coach.rv32iBuild", "pt-BR")).toMatch(/banco de regs|lab central/i);
  });
});
