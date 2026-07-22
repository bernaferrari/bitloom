import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";
import { coachToastCopy } from "./coachToastCopy";
import { missionCheckMessageCopy } from "./missionCheckCopy";

describe("write-enable / live values / GT check PT", () => {
  it("write-enable bit face + JK hold verbs", () => {
    const we = localizeCoachFace("Write-enable bit", "pt-BR");
    expect(we.toLowerCase()).toMatch(/habilitação de escrita/);
    expect(we.toLowerCase()).not.toMatch(/write-enable/);
    const jk = localizeCoachFace(
      "JK on posedge via D=(J∧¬Q)∨(¬K∧Q) — hold/set/reset/toggle in one cell.",
      "pt-BR",
    );
    expect(jk.toLowerCase()).toMatch(/segurar\/setar\/resetar\/alternar|borda de subida/);
    expect(jk.toLowerCase()).not.toMatch(/hold\/set\/reset\/toggle/);
  });

  it("live values toast + GT structure message", () => {
    const live = coachToastCopy("Live values on", "pt-BR");
    expect(live.toLowerCase()).toMatch(/valores ao vivo/);
    expect(live.toLowerCase()).not.toMatch(/live values/);
    const unknown = coachToastCopy("Unknown starter seed", "pt-BR");
    expect(unknown.toLowerCase()).toMatch(/semente inicial desconhecida|desconhecida/);
    expect(unknown.toLowerCase()).not.toMatch(/unknown starter/);
    const gt = missionCheckMessageCopy("GT needs NOT+AND: Y = A AND NOT B", "pt-BR");
    expect(gt).toMatch(/Comparador GT|GT precisa/);
    expect(gt).toMatch(/NOT\+AND/);
  });
});
