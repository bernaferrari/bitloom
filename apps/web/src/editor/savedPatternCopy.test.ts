import { describe, expect, it } from "vitest";
import { savedPatternCopy, savedPatternCounts } from "./savedPatternCopy";

describe("saved pattern instructions", () => {
  it("gives both languages the same actions, recovery and placement cues", () => {
    expect(Object.keys(savedPatternCopy("en"))).toEqual(Object.keys(savedPatternCopy("pt-BR")));
    for (const locale of ["en", "pt-BR"] as const) {
      const copy = savedPatternCopy(locale);
      expect(copy.help).toContain("Esc");
      expect(copy.emptyHelp).toContain("→");
      expect(copy.place).toContain("{name}");
      expect(copy.rename).toContain("{name}");
      expect(copy.skipped).toContain("{n}");
      expect(copy.invalid).toMatch(/backup/);
      expect(Object.values(copy).every((message) => message.length > 0)).toBe(true);
    }
  });
  it("makes singular and plural counts read naturally", () => {
    expect(savedPatternCounts("en", 1, 0)).toBe("1 part · 0 wires");
    expect(savedPatternCounts("en", 4, 1)).toBe("4 parts · 1 wire");
    expect(savedPatternCounts("pt-BR", 1, 1)).toBe("1 peça · 1 fio");
    expect(savedPatternCounts("pt-BR", 3, 2)).toBe("3 peças · 2 fios");
  });
});
