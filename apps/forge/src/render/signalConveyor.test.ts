import { describe, expect, it } from "vitest";
import { makeTrack, ObservedFlow, sampleTrack, type ObservedPacket, type TrackPoint } from "../view3d/packets";
import { buildSignalConveyor, quadraticLane, trimConveyorLane, type ConveyorLane, type ConveyorWire } from "./signalConveyor";

const path = (x0: number, x1: number, y = 0): TrackPoint[] => [{ x: x0, y }, { x: x1, y }];
const lane = (id: string, part: string, pin: string, dir: "in" | "out", points: TrackPoint[], net = 1, width = 1): ConveyorLane => ({ id, part, pin, dir, points, net, width });
const wire = (id: string, from: string, fromPin: string, to: string, toPin: string, points: TrackPoint[], net = 1, width = 1): ConveyorWire => ({
  id, from: { part: from, pin: fromPin }, to: { part: to, pin: toPin }, track: makeTrack(points, net, width),
});

describe("continuous observed signal routes", () => {
  it("keeps wire order and metadata, leaving supplied simulation tracks untouched", () => {
    const first = wire("first", "a", "o", "b", "i", path(2, 7));
    first.track.phaseOffset = 123; Object.freeze(first.track);
    const second = wire("second", "a", "q", "c", "i", path(3, 8));
    const lanes = [lane("a-o", "a", "o", "out", path(0, 2)), lane("b-i", "b", "i", "in", path(7, 9))];
    const result = buildSignalConveyor([first, second], lanes);
    expect(result.routes).toEqual([
      { id: "first", wire: "first" }, { id: "second", wire: "second" },
      { id: "a-o", part: "a", pin: "o" }, { id: "b-i", part: "b", pin: "i", wire: "first" },
    ]);
    expect(result.tracks.map((track) => track.phaseOffset)).toEqual([2, 0, 0, 7]);
    expect(first.track.phaseOffset).toBe(123);
    expect(result.tracks[0]).not.toBe(first.track);
    expect(result.tracks[0]!.pts).toBe(first.track.pts);
  });

  it("hands one carrier across actual output-lane → wire → input-lane endpoints without resetting its sequence", () => {
    const { tracks, routes } = buildSignalConveyor(
      [wire("w", "source", "o", "target", "i", path(2, 7))],
      [lane("out", "source", "o", "out", path(0, 2)), lane("in", "target", "i", "in", path(7, 9))],
    );
    const index = (id: string) => routes.findIndex((route) => route.id === id);
    const flow = new ObservedFlow(tracks, { cap: 100, perTrack: 20, speed: 1, gap: 1 });
    const observe = (now: number, route: string) => {
      let carrier: { packet: ObservedPacket; point: ReturnType<typeof sampleTrack> } | undefined;
      flow.step(now, () => ({ v: 1, u: 0 }), (packet, distance) => {
        if (packet.track === index(route) && packet.sequence === 0) carrier = { packet: { ...packet }, point: sampleTrack(tracks[packet.track]!, distance) };
      });
      expect(carrier).toBeDefined();
      return carrier!;
    };
    const outputEnd = observe(1999, "out"), wireStart = observe(2001, "w");
    expect(outputEnd.point.x).toBeCloseTo(1.999); expect(wireStart.point.x).toBeCloseTo(2.001);
    expect(outputEnd.packet.value).toBe(wireStart.packet.value);
    const wireEnd = observe(6999, "w"), inputStart = observe(7001, "in");
    expect(wireEnd.point.x).toBeCloseTo(6.999); expect(inputStart.point.x).toBeCloseTo(7.001);
    expect(inputStart.packet.sequence).toBe(outputEnd.packet.sequence);
  });

  it("attaches an input only to its real part and pin, while every supplied output remains observable", () => {
    const { tracks, routes } = buildSignalConveyor([wire("w", "source", "o", "gate", "i0", path(0, 3))], [
      lane("connected", "gate", "i0", "in", path(3, 4)),
      lane("floating-pin", "gate", "i1", "in", path(3, 4)),
      lane("floating-part", "other", "i0", "in", path(3, 4)),
      lane("unused-output", "other", "o", "out", path(4, 5), 9, 4),
    ]);
    expect(routes.map((route) => route.id)).toEqual(["w", "connected", "unused-output"]);
    expect(tracks[2]!.net).toBe(9); expect(tracks[2]!.width).toBe(4);
    expect(tracks[2]!.phaseOffset).toBe(0);
  });

  it("keeps fan-out and multiple output pins on their own source lanes", () => {
    const { tracks } = buildSignalConveyor([
      wire("a", "source", "Q", "left", "i", path(2, 7)),
      wire("b", "source", "Q", "right", "i", path(2, 12)),
      wire("c", "source", "max", "third", "i", path(4, 8)),
    ], [
      lane("Q", "source", "Q", "out", path(0, 2)),
      lane("max", "source", "max", "out", path(0, 4)),
      lane("left", "left", "i", "in", path(7, 8)),
      lane("right", "right", "i", "in", path(12, 13)),
    ]);
    expect(tracks.map((track) => track.phaseOffset)).toEqual([2, 2, 4, 0, 0, 7, 12]);
  });

  it("uses the model's final replacement wire and collision-safe port identity", () => {
    const { tracks, routes } = buildSignalConveyor([
      wire("old", "source", "o", "a:b", "c", path(0, 3)),
      wire("replacement", "source", "o", "a:b", "c", path(0, 5)),
    ], [lane("actual", "a:b", "c", "in", path(5, 6)), lane("different", "a", "b:c", "in", path(5, 6))]);
    expect(routes.at(-1)?.wire).toBe("replacement");
    expect(routes.some((route) => route.id === "different")).toBe(false);
    expect(tracks.at(-1)?.phaseOffset).toBe(5);
  });

  it("preserves provided spatial height, values and station/inversion boundaries without fabricating a path", () => {
    const output: TrackPoint[] = [{ x: 3, y: 4, h: 2 }, { x: 3, y: 4, h: 3 }];
    const { tracks } = buildSignalConveyor([], [lane("inversion-result", "nand", "o", "out", output, 7, 1)]);
    expect(tracks).toHaveLength(1);
    expect(tracks[0]!.pts).toBe(output);
    expect(tracks[0]!.len).toBe(1);
    const observed: number[] = [];
    new ObservedFlow(tracks).step(0, (net) => { expect(net).toBe(7); return { v: 0, u: 1 }; }, (packet) => observed.push(packet.unknownMask ?? 0));
    expect(observed.length).toBeGreaterThan(0); expect(observed.every((mask) => mask === 1)).toBe(true);
  });
});

