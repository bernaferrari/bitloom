import { describe, expect, it } from "vitest";
import { coachFirstFailKey, type MissionCheck } from "./missions";
import { t } from "./i18n";

function fail(message = "structure mismatch"): MissionCheck {
  return { ok: false, message } as MissionCheck;
}

describe("cmos-nand / jk-ff / rv-explain first-fail coaches", () => {
  it("routes to specific coach keys with PT copy", () => {
    expect(coachFirstFailKey(fail(), { id: "sf.cmos-nand" } as any)).toBe("coach.cmosNand");
    expect(coachFirstFailKey(fail(), { id: "sf.jk-ff" } as any)).toBe("coach.jkFf");
    expect(coachFirstFailKey(fail(), { id: "sf.rv-explain" } as any)).toBe("coach.rvExplain");

    const nand = t("coach.cmosNand", "pt-BR");
    expect(nand.toLowerCase()).toMatch(/nmos|pmos|pull|série|serie|paralelo/);
    expect(nand).toMatch(/Y=0|A=B=1/);

    const jk = t("coach.jkFf", "pt-BR");
    expect(jk).toMatch(/hold|set|reset|toggle/);
    expect(jk).toMatch(/J∧¬Q|D=/);

    const rv = t("coach.rvExplain", "pt-BR");
    expect(rv).toMatch(/PC→IMEM|banco de registradores|regfile/i);
    expect(rv.toLowerCase()).toMatch(/borda|escreve/);
  });
});
