import { describe, expect, it } from "vitest";
import { buildCpiSnap } from "./cpiCoach";
import { localizeCoachFace } from "./coachFaceCopy";

describe("CPI coach PT blurbs", () => {
  it("avoids bare hazards/fill/drain/stalls loanwords in pt-BR", () => {
    const ideal = buildCpiSnap("ideal", "pt-BR");
    expect(ideal.blurb.toLowerCase()).toMatch(/riscos|sem /);
    expect(ideal.blurb.toLowerCase()).not.toMatch(/\bhazards\b/);
    expect(ideal.blurb.toLowerCase()).not.toMatch(/fill\/drain/);
    expect(ideal.blurb.toLowerCase()).toMatch(/enchimento|esvaziamento|pipe cheio/);

    const load = buildCpiSnap("load_use", "pt-BR");
    expect(load.blurb.toLowerCase()).toMatch(/pausas|bolha/);
    expect(load.blurb.toLowerCase()).not.toMatch(/\bstalls\b/);
    expect(load.mitigation.toLowerCase()).toMatch(/encaminhamento|interlock/);

    const mixed = buildCpiSnap("mixed", "pt-BR");
    expect(mixed.blurb.toLowerCase()).toMatch(/riscos somam|pausas\/insts/);
    expect(mixed.blurb.toLowerCase()).not.toMatch(/\bhazards\b/);
    expect(mixed.mitigation.toLowerCase()).toMatch(/pausa|perfil/);
    expect(mixed.mitigation.toLowerCase()).not.toMatch(/fonte de stall/);

    // face path for EN strings still calm
    expect(
      localizeCoachFace(
        "Attack the biggest stall source first (profile the pipe).",
        "pt-BR",
      ).toLowerCase(),
    ).toMatch(/pausa/);
  });
});
