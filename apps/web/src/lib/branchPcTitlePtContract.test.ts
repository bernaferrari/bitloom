import { describe, expect, it } from "vitest";
import { buildBranchPcSnap } from "./branchPcCoach";
import { buildMembitSnap } from "./membitCoach";
import { localizeCoachFace } from "./coachFaceCopy";

describe("branch PC title + membit overwrite PT", () => {
  it("branch title is Mux de Próx.-PC", () => {
    const snap = buildBranchPcSnap({ pc: 0, tgt: 16, taken: true, locale: "pt-BR" });
    expect(snap.title).toMatch(/Próx\.-PC|Prox\.-PC/i);
    expect(snap.title).not.toMatch(/Next-PC/i);
    expect(localizeCoachFace("Mux Next-PC", "pt-BR")).toMatch(/Próx\.-PC|Prox\.-PC/i);
    expect(localizeCoachFace("Mux Next-PC", "pt-BR")).not.toMatch(/Next-PC/i);
    expect(localizeCoachFace(snap.title, "pt-BR")).toMatch(/Próx\.-PC|Prox\.-PC/i);
    const en = buildBranchPcSnap({ pc: 0, tgt: 16, taken: false, locale: "en" });
    expect(en.title).toMatch(/Next-PC/i);
  });

  it("membit PT load blurb uses sobrescreve not overwrite", () => {
    const load = buildMembitSnap({ we: 1, din: 1, q: 0, locale: "pt-BR" });
    expect(load.blurb.toLowerCase()).toMatch(/sobrescreve|carrega/);
    expect(load.blurb.toLowerCase()).not.toMatch(/overwrite/);
    const en = buildMembitSnap({ we: 1, din: 0, q: 0, locale: "en" });
    expect(en.blurb).toMatch(/overwrite/i);
  });
});
