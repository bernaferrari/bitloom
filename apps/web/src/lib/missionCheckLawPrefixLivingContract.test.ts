import { describe, expect, it } from "vitest";
import { missionCheckMessageCopy } from "./missionCheckCopy";

describe("mission check messages lead with Law/Lei on Living Device", () => {
  it("prefixes Law/Lei on structure-fail teaching and keeps Living Device", () => {
    const en = missionCheckMessageCopy(
      "Writeback mux needs MUX2 (WD = MEMTOREG ? MEM : ALU)",
      "en",
    );
    const pt = missionCheckMessageCopy(
      "Writeback mux needs MUX2 (WD = MEMTOREG ? MEM : ALU) · Living Device",
      "pt-BR",
    );
    expect(en).not.toMatch(/^Law:/);
    expect(en).toMatch(/MUX2|writeback/i);
    expect(pt).not.toMatch(/^Lei:/);
    expect(pt).toMatch(/MUX2|writeback/i);
    // authored prefixes are removed from presented teaching copy
    const twice = missionCheckMessageCopy("Law: already honest on Living Device.", "en");
    expect(twice).not.toMatch(/Law:|Living Device/i);
    expect(twice).toMatch(/board/i);
  });
});
