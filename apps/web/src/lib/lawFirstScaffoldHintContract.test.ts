import { describe, expect, it } from "vitest";
import { buildScaffoldHint, missionById } from "./missions";
import { scaffoldHintCopy } from "./missionCopy";

const LAW_IDS = [
  "sf.and",
  "sf.mux21",
  "sf.half-add",
  "sf.full-add",
  "sf.cmp-eq",
  "sf.alu-or",
] as const;

describe("early spine scaffold hints lead with the boolean law", () => {
  it("EN Law: and PT Lei: before placement steps", () => {
    for (const id of LAW_IDS) {
      const m = missionById(id)!;
      const en = buildScaffoldHint(m);
      expect(en, id).toMatch(/^Law:/);
      expect(en, id).toMatch(/Y\s*=|Sum=/);
      const pt = scaffoldHintCopy(id, "pt-BR", en);
      expect(pt, id).toMatch(/^Lei:/);
      expect(pt, id).toMatch(/Y\s*=|Soma=/);
      // Living Device honesty via scaffoldHintCopy wrapper
      expect(scaffoldHintCopy(id, "en", en), id).toMatch(/Living Device/);
    }
  });
});
