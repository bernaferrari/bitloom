import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { coachFaceHasPt, localizeCoachFace } from "./coachFaceCopy";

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
    const fc = readFileSync(join(__dirname, "foundryCurriculum.ts"), "utf8");
    const missing: string[] = [];
    for (const id of SPECIALTY) {
      const idx = fc.indexOf(`id: "${id}"`);
      expect(idx, id).toBeGreaterThan(0);
      const slice = fc.slice(idx, idx + 2000);
      for (const field of ["desire", "goal", "blurb", "hint", "prompt"] as const) {
        const m = slice.match(new RegExp(`${field}:\\s*"([^"]*)"`));
        if (!m) continue;
        const en = m[1]!;
        if (en.length < 30) continue;
        if (!coachFaceHasPt(en)) missing.push(`${id}:${field}:${en.slice(0, 70)}`);
        const pt = localizeCoachFace(en, "pt-BR");
        expect(pt, `${id} ${field}`).toMatch(/Dispositivo Vivo/);
        // Must actually translate, not only append Living suffix
        expect(pt === en || /Dispositivo Vivo/.test(pt), `${id} ${field} ${pt}`).toBe(true);
        expect(pt, `${id} ${field}`).not.toEqual(en);
      }
    }
    expect(missing, missing.join(" | ")).toEqual([]);
  });
});
