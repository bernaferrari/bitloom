import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "coach.cmpEq",
  "coach.cmosInv",
  "coach.shiftReg",
  "coach.orStatic",
  "coach.voltage",
  "coach.fsmDoor",
  "coach.counter",
  "coach.srLatch",
  "coach.edgeRise",
  "coach.aluOr",
  "coach.branchPc",
  "coach.memBit",
  "coach.ring3",
  "coach.gray2",
  "coach.rvExplain",
  "coach.seqTitle",
  "coach.seqBody",
  "coach.rule.seqEdge",
  "coach.twoFlopSync",
  "coach.dFfEdge",
] as const;

describe("lab coaches lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for sequential/combinational lab coaches", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("coach.branchPc", "pt-BR")).toMatch(/Próx\.-PC|próximo PC/i);
    expect(t("coach.rvExplain", "pt-BR")).toMatch(/banco de regs|banco de registradores/i);
    expect(t("coach.orStatic", "en")).toMatch(/dark on purpose|Living Device/i);
  });
});
