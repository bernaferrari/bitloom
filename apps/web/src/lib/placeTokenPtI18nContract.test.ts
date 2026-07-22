import { describe, expect, it } from "vitest";
import { placeWhatCopy, placeWhatCoverage } from "./placeTokenCopy";

describe("place token pt-BR assembly verbs", () => {
  it("avoids bare English assembled/wired/gate on common tokens", () => {
    const samples = [
      "2-bit left shift assembled",
      "4-bit up-counter assembled",
      "4-slot regfile assembled",
      "AND gate wired",
      "Boss living NAND wired",
      "Two-slot regfile assembled",
    ];
    for (const en of samples) {
      expect(placeWhatCoverage()).toContain(en);
      const pt = placeWhatCopy(en, "pt-BR");
      expect(pt.toLowerCase(), en).not.toMatch(/\bassembled\b/);
      expect(pt.toLowerCase(), en).not.toMatch(/\bwired\b/);
      expect(pt, en).not.toMatch(/AND gate /);
      expect(pt, en).not.toBe(en);
    }
    expect(placeWhatCopy("AND gate wired", "pt-BR")).toMatch(/Porta AND/i);
  });
});
