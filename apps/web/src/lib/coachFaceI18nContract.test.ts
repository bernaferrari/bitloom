import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { localizeCoachFace } from "./coachFaceCopy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const face = readFileSync(join(here, "coachFaceCopy.ts"), "utf8");

describe("coach face dock coverage", () => {
  it("dock routes status through localizeCoachFace helper", () => {
    expect(dock).toMatch(/const status = /);
    expect(dock).toMatch(/localizeCoachFace\(m, localeId\(\)\)/);
    // interactive toys still name teaching faces somewhere in dock or face map
    expect(face.length).toBeGreaterThan(5000);
  });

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
