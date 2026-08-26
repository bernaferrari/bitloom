import { describe, expect, it } from "vitest";
import { coachFaceHasPt, localizeCoachFace } from "./coachFaceCopy";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";

const SPECIALTY = [
  "sf.tri-state",
  "sf.open-drain",
  "sf.static-hazard",
  "sf.static-0-hazard",
  "sf.dynamic-hazard",
  "sf.mealy-moore",
  "sf.noise-fanout",
  "sf.branch-predict",
] as const;

describe("specialty elective coach faces have pt-BR overlays", () => {
  it("foundry desire/goal/blurb/hint/prompt localize with Dispositivo Vivo", () => {
    const missing: string[] = [];
    for (const id of SPECIALTY) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      expect(cap, id).toBeTruthy();
      for (const field of ["desire", "goal", "blurb", "hint"] as const) {
        const en = cap?.[field];
        if (typeof en !== "string" || en.length < 30) continue;
        if (!coachFaceHasPt(en)) missing.push(`${id}:${field}:${en.slice(0, 70)}`);
        const pt = localizeCoachFace(en, "pt-BR");
        expect(pt, `${id} ${field}`).toMatch(/Dispositivo Vivo/);
        expect(pt === en || /Dispositivo Vivo/.test(pt), `${id} ${field} ${pt}`).toBe(true);
        expect(pt, `${id} ${field}`).not.toEqual(en);
      }
    }
    expect(missing, missing.join(" | ")).toEqual([]);
  });
});
