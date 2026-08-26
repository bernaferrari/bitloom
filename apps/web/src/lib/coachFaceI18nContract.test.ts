import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";

describe("coach face dock coverage", () => {
  it("mutex/edge/branch/CMOS faces stay covered in PT map", () => {
    for (const f of [
      "Both request — A still wins",
      "A rose while Q=0 — Y should pulse",
      "Taken — NEXT must equal TGT",
      "WE=0 · Din ignored — next edge holds Q",
      "Vin low → pMOS ON, nMOS OFF → pull-up to VDD. Y driven valid 1.",
      "Hold is a short post-edge window, not 'D frozen for the whole high'.",
      "Setup asks: is D final *before* the sampling edge?",
      "Yellow → Red. Never two greens — illegal codes avoided.",
    ]) {
      const pt = localizeCoachFace(f, "pt-BR");
      expect(pt, f).not.toBe(f);
    }
  });
});
