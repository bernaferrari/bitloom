import { describe, expect, it } from "vitest";
import { calculateBoardBudget } from "./boardBudget";

describe("calculateBoardBudget", () => {
  it("computes weighted area and the longest left-to-right connected path", () => {
    const components = [
      { typeId: "C-INPUT", x: 0, y: 0 },
      { typeId: "C-NOT", x: 100, y: 0 },
      { typeId: "C-XOR", x: 200, y: 0 },
      { typeId: "C-AND", x: 300, y: 0 },
    ];
    const wires = [
      { points: [140, 14, 200, 14] },
      { points: [240, 14, 300, 14] },
    ];

    expect(calculateBoardBudget(components, wires, (typeId) => typeId !== "C-INPUT")).toEqual({
      parts: 4,
      wires: 2,
      gates: 3,
      area: 8,
      delay: 6,
    });
  });

  it("handles 10k disconnected gates without pairwise gate scans", () => {
    const components = Array.from({ length: 10_000 }, (_, index) => ({
      typeId: "C-BUF",
      x: (index % 100) * 120,
      y: Math.floor(index / 100) * 80,
    }));
    expect(calculateBoardBudget(components, [], () => true)).toMatchObject({
      parts: 10_000,
      gates: 10_000,
      wires: 0,
      delay: 1,
    });
  });
});
