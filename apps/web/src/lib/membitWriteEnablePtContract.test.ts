import { describe, expect, it } from "vitest";
import { buildMembitSnap } from "./membitCoach";
import { buildSetupHoldSnap } from "./setupHoldCoach";
import { localizeCoachFace } from "./coachFaceCopy";

describe("membit write-enable PT", () => {
  it("title and blurbs avoid bare write-enable/posedge loanwords", () => {
    const load = buildMembitSnap({ we: 1, din: 1, q: 0, locale: "pt-BR" });
    expect(load.title.toLowerCase()).toMatch(/habilita/);
    expect(load.title.toLowerCase()).not.toMatch(/write-enable/);
    expect(load.blurb.toLowerCase()).toMatch(/borda de subida/);
    expect(load.blurb.toLowerCase()).not.toMatch(/posedge/);
    expect(localizeCoachFace(load.title, "pt-BR").toLowerCase()).toMatch(/habilita/);

    const hold = buildMembitSnap({ we: 0, din: 1, q: 1, locale: "pt-BR" });
    expect(hold.blurb.toLowerCase()).toMatch(/segura|recircula|borda de subida/);
    expect(hold.blurb.toLowerCase()).not.toMatch(/posedge/);

    const en = buildMembitSnap({ we: 1, din: 0, q: 0, locale: "en" });
    expect(en.title).toMatch(/Write-enable/i);
    expect(en.blurb).toMatch(/posedge/i);
  });

  it("setup/hold and ring/counter avoid bare posedge in pt-BR takeaways", () => {
    const edge = buildSetupHoldSnap("at_edge", "pt-BR");
    expect(edge.takeaway.toLowerCase()).toMatch(/borda de subida|amostra/);
    expect(edge.takeaway.toLowerCase()).not.toMatch(/\bposedge\b/);
  });
});
