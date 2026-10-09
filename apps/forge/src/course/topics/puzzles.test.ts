import { describe, expect, it } from "vitest";
import { grade, stars } from "../../beta/lab";
import { PUZZLES } from "./puzzles";

describe("BetaLab puzzles", () => {
  for (const p of PUZZLES) {
    it(`${p.id}: reference solution passes with ≥2 stars, starter fails`, () => {
      const g = grade(p.reference, p);
      expect(g.program.errors).toEqual([]);
      expect(g.results.filter((r) => !r.ok)).toEqual([]);
      expect(g.pass).toBe(true);
      expect(stars(g, p), `${p.id}: size ${g.size}/${p.par.size}, cycles ${g.cycles}/${p.par.cycles}`).toBeGreaterThanOrEqual(2);
      const s = grade(p.starter, p);
      expect(s.program.errors).toEqual([]);
      expect(s.pass).toBe(false);
    });
  }
});
