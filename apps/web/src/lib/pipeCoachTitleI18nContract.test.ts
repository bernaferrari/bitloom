import { describe, expect, it } from "vitest";
import { buildPipeSnapshot } from "./pipeCoach";
import { buildCpiSnap } from "./cpiCoach";
import { localizeCoachFace } from "./coachFaceCopy";

describe("pipe + cpi coach titles i18n", () => {
  it("localizes hazard and CPI scenario titles under pt-BR", () => {
    const alu = buildPipeSnapshot("alu_raw", true, "pt-BR");
    expect(alu.title).toMatch(/RAW|ALU/i);
    expect(alu.title).not.toBe("ALU→ALU RAW");
    const br = buildPipeSnapshot("branch", false, "pt-BR");
    expect(br.title.toLowerCase()).toMatch(/controle|branch/);
    expect(br.title).not.toBe("Control / branch");
    const en = buildPipeSnapshot("branch", true, "en");
    expect(en.title).toBe("Control / branch");

    const cpi = buildCpiSnap("branch_mispred", "pt-BR");
    expect(cpi.title.toLowerCase()).toMatch(/predi|branch|erro/);
    expect(cpi.title).not.toBe("Branch mispredict");
    expect(buildCpiSnap("ideal", "pt-BR").title).toMatch(/ideal/i);

    expect(localizeCoachFace("Control / branch", "pt-BR")).toMatch(/controle/i);
    expect(localizeCoachFace("ALU→ALU RAW", "pt-BR")).toMatch(/RAW|ALU/i);
  });
});
