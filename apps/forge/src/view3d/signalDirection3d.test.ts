import { describe, expect, it } from "vitest";
import { Matrix4, Vector3 } from "three";
import { SignalDirection3D } from "./signalDirection3d";

describe("direction inlays", () => {
  it("stays in the shallow cable surface, turns with the route, and respects the draw budget", () => {
    const markers = new SignalDirection3D(2);
    markers.begin();
    expect(markers.append(.2, .0155, .3, 1, 0, 0, true)).toBe(true);
    expect(markers.append(.4, .0155, .5, 0, 0, 1, false)).toBe(true);
    expect(markers.append(0, 0, 0, 1, 0, 0, false)).toBe(false);
    markers.finish(true);
    expect(markers.mesh.count).toBe(2);
    const frame = new Matrix4();
    markers.mesh.getMatrixAt(0, frame);
    const actual = markers.mesh.geometry.clone().applyMatrix4(frame);
    actual.computeBoundingBox();
    const box = actual.boundingBox!;
    expect(box.max.y).toBeLessThan(.017); // Not the old floating text at 0.045 m.
    expect(box.min.y).toBeGreaterThan(.014);
    actual.dispose();
    markers.mesh.getMatrixAt(1, frame);
    const direction = new Vector3(1, 0, 0).transformDirection(frame);
    expect(direction.z).toBeCloseTo(1);
    markers.finish(false); expect(markers.mesh.count).toBe(0);
    markers.dispose();
  });
});
