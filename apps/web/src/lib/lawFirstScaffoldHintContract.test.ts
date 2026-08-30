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
  "sf.rv-decode",
  "sf.regfile2",
  "sf.setup-hold",
  "sf.cache-hit",
  "sf.fp-order",
  "sf.add2",
  "sf.alu-w4",
  "sf.rv32i-sum",
] as const;

describe("spine scaffold hints preserve the boolean/timing/arch teaching task", () => {
  it("keeps localized circuit substance without exposing evidence markers", () => {
    for (const id of LAW_IDS) {
      const m = missionById(id);
      expect(m, id).toBeTruthy();
      const en = buildScaffoldHint(m!);
      expect(en.length, id).toBeGreaterThan(12);
      expect(en, id).toMatch(/^Law:/);
      const pt = scaffoldHintCopy(id, "pt-BR", en);
      expect(pt, id).not.toMatch(/^(?:Law|Lei):|Living Device|Dispositivo Vivo/i);
      expect(pt.length, id).toBeGreaterThan(12);
      const presentedEn = scaffoldHintCopy(id, "en", en);
      expect(presentedEn, id).not.toMatch(/^(?:Law|Lei):|Living Device|Dispositivo Vivo/i);
      expect(presentedEn.length, id).toBeGreaterThan(12);
      // no English Next-PC leak in PT
      if ((id as string) === "sf.branch-pc") {
        expect(pt).not.toMatch(/Next-PC/i);
      }
    }
  });
});
