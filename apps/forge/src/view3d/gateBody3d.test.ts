import { expect, it } from "vitest";
import { GATE_TOP, gateOverviewSolid, gateSolid } from "./gateBody3d";

it.each(["and", "nand", "or", "nor", "xor", "xnor", "buf", "not"])(
  "retains both the printed surface and foot for %s at either detail level",
  (kind) => {
    for (const build of [gateSolid, gateOverviewSolid]) {
      const geo = build(kind, 0.5, 0.4);
      const [shell, foot] = geo.groups;
      expect(shell!.count).toBeGreaterThan(0);
      expect(foot!.count).toBeGreaterThan(0);
      const position = geo.getAttribute("position");
      expect(position.count).toBe(shell!.count + foot!.count);
      geo.computeBoundingBox();
      expect(geo.boundingBox!.max.y).toBeCloseTo(GATE_TOP);
      expect(geo.boundingBox!.min.y).toBeCloseTo(0);
      geo.dispose();
    }
  },
);
