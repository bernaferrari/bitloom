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
    expect(en).toMatch(/^Law:/);
    expect(en).toMatch(/Living Device/);
    expect(en).toMatch(/MUX2|writeback/i);
    expect(pt).toMatch(/^Lei:/);
    expect(pt).toMatch(/Dispositivo Vivo/);
    // single prefix
    const twice = missionCheckMessageCopy("Law: already honest on Living Device.", "en");
    expect(twice).toMatch(/^Law:/);
    expect(twice).not.toMatch(/^Law: Law:/);
  });
});
