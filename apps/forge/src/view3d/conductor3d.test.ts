import { describe, expect, it } from "vitest";
import { Box3, Matrix4, Vector3, type BufferGeometry } from "three";
import { CONDUCTOR_THICKNESS, conductorJointFrame, conductorJointGeometry, conductorSegmentFrame, conductorSegmentGeometry, conductorStrokeRadius, conductorWidth } from "./conductor3d";
import { bridgePolyline, crossingSpans } from "../model/wireCrossings";
import { makeTrack, sampleTrack } from "./packets";
import { TERMINAL_CABLE_MARGIN, TERMINAL_MAX_CABLE_WIDTH, terminalSleeveGeometry } from "./terminal3d";

/** The old boxes and disk joins produced many overlapping horizontal top triangles. */
function horizontalFaces(geometry: BufferGeometry) {
  const position = geometry.getAttribute("position");
  const index = geometry.getIndex()!;
  let count = 0;
  for (let triangle = 0; triangle < index.count; triangle += 3) {
    const a = new Vector3().fromBufferAttribute(position, index.getX(triangle));
    const b = new Vector3().fromBufferAttribute(position, index.getX(triangle + 1));
    const c = new Vector3().fromBufferAttribute(position, index.getX(triangle + 2));
    if (Math.abs(a.y - b.y) < 1e-6 && Math.abs(a.y - c.y) < 1e-6 && b.sub(a).cross(c.sub(a)).length() > 1e-6) count++;
  }
  return count;
}

