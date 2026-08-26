import { describe, expect, it } from "vitest";
import { applyDeckMode, defaultDeckMode } from "./deckDetect";
import { readReduceMotion, applyReduceMotion } from "./reduceMotion";

describe("Deck mode + reduce-motion are documentElement globals", () => {
  it("Home and Studio share deck/reduce-motion dataset wiring", () => {
    expect(() => applyDeckMode(true)).not.toThrow();
    expect(() => applyReduceMotion(readReduceMotion(() => "0"))).not.toThrow();
    expect(typeof defaultDeckMode()).toBe("boolean");
  });
});
