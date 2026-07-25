import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const STAGES = [
  "boolean",
  "sequential",
  "width",
  "structure",
  "rv32i_build",
  "pipeline",
] as const;

describe("stage narratives: one Gate-2 catalog, not graft walls", () => {
  it("each spine stage keeps Living Device + electives + single Gate-2 catalog under length cap", () => {
    const src = readFileSync(join(__dirname, "curriculumStages.ts"), "utf8");
    for (const sid of STAGES) {
      const at = src.indexOf(`id: "${sid}"`);
      expect(at, sid).toBeGreaterThanOrEqual(0);
      const chunk = src.slice(at, at + 5000);
      const narr = chunk.match(/narrative:\s*"([^"]*)"/)?.[1] || "";
      const blurb = chunk.match(/blurb:\s*"([^"]*)"/)?.[1] || "";
      expect(narr, sid).toMatch(/Living Device/);
      expect(blurb, sid).toMatch(/Living Device|elective|Gate-2|MIT/i);
      // stranger: one catalog, not a wall of repeated "stay optional Gate-2" sentences
      const catalogs = (narr.match(/Gate-2 transfer catalog on Living Device/gi) || []).length;
      expect(catalogs, sid).toBe(1);
      const graftRepeats = (narr.match(/stay optional Gate-2/gi) || []).length;
      expect(graftRepeats, sid).toBe(0);
      expect(narr.length, sid).toBeLessThan(1600);
      expect(blurb.length, sid).toBeLessThan(320);
      expect(blurb, sid).toMatch(/^Law:/);
      // keep representative MIT transfer tokens visible for teaching honesty
      if (sid === "boolean") expect(narr).toMatch(/K-map|PLA|combinational|Gate-2/i);
      if (sid === "sequential") expect(narr).toMatch(/setup|hold|FSM|metastability|Gate-2/i);
      if (sid === "width") expect(narr).toMatch(/ALU|CLA|width|Gate-2/i);
      if (sid === "structure") expect(narr).toMatch(/datapath|memory|structure|Gate-2/i);
      if (sid === "rv32i_build") expect(narr).toMatch(/RV32I|decode|spine|Gate-2/i);
      if (sid === "pipeline") expect(narr).toMatch(/hazard|forward|stall|pipeline|Gate-2/i);
    }
  });
});
