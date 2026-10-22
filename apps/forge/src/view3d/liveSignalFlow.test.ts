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
  it("keeps different nets and unequal input routes on one cycle, without retaining stale values", () => {
    const tracks = [4, 250].map((length, index) => {
      const track = makeTrack([{ x: 0, y: index }, { x: length, y: index }], index, 1);
      track.phaseOffset = index * 137;
      return track;
    });
    const flow = new ObservedFlow(tracks, { speed: 4, gap: 3, cap: 32, perTrack: 12 });
    let inputs = [{ v: 1, u: 0 }, { v: 0, u: 0 }];
    const frame = (time: number) => {
      const seen: { progress: number; sequence: number; value: number; unknown: boolean }[] = [];
      flow.step(time, net => inputs[net]!, (packet, distance, progress) => {
        expect(distance / tracks[packet.track]!.len).toBeCloseTo(progress);
        seen.push({ progress, sequence: packet.sequence, value: packet.value, unknown: packet.unknown });
      }, "synchronized");
      expect(seen).toHaveLength(2);
      expect(seen[0]!.progress).toBe(seen[1]!.progress);
      expect(seen[0]!.sequence).toBe(seen[1]!.sequence);
      return seen;
    };
    for (const time of [0, 450, 1799, 1800, 3601]) frame(time);
    inputs = [{ v: 0, u: 0 }, { v: 0, u: 1 }];
    expect(frame(3617).map(packet => [packet.value, packet.unknown])).toEqual([[0, false], [0, true]]);
    expect(flow.observationCount).toBe(0); // No travel history is presented as a current signal.
  });

});
