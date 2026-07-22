import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";
import { missionCheckMessageCopy } from "./missionCheckCopy";

describe("coach face single-cycle / Next-PC / stall-source PT", () => {
  it("labels avoid bare single-cycle Next-PC stall", () => {
    expect(localizeCoachFace("Mux Next-PC", "pt-BR")).toMatch(/Próx\.-PC|Prox\.-PC/i);
    expect(localizeCoachFace("Mux Next-PC", "pt-BR")).not.toMatch(/Next-PC/i);
    expect(localizeCoachFace("RV32I single-cycle", "pt-BR")).toMatch(/ciclo único/i);
    expect(localizeCoachFace("RV32I single-cycle", "pt-BR")).not.toMatch(/single-cycle/i);
    expect(
      localizeCoachFace(
        "Single-cycle still has five jobs — they just share one clock.",
        "pt-BR",
      ),
    ).toMatch(/ciclo único/i);
    expect(
      localizeCoachFace(
        "Attack the biggest stall source first (profile the pipe).",
        "pt-BR",
      ).toLowerCase(),
    ).toMatch(/pausa/);
    expect(
      localizeCoachFace(
        "Attack the biggest stall source first (profile the pipe).",
        "pt-BR",
      ).toLowerCase(),
    ).not.toMatch(/fonte de stall/);
    const labeled = missionCheckMessageCopy(
      "Single-cycle RV datapath labeled + Core lab green",
      "pt-BR",
    );
    expect(labeled.toLowerCase()).toMatch(/ciclo único|caminho de dados/);
    expect(labeled.toLowerCase()).not.toMatch(/single-cycle/);
    expect(labeled).toMatch(/Lab central/);
  });
});
