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
  "sf.blink",
  "sf.reg-hold",
  "sf.fsm-toggle",
  "sf.sr-nor",
  "sf.edge-rise",
  "sf.counter2",
  "sf.jk-ff",
  "sf.dec24",
  "sf.cmp-gt",
  "sf.pri-enc",
  "sf.seq-10",
  "sf.mem-bit",
  "sf.pla-sop",
  "sf.mutex-light",
  "sf.meta-sync",
  "sf.cmos-nand",
] as const;

describe("spine scaffold hints lead with the boolean/timing law", () => {
  it("EN Law: and PT Lei: before placement steps on core spine", () => {
    for (const id of LAW_IDS) {
      const m = missionById(id)!;
      const en = buildScaffoldHint(m);
      expect(en.length, id).toBeGreaterThan(12);
      expect(en, id).toMatch(/^Law:/);
      const pt = scaffoldHintCopy(id, "pt-BR", en);
      expect(pt, id).toMatch(/^Lei:/);
      expect(scaffoldHintCopy(id, "en", en), id).toMatch(/Living Device/);
    }
  });
});
