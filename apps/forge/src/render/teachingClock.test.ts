import { describe, expect, it } from "vitest";
import { DEFAULT_FLOW, makeTrack, PacketFlow } from "../view3d/packets";
import { TeachingClock, TEACHING_FRAME_CAP_MS } from "./teachingClock";

describe("teaching presentation time", () => {
  it("preserves ordinary frame timing and ignores backward timestamps", () => {
    const clock = new TeachingClock();
    clock.reset(1_000);
    expect(clock.advance(1_016)).toBe(16);
    expect(clock.advance(1_050)).toBe(50);
    expect(clock.advance(1_049)).toBe(50);
    expect(clock.advance(1_100)).toBe(100);
  });

  it("keeps a captured partial-unknown value readable after a stalled frame and a newer input", () => {
    const clock = new TeachingClock();
    const flow = new PacketFlow([makeTrack([{ x: 0, y: 0 }, { x: 14, y: 0 }], 0, 4)]);
    let current = { v: 0, u: 0 };
    clock.reset(1_000);
    expect(flow.observe(() => current, clock.now)).toBe(0);
    current = { v: 9, u: 2 };
    expect(flow.observe(() => current, clock.now)).toBe(1);
    const captured = flow.packets[0]!;
    flow.step(clock.advance(1_020));
    expect(flow.step(clock.advance(11_020))).toEqual([]);
    expect(clock.now).toBe(20 + TEACHING_FRAME_CAP_MS);
    current = { v: 3, u: 0 };
    expect(flow.observe(() => current, clock.now)).toBe(1);
    const drawn: { value: number; unknownMask?: number }[] = [];
    flow.step(clock.advance(11_040), (packet) => drawn.push(packet));
    expect(drawn).toEqual([
      expect.objectContaining({ value: 9, unknownMask: 2 }),
      expect.objectContaining({ value: 3, unknownMask: 0 }),
    ]);
    expect(captured).toMatchObject({ value: 9, unknownMask: 2 });
    expect(flow.opts).toBe(DEFAULT_FLOW);
  });

  it("keeps normal-time arrivals unchanged and does not alter a separate factory clock", () => {
    const clock = new TeachingClock();
    const track = makeTrack([{ x: 0, y: 0 }, { x: 14, y: 0 }], 0, 1);
    const teaching = new PacketFlow([track]);
    const factory = new PacketFlow([track]);
    clock.reset(0);
    teaching.launch(0, 1, false, clock.now);
    factory.launch(0, 1, false, 0);
    for (let frame = 100; frame < 2_000; frame += 100)
      expect(teaching.step(clock.advance(frame))).toEqual([]);
    expect(teaching.step(clock.advance(2_000))).toMatchObject([{ value: 1 }]);
    expect(factory.step(10_000)).toMatchObject([{ value: 1 }]);
    expect(clock.now).toBe(2_000);
  });

  it("starts fresh trace epochs and drops hidden or idle time instead of catching it up", () => {
    const clock = new TeachingClock();
    clock.reset(100);
    expect(clock.advance(200)).toBe(100);
    clock.rebase(50_000);
    expect(clock.advance(50_020)).toBe(120);
    expect(clock.reset(80_000)).toBe(0);
    expect(clock.advance(80_016)).toBe(16);
  });
});
