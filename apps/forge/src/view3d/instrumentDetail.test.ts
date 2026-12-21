import { describe, expect, it } from "vitest";
import { instrumentDetail, INSTRUMENT_DETAIL_LIMIT } from "./instrumentDetail";
const candidate = (id: string, x = 100, size = 80) => ({ id, x, y: 100, width: size, height: size, visible: true });
describe("viewport instrument budget", () => {
  it("keeps inspection available past 32 parts and prioritizes selection", () => {
    const parts = Array.from({ length: 1000 }, (_, i) => candidate(String(i)));
    const result = instrumentDetail(parts, 800, 600, new Set(["999"]), new Set());
    expect(result.size).toBe(INSTRUMENT_DETAIL_LIMIT);
    expect(result.has("999")).toBe(true);
  });
  it("does not spend the budget on offscreen or distant gates", () => {
    expect([...instrumentDetail([candidate("near"), candidate("outside", 900), candidate("tiny", 100, 20), { ...candidate("behind"), visible: false }], 800, 600, new Set(), new Set())]).toEqual(["near"]);
  });
  it("holds detail through small zoom changes but releases it at overview", () => {
    expect(instrumentDetail([candidate("a", 100, 52)], 800, 600, new Set(), new Set()).size).toBe(0);
    expect(instrumentDetail([candidate("a", 100, 52)], 800, 600, new Set(), new Set(["a"])).has("a")).toBe(true);
    expect(instrumentDetail([candidate("a", 100, 40)], 800, 600, new Set(), new Set(["a"])).size).toBe(0);
  });
});
