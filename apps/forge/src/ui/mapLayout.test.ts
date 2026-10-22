// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { NODES, objectives, researchState } from "../game/research";
import { layoutChapter, nextStep, nodeChapters } from "./mapLayout";

beforeEach(() => localStorage.clear());

const card = { w: 180, h: 80, gapX: 16, gapY: 36 };

describe("Puzzle map layout", () => {
  it("puts every step in exactly one chapter and CPU programs with the CPU chapter", () => {
    const chapters = nodeChapters();
    expect(NODES.every((n) => chapters.has(n.id))).toBe(true);
    expect(chapters.get("pg-echo")).toBe(chapters.get("lv-decode"));
  });

  it("never overlaps cards and keeps rows inside the lane", () => {
    for (const width of [1100, 340]) {
      for (let c = 0; c < 8; c++) {
        const layout = layoutChapter(c, width, card);
        for (const a of layout.nodes) {
          expect(a.x + card.w).toBeLessThanOrEqual(Math.max(width, card.w));
          for (const b of layout.nodes)
            if (a !== b)
              expect(
                Math.abs(a.x - b.x) >= card.w || Math.abs(a.y - b.y) >= card.h,
              ).toBe(true);
        }
      }
    }
  });

  it("points a newcomer at the first wire", () => {
    expect(nextStep(researchState(), objectives(3))?.id).toBe("lv-wire");
  });
});
