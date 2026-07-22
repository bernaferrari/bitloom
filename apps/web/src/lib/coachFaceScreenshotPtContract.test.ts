import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";
import { missionCheckMessageCopy } from "./missionCheckCopy";

describe("coachFace screenshot + RF hold path PT", () => {
  it("core lab face uses captura de tela grammar", () => {
    const en =
      "Core Lab runs a tiny RV32I subset — proof is register state, not a screenshot.";
    const pt = localizeCoachFace(en, "pt-BR");
    expect(pt.toLowerCase()).toMatch(/captura de tela/);
    expect(pt.toLowerCase()).not.toMatch(/screenshot/);
    expect(pt.toLowerCase()).toMatch(/não uma captura/);
    // identity path if already PT-ish
    const id = localizeCoachFace(
      "Lab central roda um subconjunto minúsculo de RV32I — a prova é o estado dos regs, não uma captura de tela.",
      "pt-BR",
    );
    expect(id.toLowerCase()).toMatch(/captura de tela/);
    expect(id.toLowerCase()).not.toMatch(/screenshot/);
  });

  it("multi-hot SAFE face + RF wire message", () => {
    const face = localizeCoachFace(
      "SAFE=0 · multi-hot — two greens class bug; catch with mutex logic.",
      "pt-BR",
    );
    expect(face.toLowerCase()).toMatch(/mutex|multi-hot|verdes/);
    expect(face.toLowerCase()).not.toMatch(/class bug/);
    const rf = missionCheckMessageCopy(
      "Wire the RF: WE×SEL decode into each r*, hold path, MUX tree → Q (≥12 nets)",
      "pt-BR",
    );
    expect(rf.toLowerCase()).toMatch(/caminho de hold|hold/);
    expect(rf.toLowerCase()).not.toMatch(/path de hold/);
    expect(rf.toLowerCase()).toMatch(/redes|nets/);
  });
});