describe("sampled gate lane geometry", () => {
  it("samples a real quadratic with exact endpoints and optional height in either dimension", () => {
    const points = [{ x: 0, y: 0, h: 1 }, { x: 4, y: 0, h: 3 }, { x: 4, y: 4, h: 1 }];
    const sampled = quadraticLane(points);
    expect(sampled).toHaveLength(17);
    expect(sampled[0]).toEqual(points[0]); expect(sampled.at(-1)).toEqual(points.at(-1));
    expect(sampled[8]).toEqual({ x: 3, y: 1, h: 2 });
    expect(quadraticLane(path(0, 3))).toEqual(path(0, 3));
    expect(quadraticLane(points, 0)).toEqual([points[0], points[2]]);
    expect(quadraticLane(points, Infinity)).toHaveLength(17);
    expect(quadraticLane(points, 10000)).toHaveLength(257);
  });

  it("cuts both ends by actual arc length and preserves interior corners", () => {
    const points = [{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 6, y: 8 }];
    const cut = trimConveyorLane(points, 2, 3);
    expect(cut).toEqual([{ x: 2, y: 0 }, { x: 6, y: 0 }, { x: 6, y: 5 }]);
    expect(makeTrack(cut, -1, 1).len).toBe(9);
    expect(points[0]).toEqual({ x: 0, y: 0 });
    expect(trimConveyorLane(points, 6, 3)).toEqual([{ x: 6, y: 0 }, { x: 6, y: 5 }]);
  });

  it("retains true elevation when a cut lies on a rising or vertical segment", () => {
    const points = [{ x: 0, y: 0, h: 0 }, { x: 3, y: 0, h: 4 }, { x: 3, y: 0, h: 9 }];
    const cut = trimConveyorLane(points, 2.5, 2.5);
    expect(cut).toEqual([{ x: 1.5, y: 0, h: 2 }, points[1], { x: 3, y: 0, h: 6.5 }]);
    expect(makeTrack(cut, -1, 1).len).toBe(5);
  });

  it("leaves untrimmed endpoints exact and removes a lane when its processing boundary consumes it", () => {
    const points = path(0, 3);
    expect(trimConveyorLane(points)).toEqual(points);
    expect(trimConveyorLane(points, -2, NaN)).toEqual(points);
    expect(trimConveyorLane(points, 1, 2)).toEqual([]);
    expect(trimConveyorLane(points, 10)).toEqual([]);
    expect(trimConveyorLane([], 1)).toEqual([]);
    expect(trimConveyorLane(points, 0, 1)[0]).toEqual(points[0]);
    expect(trimConveyorLane(points, 1, 0).at(-1)).toEqual(points.at(-1));
  });
});
