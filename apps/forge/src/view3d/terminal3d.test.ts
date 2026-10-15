import { describe, expect, it } from "vitest";
import { Vector3 } from "three";
import { terminalFrame, terminalSleeveGeometry } from "./terminal3d";

describe("cable entry", () => {
  it.each([{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }])(
    "keeps the opening aligned with the pin direction $x,$y",
    (direction) => {
      const frame = terminalFrame(3, 7, 0.2, direction);
      const centre = new Vector3().applyMatrix4(frame);
      const end = new Vector3(1, 0, 0).applyMatrix4(frame).sub(centre);
      expect(centre.toArray()).toEqual([3, 0.2, 7]);
      expect(end.x).toBeCloseTo(direction.x);
      expect(end.z).toBeCloseTo(direction.y);
      expect(end.y).toBeCloseTo(0);
    },
  );
  it("leaves the conductor's centreline unobstructed through both ends", () => {
    const geometry = terminalSleeveGeometry();
    const position = geometry.getAttribute("position");
    // The conductor occupies y=0.003…0.015, z=-0.009…0.009.
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i);
      const z = position.getZ(i);
      expect(y >= 0.02 || Math.abs(z) >= 0.014).toBe(true);
    }
    geometry.dispose();
  });
});
