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
      expect(searchPartCatalog([...available, chip], glyph, text).map((item) => item.a)).toEqual(glyph === "⊕" ? [chip, { kind: "xor" }] : [chip]);
    }
    expect(searchPartCatalog(available, "???", text)).toEqual([]);
  });
  it("recognizes exact logic operators without treating arbitrary punctuation as a search", () => {
    for (const [query, kind] of [["∧", "and"], ["&&", "and"], ["∨", "or"], ["||", "or"], ["¬", "not"], ["!", "not"], ["⊕", "xor"], ["^", "xor"], ["⊙", "xnor"]])
      expect(searchPartCatalog(available, query!, text).map((item) => item.a.kind), query).toEqual([kind]);
    for (const query of ["???", "...", "()", "~??"]) expect(searchPartCatalog(available, query, text)).toEqual([]);
  });
  it("keeps a recognized function from matching its opposite through incidental substrings", () => {
    expect(searchPartCatalog(available, "exclusive or", text).map((item) => item.a.kind)).toEqual(["xor"]);
    expect(searchPartCatalog(available, "exclusive nor", text).map((item) => item.a.kind)).toEqual(["xnor"]);
    expect(searchPartCatalog(available, "multiplexor", text).map((item) => item.a.kind)).toEqual(["mux"]);
    expect(searchPartCatalog([{ kind: "xnor" }], "exclusive or", text)).toEqual([]);
    expect(searchPartCatalog([{ kind: "demux" }], "multiplexor", text)).toEqual([]);
    const chip: Available = { kind: "chip", chip: { id: "fast", name: "Fast data selector", isChip: true, parts: [], wires: [], notes: [] } };
    expect(searchPartCatalog([...available, chip], "data selector", text).map((item) => item.a)).toEqual([{ kind: "mux" }, chip]);
  });
  it("finds familiar compound names and technical functions without guessing a configuration", () => {
    for (const [query, kind] of [
      ["flipflop", "dff"], ["D-FF", "dff"], ["pushbutton", "button"], ["fulladder", "add"],
      ["exclusive or", "xor"], ["data selector", "mux"], ["remember a bit", "dff"],
      ["random access memory", "ram"], ["read-only memory", "rom"], ["not and", "nand"],
      ["inversor", "not"], ["lâmpada", "led"], ["ＮＡＮＤ", "nand"], ["nandgate", "nand"],
    ]) expect(searchPartCatalog(available, query!, text)[0]?.a.kind, query).toBe(kind);
    expect(searchPartCatalog(available, "74HC08", text)).toEqual([]);
    expect(searchPartCatalog(available, "32 bit register", text)).toEqual([]);
  });
  it("keeps exact reusable chip names ahead of aliases and respects the supplied part restrictions", () => {
    const chip: Available = { kind: "chip", chip: { id: "selector", name: "Data selector", glyph: "SEL", isChip: true, parts: [], wires: [], notes: [] } };
    expect(searchPartCatalog([...available, chip], "data selector", text).slice(0, 2).map((item) => item.a)).toEqual([chip, { kind: "mux" }]);
    expect(searchPartCatalog([{ kind: "switch" }, { kind: "and" }], "remember a bit", text)).toEqual([]);
    expect(searchPartCatalog([{ kind: "switch" }, { kind: "and" }], "exclusive or", text)).toEqual([]);
  });
  it("supports borrowed technical names and everyday words alongside localized catalog labels", () => {
    const french = { ...text, name: (kind: string) => kind === "not" ? "NON" : kind === "mux" ? "Multiplexeur" : kind, blurb: () => "Composant logique", category: () => "Portes" };
    for (const query of ["NOT gate", "inverter gate", "inverseur"]) expect(searchPartCatalog(available, query, french)[0]?.a.kind).toBe("not");
    expect(searchPartCatalog(available, "choisir une entrée", french)[0]?.a.kind).toBe("mux");
    expect(searchPartCatalog(available, "选择输入", text)[0]?.a.kind).toBe("mux");
  });
});

it("finds Logisim names while presenting the actual Forge parts", () => {
  expect(searchPartCatalog(available, "Tunnel", text).map(item => item.a.kind).sort()).toEqual(["tag-recv", "tag-send"]);
  expect(searchPartCatalog(available, "Pin", text).map(item => item.a.kind).sort()).toEqual(["led", "number", "probe", "switch"]);
  expect(searchPartCatalog(available, "D Flip-Flop", text)[0]?.a.kind).toBe("dff");
  expect(searchPartCatalog(available, "Multiplexer", text)[0]?.a.kind).toBe("mux");
});
