import { describe, expect, it } from "vitest";
import { buildBranchPcSnap } from "./branchPcCoach";
import { localizeCoachFace } from "./coachFaceCopy";
import { buildPathSynthSnap } from "./pathSynthCoach";

describe("branch fall-through + load-use model PT", () => {
  it("not-taken blurb avoids bare fall-through loanword", () => {
    const snap = buildBranchPcSnap({ pc: 0, tgt: 16, taken: false, locale: "pt-BR" });
    expect(snap.formula.toLowerCase()).toMatch(/queda sequencial/);
    expect(snap.formula.toLowerCase()).not.toMatch(/fall-through/);
    expect(snap.blurb.toLowerCase()).toMatch(/queda sequencial|sequencial/);
    expect(snap.blurb.toLowerCase()).not.toMatch(/fall-through/);
    expect(
      localizeCoachFace(
        "Sequential fetch — same idea as RV fall-through until a taken branch.",
        "pt-BR",
      ).toLowerCase(),
    ).not.toMatch(/fall-through/);
  });

  it("pathSynth load-use EN model face is PT", () => {
    const en = buildPathSynthSnap("load_use", "en");
    const face = localizeCoachFace(en.model, "pt-BR");
    expect(face.toLowerCase()).toMatch(/dado do load|encaminhamento|pausa|bolha/);
    expect(face).not.toMatch(/^Load data isn/);
    const pt = buildPathSynthSnap("load_use", "pt-BR");
    expect(pt.model.toLowerCase()).toMatch(/encaminhamento/);
    expect(localizeCoachFace(pt.model, "pt-BR")).toMatch(
      /Dispositivo Vivo|encaminhamento|bolha|pausa/i,
    );
  });
});
