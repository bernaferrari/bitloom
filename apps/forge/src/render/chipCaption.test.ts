import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { PinSpec } from "../model/library";
import { chipCaption } from "./chipCaption";
import { PartBody } from "./PartBody";

const pins: PinSpec[] = [
  { id: "i", dir: "in", side: "l", at: 1, width: 1, label: "Input" },
  { id: "o", dir: "out", side: "r", at: 1, width: 1, label: "Output" },
];
// A deterministic metric isolates layout decisions from the operating system's font collection.
const measure = (text: string, style: "caption" | "pin") => Array.from(text).length * (style === "caption" ? 6 : 3);

describe("readable chip body captions", () => {
  it("uses the existing short fallback convention without changing the full definition name", () => {
    const name = "Inverter from NAND";
    expect(chipCaption(name, undefined, 100, 20, 0, pins, measure)).toBe("INVE");
    expect(name).toBe("Inverter from NAND");
  });

  it("reserves the actual same-row pin-label space and elides long explicit glyphs", () => {
    expect(chipCaption("Long definition", "CUSTOM", 64, 20, 0, pins, measure)).toBe("C…");
    expect(chipCaption("Long definition", "CUSTOM", 100, 20, 0, pins, measure)).toBe("CUSTOM");
  });

  it("yields a crowded center to meaningful boundary labels", () => {
    const crowded = pins.map((pin) => ({ ...pin, label: "Address signal" }));
    expect(chipCaption("Address controller", undefined, 100, 20, 0, crowded, measure)).toBeNull();
  });

  it("fits the upright caption inside a rotated narrow body", () => {
    for (const rot of [1, 3] as const) {
      expect(chipCaption("Inverter from NAND", undefined, 100, 20, rot, pins, measure)).toBe("I…");
    }
    expect(chipCaption("Inverter from NAND", undefined, 100, 20, 2, pins, measure)).toBe("INVE");
  });

  it("keeps grapheme clusters intact when fitting an explicit symbol", () => {
    expect(chipCaption("Family of gates", "👩‍🔬", 100, 20, 0, [], measure)).toBe("👩‍🔬");
    expect(chipCaption("Cafe\u0301 memory", undefined, 100, 20, 0, [], measure)).toBe("CAFE\u0301");
  });

  it("retains the existing large symbol style for an explicit short glyph and its full accessible name", () => {
    const markup = renderToStaticMarkup(createElement(PartBody, {
      part: { id: "chip", kind: "chip", x: 0, y: 0, rot: 0, props: {} }, props: {}, w: 10, h: 2, pins: [], sig: {}, sigKey: "",
      chip: { name: "Arithmetic processing unit", color: "#7c5cff", glyph: "Ω" },
    }));
    expect(markup).toContain('class="part-symbol"');
    expect(markup).toContain('aria-label="Arithmetic processing unit"');
    expect(markup).toContain(">Ω</text>");
  });
});
