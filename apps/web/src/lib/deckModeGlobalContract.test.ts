import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { applyDeckMode, defaultDeckMode } from "./deckDetect";
import { readReduceMotion, applyReduceMotion } from "./reduceMotion";

const here = dirname(fileURLToPath(import.meta.url));

const detect = readFileSync(join(here, "./deckDetect.ts"), "utf8");

describe("Deck mode + reduce-motion are documentElement globals", () => {
  it("Home and Studio share deck/reduce-motion dataset wiring", () => {
    expect(detect).toMatch(/function applyDeckMode/);
    expect(detect).toMatch(/dataset\.deckMode/);

    expect(() => applyDeckMode(true)).not.toThrow();
    expect(() => applyReduceMotion(readReduceMotion(() => "0"))).not.toThrow();
    expect(typeof defaultDeckMode()).toBe("boolean");
  });
});
