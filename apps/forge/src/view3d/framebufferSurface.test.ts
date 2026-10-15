import { describe, expect, it } from "vitest";
import { PlaneGeometry } from "three";
import { framebufferTexelOffset } from "./framebufferSurface";

describe("screen coordinates across dimensions", () => {
  it("uploads four distinct corners to the matching top-left-origin screen positions", () => {
    const size = 4;
    const data = new Uint8Array(size * size * 4);
    const corners = [[0, 0, 11], [3, 0, 22], [0, 3, 33], [3, 3, 44]] as const;
    for (const [x, y, value] of corners) data[framebufferTexelOffset(x, y, size)] = value;
    // The plane's north/top edge has v=1 after laying it on the XZ workbench.
    const plane = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const position = plane.getAttribute("position"), uv = plane.getAttribute("uv");
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i) < 0 ? 0 : 3;
      const y = position.getZ(i) < 0 ? 0 : 3;
      const textureX = Math.round(uv.getX(i) * (size - 1));
      const textureY = Math.round(uv.getY(i) * (size - 1));
      const expected = corners.find(([cx, cy]) => cx === x && cy === y)![2];
      expect(data[(textureY * size + textureX) * 4]).toBe(expected);
    }
    plane.dispose();
  });
});
