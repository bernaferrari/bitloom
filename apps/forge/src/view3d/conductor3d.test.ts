import { describe, expect, it } from "vitest";
import { Box3, Matrix4, Vector3, type BufferGeometry } from "three";
import { CABLE_Y, CONDUCTOR_THICKNESS, conductorJointFrame, conductorJointGeometry, conductorSegmentFrame, conductorSegmentGeometry, conductorStrokeRadius, conductorWidth, JUMPER_RISE, junctionCrimpFrame, jumperProfile, MAX_CABLE_WIDTH, strandFrame } from "./conductor3d";
import { PAGE_Y } from "./page3d";
import { bridgePolyline, crossingSpans } from "../model/wireCrossings";
import { makeTrack, sampleTrack } from "./packets";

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
      const frame = conductorSegmentFrame(a, b, CABLE_Y, 9, .01);
      const first = new Vector3(-.5, 0, 0).applyMatrix4(frame), last = new Vector3(.5, 0, 0).applyMatrix4(frame);
      expect(first.x).toBeCloseTo(a.x * .01); expect(first.z).toBeCloseTo(a.y * .01);
      expect(last.x).toBeCloseTo(b.x * .01); expect(last.z).toBeCloseTo(b.y * .01);
      expect(first.y).toBeCloseTo(CABLE_Y); expect(last.y).toBeCloseTo(CABLE_Y);
      const center = new Vector3().applyMatrix4(frame), side = new Vector3(0, 0, .5).applyMatrix4(frame);
      expect(side.distanceTo(center) * 2).toBeCloseTo(MAX_CABLE_WIDTH);
    },
  );

  it("raises a bridge shaft between its exact lower and upper endpoints", () => {
    const frame = conductorSegmentFrame({ x: 10, y: 20 }, { x: 16, y: 20 }, CABLE_Y, 3.6, .01, .064);
    const first = new Vector3(-.5, 0, 0).applyMatrix4(frame);
    const last = new Vector3(.5, 0, 0).applyMatrix4(frame);
    expect(first.x).toBeCloseTo(.1);
    expect(first.y).toBeCloseTo(CABLE_Y);
    expect(first.z).toBeCloseTo(.2);
    expect(last.y).toBeCloseTo(.064);
    expect(last.x).toBeCloseTo(.16);
    expect(last.z).toBeCloseTo(.2);
  });

  it("builds actual bridge instances with clearance, continuous endpoints and packets on their centerline", () => {
    const baseline = [{ x: 0, y: 20 }, { x: 80, y: 20 }];
    const centerline = jumperProfile(bridgePolyline(baseline, crossingSpans(baseline, [{ x: 40, y: 20 }, { x: 44, y: 20 }], 6), JUMPER_RISE / .01));
    const frames = centerline.slice(1).map((b, i) => {
      const a = centerline[i]!;
      return conductorSegmentFrame(a, b, CABLE_Y + a.lift * .01, 3.6, .01, CABLE_Y + b.lift * .01);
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
    expect(actualShaft.boundingBox!.min.y).toBeGreaterThan(CABLE_Y + CONDUCTOR_THICKNESS / 2 + .018);
    const track = makeTrack(centerline.map((p) => ({ x: p.x / 10, y: p.y / 10, h: (CABLE_Y + p.lift * .01) / .1 })), 1, 1);
    for (let i = 0; i < centerline.length; i++) {
      const sample = sampleTrack(track, track.cum[i]!);
      expect(sample.x).toBeCloseTo(centerline[i]!.x / 10);
      expect(sample.y).toBeCloseTo(centerline[i]!.y / 10);
      expect(sample.h! * .1).toBeCloseTo(CABLE_Y + centerline[i]!.lift * .01);
    }
    actualShaft.dispose();
  });

  it("measures the visible oval stroke from the same frame at top and side camera angles", () => {
    const frame = conductorSegmentFrame({ x: 0, y: 0 }, { x: 10, y: 0 }, CABLE_Y, 9, .01);
    const top = new Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1);
    const side = new Matrix4();
    expect(conductorStrokeRadius(frame, top, 1000, 1000)).toBeCloseTo(MAX_CABLE_WIDTH * 250);
    expect(conductorStrokeRadius(frame, side, 1000, 1000)).toBeCloseTo(CONDUCTOR_THICKNESS * 250);
    const thinner = conductorSegmentFrame({ x: 0, y: 0 }, { x: 10, y: 0 }, CABLE_Y, 1.3, .01);
    expect(conductorStrokeRadius(thinner, top, 1000, 1000)).toBeLessThan(conductorStrokeRadius(frame, top, 1000, 1000));
  });

  it("rests every bit and bus width on the page and never fills a pin row", () => {
    for (const width of [1.3, 1.8, 2.8, 4.5, 9]) {
      const frame = conductorJointFrame({ x: 20, y: 10 }, CABLE_Y, width, .01);
      const geometry = conductorJointGeometry().applyMatrix4(frame);
      geometry.computeBoundingBox();
      const bounds = geometry.boundingBox as Box3;
      expect(bounds.min.y).toBeCloseTo(CABLE_Y - CONDUCTOR_THICKNESS / 2, 6);
      expect(bounds.max.y).toBeCloseTo(CABLE_Y + CONDUCTOR_THICKNESS / 2, 6);
      expect(bounds.min.y).toBeGreaterThan(PAGE_Y);
      expect(bounds.max.x - bounds.min.x).toBeCloseTo(Math.min(width * .01, MAX_CABLE_WIDTH));
      geometry.dispose();
    }
  });


  it("keeps the joints of a straight sloped bus inside its own thickness", () => {
    for (const along of [{ x: 4, y: 0 }, { x: 0, y: -3 }]) {
      const geometry = conductorJointGeometry().applyMatrix4(conductorJointFrame({ x: 20, y: 10 }, CABLE_Y, 9, .01, along));
      geometry.computeBoundingBox();
      const size = geometry.boundingBox!.getSize(new Vector3());
      expect(along.x ? size.x : size.z).toBeCloseTo(CONDUCTOR_THICKNESS);
      expect(along.x ? size.z : size.x).toBeCloseTo(MAX_CABLE_WIDTH);
      geometry.dispose();
    }
  });

  it("gives a junction the same rim on a bit and on a bus", () => {
    const rim = (width: number) => junctionCrimpFrame({ x: 0, y: 0 }, CABLE_Y, width, .01).elements[0]! - conductorWidth(width, .01) * .01;
    expect(rim(2.8)).toBeGreaterThan(0);
    expect(rim(6)).toBeCloseTo(rim(2.8));
  });
});

it("keeps ribbon ink on the shoulders of a jumper in either direction", () => {
  const low = { x: 2, y: 0, lift: 0 }, high = { x: 10, y: 0, lift: 5.5 };
  for (const [a, b] of [[low, high], [high, low]] as const) {
    const points = jumperProfile([a, b]);
    expect(points[0]).toEqual(a);
    expect(points.at(-1)).toEqual(b);
    expect(Math.abs(points[1]!.lift - a.lift)).toBeLessThan(Math.abs(points[2]!.lift - points[1]!.lift));
    const frame = strandFrame(a, b, .01, .016, .2, .4);
    const left = new Vector3(-.5, 0, 0).applyMatrix4(frame);
    const right = new Vector3(.5, 0, 0).applyMatrix4(frame);
    expect((right.y - left.y) / (right.x - left.x)).toBeCloseTo(5.5 / 8);
    expect((right.y + left.y) / 2).toBeCloseTo(.016 + .0275);
    expect(Math.abs(right.z)).toBeCloseTo(.002);
  }
});