describe("shallow solid conductors", () => {
  it("uses curved shafts and joints without coplanar top plates fighting at every bend", () => {
    const shaft = conductorSegmentGeometry(), joint = conductorJointGeometry();
    expect(horizontalFaces(shaft)).toBe(0);
    expect(horizontalFaces(joint)).toBe(0);
    expect(shaft.parameters.openEnded).toBe(true);
    shaft.dispose(); joint.dispose();
  });

  it.each([{ x: 10, y: 0 }, { x: 0, y: -10 }, { x: -10, y: 0 }, { x: 4, y: 7 }])(
    "meets both existing route endpoints at $x,$y without changing direction or signal width",
    (delta) => {
      const a = { x: 5, y: 8 }, b = { x: a.x + delta.x, y: a.y + delta.y };
      const frame = conductorSegmentFrame(a, b, .009, 3.6, .01);
      const first = new Vector3(-.5, 0, 0).applyMatrix4(frame), last = new Vector3(.5, 0, 0).applyMatrix4(frame);
      expect(first.x).toBeCloseTo(a.x * .01); expect(first.z).toBeCloseTo(a.y * .01);
      expect(last.x).toBeCloseTo(b.x * .01); expect(last.z).toBeCloseTo(b.y * .01);
      expect(first.y).toBeCloseTo(.009); expect(last.y).toBeCloseTo(.009);
      const center = new Vector3().applyMatrix4(frame), side = new Vector3(0, 0, .5).applyMatrix4(frame);
      expect(side.distanceTo(center) * 2).toBeCloseTo(TERMINAL_MAX_CABLE_WIDTH);
    },
  );

  it("raises a bridge shaft between its exact lower and upper endpoints", () => {
    const frame = conductorSegmentFrame({ x: 10, y: 20 }, { x: 16, y: 20 }, .009, 3.6, .01, .064);
    const first = new Vector3(-.5, 0, 0).applyMatrix4(frame);
    const last = new Vector3(.5, 0, 0).applyMatrix4(frame);
    expect(first.x).toBeCloseTo(.1);
    expect(first.y).toBeCloseTo(.009);
    expect(first.z).toBeCloseTo(.2);
    expect(last.y).toBeCloseTo(.064);
    expect(last.x).toBeCloseTo(.16);
    expect(last.z).toBeCloseTo(.2);
  });

  it("builds actual bridge instances with clearance, continuous endpoints and packets on their centerline", () => {
    const baseline = [{ x: 0, y: 20 }, { x: 80, y: 20 }];
    const centerline = bridgePolyline(baseline, crossingSpans(baseline, [{ x: 40, y: 20 }, { x: 44, y: 20 }], 6), 5.5);
    const frames = centerline.slice(1).map((b, i) => {
      const a = centerline[i]!;
      return conductorSegmentFrame(a, b, .009 + a.lift * .01, 3.6, .01, .009 + b.lift * .01);
    });
    for (let i = 1; i < frames.length; i++) {
      const end = new Vector3(.5, 0, 0).applyMatrix4(frames[i - 1]!);
      const start = new Vector3(-.5, 0, 0).applyMatrix4(frames[i]!);
      expect(start.distanceTo(end)).toBeLessThan(1e-8);
    }
    const deckIndex = centerline.findIndex((point) => point.x === 44) - 1;
    const actualShaft = conductorSegmentGeometry().applyMatrix4(frames[deckIndex]!);
    actualShaft.computeBoundingBox();
    // Compare the transformed production mesh, not just a separately calculated height.
    expect(actualShaft.boundingBox!.min.y).toBeGreaterThan(.009 + CONDUCTOR_THICKNESS / 2 + .04);
    const track = makeTrack(centerline.map((p) => ({ x: p.x / 10, y: p.y / 10, h: (.009 + p.lift * .01) / .1 })), 1, 1);
    for (let i = 0; i < centerline.length; i++) {
      const sample = sampleTrack(track, track.cum[i]!);
      expect(sample.x).toBeCloseTo(centerline[i]!.x / 10);
      expect(sample.y).toBeCloseTo(centerline[i]!.y / 10);
      expect(sample.h! * .1).toBeCloseTo(.009 + centerline[i]!.lift * .01);
    }
    actualShaft.dispose();
  });

  it("measures the visible oval stroke from the same frame at top and side camera angles", () => {
    const frame = conductorSegmentFrame({ x: 0, y: 0 }, { x: 10, y: 0 }, .009, 3.6, .01);
    const top = new Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1);
    const side = new Matrix4();
    expect(conductorStrokeRadius(frame, top, 1000, 1000)).toBeCloseTo(TERMINAL_MAX_CABLE_WIDTH * 250);
    expect(conductorStrokeRadius(frame, side, 1000, 1000)).toBeCloseTo(CONDUCTOR_THICKNESS * 250);
    const thinner = conductorSegmentFrame({ x: 0, y: 0 }, { x: 10, y: 0 }, .009, 1.3, .01);
    expect(conductorStrokeRadius(thinner, top, 1000, 1000)).toBeLessThan(conductorStrokeRadius(frame, top, 1000, 1000));
  });

  it("keeps all live bit/bus widths shallow enough to pass through the existing cable sleeve", () => {
    for (const width of [1.3, 1.8, 2.3, 3, 3.6, 4.5]) {
      const frame = conductorJointFrame({ x: 20, y: 10 }, .009, width, .01);
      const geometry = conductorJointGeometry().applyMatrix4(frame);
      geometry.computeBoundingBox();
      const bounds = geometry.boundingBox as Box3;
      expect(bounds.min.y).toBeCloseTo(.003);
      expect(bounds.max.y).toBeCloseTo(.003 + CONDUCTOR_THICKNESS);
      expect(bounds.max.y).toBeLessThan(.02);
      expect(bounds.max.x - bounds.min.x).toBeCloseTo(Math.min(width * .01, TERMINAL_MAX_CABLE_WIDTH));
      geometry.dispose();
    }
  });

  it("fits actual selected/preview production widths inside the beveled sleeve with horizontal clearance", () => {
    const sleeve = terminalSleeveGeometry(), positions = sleeve.getAttribute("position");
    let halfGap = Infinity;
    // Slice real wall triangles at the cable bottom, centre and top; the bevel narrows
    // the nominal opening, and its vertices alone do not lie at these heights.
    for (let triangle = 0; triangle < positions.count; triangle += 3)
      for (const height of [.003, .009, .015])
        for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
          const ay = positions.getY(triangle + a!), by = positions.getY(triangle + b!);
          if (Math.abs(by - ay) < 1e-8 || height < Math.min(ay, by) || height > Math.max(ay, by)) continue;
          const t = (height - ay) / (by - ay);
          const z = positions.getZ(triangle + a!) + t * (positions.getZ(triangle + b!) - positions.getZ(triangle + a!));
          halfGap = Math.min(halfGap, Math.abs(z));
        }
    expect(halfGap).toBeCloseTo(.016);
    for (const signalBits of [1, 4, 32])
      for (const requested of [1.3, 1.8, 2.3, 2.4, 2.6, 3, 3.6, 4.5])
        for (const preview of [1, 2.4]) {
          const width = conductorWidth(requested * preview, .01, signalBits);
          expect(halfGap - width * .01 / 2).toBeGreaterThanOrEqual(TERMINAL_CABLE_MARGIN - 1e-7);
        }
    expect(conductorWidth(9, .01, 1)).toBeLessThan(conductorWidth(9, .01, 4));
    sleeve.dispose();
  });
});
