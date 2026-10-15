import { describe, expect, it } from "vitest";
import { LIBRARY } from "../model/library";
import { searchPartCatalog } from "./partCatalog";
import type { Available } from "./PartPreview";

const available = Object.keys(LIBRARY).map((kind) => ({ kind }));
const text = { name: (_kind: string, fallback: string) => fallback, blurb: (_kind: string, fallback: string) => fallback, category: (category: string) => category === "memory" ? "Memória" : category, chipDescription: "Reusable chip" };

describe("shared component catalog search", () => {
  it("matches query words in any order and ranks the exact component first", () => {
    expect(searchPartCatalog(available, "nand gate", text)[0]?.a.kind).toBe("nand");
    expect(searchPartCatalog(available, "gate nand", text).map((item) => item.a.kind)).toEqual(searchPartCatalog(available, "nand gate", text).map((item) => item.a.kind));
    expect(searchPartCatalog(available, "and", text)[0]?.a.kind).toBe("and");
  });
  it("finds a localized category without requiring an accented keyboard", () => {
    const results = searchPartCatalog(available, "memoria", text);
    expect(results.some((item) => item.a.kind === "ram")).toBe(true);
    expect(results.every((item) => item.category === "memory")).toBe(true);
  });
  it("finds reusable chips by their mnemonic as well as their name", () => {
    const chip: Available = { kind: "chip", chip: { id: "carry", name: "Fast carry unit", glyph: "CLA4", isChip: true, parts: [], wires: [], notes: [] } };
    expect(searchPartCatalog([...available, chip], "cla4", text)[0]?.a).toBe(chip);
    expect(searchPartCatalog([...available, chip], "carry fast", text)[0]?.a).toBe(chip);
    expect(searchPartCatalog([...available, chip], "", text).slice(0, 3).map((item) => item.a.kind)).toEqual(["switch", "led", "chip"]);
  });
  it("finds symbolic chip glyphs without turning punctuation-only queries into suggestions", () => {
    for (const glyph of ["⊕", "⚡", "🧠"]) {
      const chip: Available = { kind: "chip", chip: { id: glyph, name: "Symbolic chip", glyph, isChip: true, parts: [], wires: [], notes: [] } };
      expect(searchPartCatalog([...available, chip], glyph, text).map((item) => item.a)).toEqual([chip]);
    }
    expect(searchPartCatalog(available, "???", text)).toEqual([]);
  });
});
