import { describe, expect, it } from "vitest";
import { buildCpiSnap } from "./cpiCoach";
import { localizeCoachFace } from "./coachFaceCopy";

describe("CPI mispredict title PT", () => {
  it("uses erro de predição not bare mispredict", () => {
    const snap = buildCpiSnap("branch_mispred", "pt-BR");
    expect(snap.title.toLowerCase()).toMatch(/predi[cç]|erro/);
    expect(snap.title.toLowerCase()).not.toMatch(/\bmispredict\b/);
    expect(snap.blurb.toLowerCase()).toMatch(/predi|cpi|penal/);
    expect(snap.blurb.toLowerCase()).not.toMatch(/\bmispredict\b/);
    expect(localizeCoachFace("Branch mispredict", "pt-BR").toLowerCase()).toMatch(
      /erro de predi|predi/,
    );
    expect(localizeCoachFace("Branch mispredict", "pt-BR").toLowerCase()).not.toMatch(
      /\bmispredict\b/,
    );
  });
});
