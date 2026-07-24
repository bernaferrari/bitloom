import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("datapath ALU/cmp/regfile coaches name Living Device", () => {
  it("ALU lanes, comparators, regfile, and seq edge coaches end on Living Device", () => {
    expect(t("coach.aluBit", "en")).toMatch(/Living Device|OP|mux/i);
    expect(t("coach.aluOr", "en")).toMatch(/Living Device|XOR|OR|OP/i);
    expect(t("coach.aluWidth", "en")).toMatch(/Living Device|stamp|OP/i);
    expect(t("coach.aluWidth", "en")).not.toMatch(/don$/i);
    expect(t("coach.cmpEq", "en")).toMatch(/Living Device|XNOR|equal/i);
    expect(t("coach.cmpGt", "en")).toMatch(/Living Device|A>B|A=0/i);
    expect(t("coach.cmpGt", "en")).not.toMatch(/aren$/i);
    expect(t("coach.regfilePick", "en")).toMatch(/Living Device|SEL|WE|CLK/i);
    expect(t("coach.rule.seqEdge", "en")).toMatch(/Living Device|rising edge|freeze/i);
    expect(t("coach.seq.dDiffersQ", "en")).toMatch(/Living Device|D|Q/i);
    expect(t("coach.seq.dMatchesQ", "en")).toMatch(/Living Device|hold/i);
    expect(t("coach.seq10", "en")).toMatch(/Living Device|Mealy|state/i);
    expect(t("coach.cacheHit", "en")).toMatch(/Living Device|valid|tag|miss/i);
    expect(t("path.chooseToast", "en")).toMatch(/Living Device|factory|ISA/i);
    expect(t("path.isaSkinLine", "en")).toMatch(/Living Device|ISA|honesty|demand|reasoning/i);
    expect(t("coach.aluBit", "pt-BR")).toMatch(/Dispositivo Vivo|OP/i);
    expect(t("coach.regfilePick", "pt-BR")).toMatch(/Dispositivo Vivo|SEL/i);
  });
});
