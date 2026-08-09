import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const ADV_RE = /scoreboard|Tomasulo|MESI|TLB|exception\/EPC|exception/i;

describe("advanced arch FAQ + store + pipeline foreshadow", () => {
  it("MIT/endgame/factory/testStructure name advanced transfer; store + pipeline foreshadow", () => {
    for (const id of ["mit", "emptyEndgame", "factory", "testStructure"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Law:/);
      expect(en, id).toMatch(/Living Device|CMOS|hazard|tri-state|Mealy/i);
      if (id !== "testStructure") {
        expect(en, id).toMatch(ADV_RE);
        expect(pt, id).toMatch(ADV_RE);
      } else {
        expect(en, id).toMatch(/Mealy|tri-state|open-drain|CMOS|hazard/i);
        expect(pt, id).toMatch(/Mealy|tri-state|open-drain|CMOS|hazard|Dispositivo Vivo/i);
      }
    }

    const pipe = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(pipe.narrative + " " + pipe.blurb).toMatch(ADV_RE);
    expect(pipe.narrative + " " + pipe.blurb).toMatch(/Living Device/);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    const storePt = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.pt-BR.md"), "utf8");
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);
    expect(storePt.length).toBeGreaterThan(500);
    expect(storePt).toMatch(/Signal Foundry|Dispositivo Vivo/i);
  });
});
