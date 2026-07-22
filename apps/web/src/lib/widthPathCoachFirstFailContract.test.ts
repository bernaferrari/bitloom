import { describe, expect, it } from "vitest";
import { coachFirstFailKey, type MissionCheck } from "./missions";
import { t } from "./i18n";

const fail = { ok: false, message: "structure mismatch" } as MissionCheck;

describe("width/path first-fail coaches", () => {
  it("routes ALU/add/regfile/RV/meta/PLA/K-map fails", () => {
    expect(coachFirstFailKey(fail, { id: "sf.alu-w4" } as any)).toBe("coach.aluWidth");
    expect(coachFirstFailKey(fail, { id: "sf.alu-w8" } as any)).toBe("coach.aluWidth");
    expect(coachFirstFailKey(fail, { id: "sf.add-w4" } as any)).toBe("coach.rippleAdd");
    expect(coachFirstFailKey(fail, { id: "sf.add2" } as any)).toBe("coach.rippleAdd");
    expect(coachFirstFailKey(fail, { id: "sf.reg-w4" } as any)).toBe("coach.regfilePick");
    expect(coachFirstFailKey(fail, { id: "sf.regfile2" } as any)).toBe("coach.regfilePick");
    expect(coachFirstFailKey(fail, { id: "sf.rv32i-build" } as any)).toBe("coach.rv32iBuild");
    expect(coachFirstFailKey(fail, { id: "sf.meta-sync" } as any)).toBe("coach.metaSync");
    expect(coachFirstFailKey(fail, { id: "sf.pla-sop" } as any)).toBe("coach.plaMajority");
    expect(coachFirstFailKey(fail, { id: "sf.kmap2" } as any)).toBe("coach.kmapOr");

    expect(t("coach.aluWidth", "pt-BR")).toMatch(/OP|slice|largura|bit/i);
    expect(t("coach.rippleAdd", "pt-BR")).toMatch(/Cout|Cin|CLA|ripple|vai-um/i);
    expect(t("coach.regfilePick", "pt-BR")).toMatch(/SEL|slot|WE/i);
    expect(t("coach.rv32iBuild", "pt-BR")).toMatch(/PC→IMEM|Lab central|eixo/i);
    expect(t("coach.metaSync", "pt-BR").toLowerCase()).toMatch(/metaest|dois flops|sync|mtbf/);
    expect(t("coach.plaMajority", "pt-BR")).toMatch(/SOP|AB∨AC∨BC|maioria/i);
    expect(t("coach.kmapOr", "pt-BR").toLowerCase()).toMatch(/k-map|agrup|retâng|retang/);
  });
});
