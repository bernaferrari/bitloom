import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

const STAGE_NEEDLE: Record<string, RegExp> = {
  boolean: /static discipline|four-state|Gate-2|Living Device/i,
  sequential: /one-hot|Gray|Gate-2|Living Device/i,
  width: /AMAT|cache|MESI|Gate-2|Living Device/i,
  structure: /AMAT|MESI|TLB|Gate-2|Living Device/i,
  rv32i_build: /AMAT|3C|TLB|Gate-2|Living Device/i,
  pipeline: /MESI|TLB|scoreboard|Gate-2|Living Device/i,
};

describe("stage memory Gate-2 foreshadow + deck/language/ai FAQ graft", () => {
  it("stages foreshadow memory/abstraction transfer; stranger FAQs name Gate-2 depth", () => {
    const by = Object.fromEntries(CURRICULUM_STAGES.map((s) => [s.id, s]));
    for (const [sid, re] of Object.entries(STAGE_NEEDLE)) {
      const st = by[sid];
      expect(st).toBeDefined();
      const text = st!.narrative + " " + st!.blurb;
      expect(text, sid).toMatch(/Living Device/);
      expect(text, sid).toMatch(re);
    }

    for (const id of ["deck", "language", "ai", "softlock", "logisim"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Law:/);
      expect(en, id).toMatch(/Gate-2|MESI|3C|TLB|ROB|ready\/valid/i);
      expect(pt, id).toMatch(/Gate-2|MESI|3C|TLB|ROB|ready\/valid/i);
      expect(en, id).toMatch(/Living Device|CMOS|hazard|Predict|Predict → Test|lamps/i);
    }
  });
});
