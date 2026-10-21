import { describe, expect, it } from "vitest";
import { makeTrack, ObservedFlow } from "./packets";

describe("current signal transport", () => {
  it("updates every in-flight value on unequal fan-out branches in the same frame", () => {
    const tracks = [4, 25].map((length) => makeTrack([{ x: 0, y: 0 }, { x: length, y: 0 }], 1, 1));
    const flow = new ObservedFlow(tracks, { speed: 4, gap: 3, cap: 32, perTrack: 12 });
    let value = { v: 1, u: 0 };
    const frame = (now: number) => {
      const seen: { track: number; value: number; unknown: number }[] = [];
      flow.step(now, () => value, (packet) => seen.push({ track: packet.track, value: packet.value, unknown: packet.unknownMask ?? 0 }), "live");
      return seen;
    };
    expect(frame(0).every((packet) => packet.value === 1)).toBe(true);
    frame(1000);
    value = { v: 0, u: 0 };
    const off = frame(1016);
    expect(new Set(off.map((packet) => packet.track))).toEqual(new Set([0, 1]));
    expect(off.every((packet) => packet.value === 0)).toBe(true);
    value = { v: 0, u: 1 };
    expect(frame(1032).every((packet) => packet.unknown === 1)).toBe(true);
  });
});
