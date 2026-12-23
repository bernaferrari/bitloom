import { describe, expect, it } from "vitest";
import { Vector3 } from "three";
import { boardTransition, SCHEMATIC_DIRECTION as flat } from "./viewTransition";

describe("schematic to board transition", () => {
  const raised = new Vector3(-0.44, 1.22, 1).normalize();
  it("changes material while the two projections are still aligned", () => {
    const middle = boardTransition(flat, raised, 0.11, false);
    expect(middle.opacity).toBeCloseTo(0.5);
    expect(middle.amount).toBe(0);
    expect(middle.direction.distanceTo(flat)).toBeLessThan(1e-9);
    expect(boardTransition(flat, raised, 0.22, false).opacity).toBe(1);
    expect(boardTransition(flat, raised, 1, false).direction.distanceTo(raised)).toBeLessThan(1e-9);
  });

  it("can reverse at every frame without changing the projection or brightness", () => {
    for (let i = 0; i <= 60; i++) {
      const a = boardTransition(flat, raised, i / 60, false);
      const b = boardTransition(raised, flat, 1 - i / 60, true);
      expect(a.direction.distanceTo(b.direction)).toBeLessThan(1e-9);
      expect(a.amount + b.amount).toBeCloseTo(1);
      expect(a.opacity).toBeCloseTo(b.opacity);
    }
  });
});
