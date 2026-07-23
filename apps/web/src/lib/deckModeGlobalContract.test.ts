import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { applyDeckMode, defaultDeckMode } from "./deckDetect";
import { readReduceMotion, applyReduceMotion } from "./reduceMotion";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const root = readFileSync(join(here, "../App.tsx"), "utf8");
const css = readFileSync(join(here, "../index.css"), "utf8");
const detect = readFileSync(join(here, "./deckDetect.ts"), "utf8");

describe("Deck mode + reduce-motion are documentElement globals", () => {
  it("Home and Studio share deck/reduce-motion dataset wiring", () => {
    expect(detect).toMatch(/function applyDeckMode/);
    expect(detect).toMatch(/dataset\.deckMode/);
    expect(app).toMatch(/applyDeckMode\(/);
    expect(app).toMatch(/readReduceMotion\(/);
    expect(app).toMatch(/applyReduceMotion\(forceReduceMotion/);
    expect(app).toMatch(/persistReduceMotion|persistDeckMode/);
    expect(root).toMatch(/applyDeckMode\(/);
    expect(root).toMatch(/applyReduceMotion\(/);
    expect(css).toMatch(/html\[data-deck-mode="true"\]/);
    expect(css).toMatch(/html\[data-reduce-motion="true"\]/);
    expect(css).toMatch(/min-height:\s*2\.5rem/);
    expect(() => applyDeckMode(true)).not.toThrow();
    expect(() => applyReduceMotion(readReduceMotion(() => "0"))).not.toThrow();
    expect(typeof defaultDeckMode()).toBe("boolean");
  });
});
