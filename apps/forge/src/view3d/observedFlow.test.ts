import { describe, expect, it, vi } from "vitest";
import { DEFAULT_FLOW, ObservedFlow, PacketFlow, conveyorPhase, makeTrack, sampleTrack, type ObservedPacket, type Track } from "./packets";

const wire = (length = 12, net = 0) => makeTrack([{ x: 0, y: 0 }, { x: length, y: 0 }], net, 1);
const options = { speed: 4, gap: 3, cap: 40, perTrack: 12 };
function snapshot(flow: ObservedFlow, now: number, value = { v: 1, u: 0 }) {
  const items: (ObservedPacket & { distance: number })[] = [];
  flow.step(now, () => value, (packet, distance) => items.push({ ...packet, distance }));
  return items;
}

describe("continuous observed signal transport", () => {
  it("keeps real zero and one observations travelling after a stable circuit's change burst has ended", () => {
    const track = wire(), burst = new PacketFlow([track], DEFAULT_FLOW);
    burst.observe(() => ({ v: 0, u: 0 }), 0);
    burst.observe(() => ({ v: 1, u: 0 }), 100);
    burst.step(10_000);
    expect(burst.packets).toHaveLength(0);
    for (const v of [0, 1]) {
      const flow = new ObservedFlow([track], options);
      for (const now of [0, 16, 749, 750, 751, 10_000, 10_016]) {
        const drawn = snapshot(flow, now, { v, u: 0 });
        expect(drawn.length).toBeGreaterThan(0);
        expect(drawn.every((packet) => packet.value === v && !packet.unknown)).toBe(true);
        expect(drawn.every((packet) => packet.distance >= 0 && packet.distance < track.len)).toBe(true);
      }
    }
  });

  it("retains an earlier observation on each moving carrier while the live input changes", () => {
    const flow = new ObservedFlow([wire()], options);
    const before = snapshot(flow, 0, { v: 1, u: 0 });
    expect(before.every((packet) => packet.baseline)).toBe(true);
    const changed = snapshot(flow, 100, { v: 0, u: 1 });
    expect(changed.map((packet) => [packet.sequence, packet.value, packet.unknownMask])).toEqual(before.map((packet) => [packet.sequence, 1, 0]));
    const mixed = snapshot(flow, 800, { v: 0, u: 1 });
    expect(mixed).toContainEqual(expect.objectContaining({ sequence: 1, value: 0, unknown: true, unknownMask: 1, observedAt: 800, baseline: false }));
    expect(mixed.some((packet) => packet.sequence <= 0 && packet.value === 1 && packet.unknownMask === 0)).toBe(true);
  });

  it("moves the same stable slot through a turn without restarting, easing or changing identity", () => {
    const track = makeTrack([{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 8 }], 0, 1);
    const flow = new ObservedFlow([track], options);
    snapshot(flow, 0);
    const before = snapshot(flow, 990).find((packet) => packet.sequence === 0)!;
    const after = snapshot(flow, 1010).find((packet) => packet.sequence === 0)!;
    expect(after.slot).toBe(before.slot);
    expect(after.distance - before.distance).toBeCloseTo(.08);
    const a = sampleTrack(track, before.distance), b = sampleTrack(track, after.distance);
    expect(a.x).toBeCloseTo(3.96); expect(a.y).toBe(0);
    expect(b.x).toBe(4); expect(b.y).toBeCloseTo(.04);
  });

  it("shares the same sequence and distance phase across adjacent wire and internal-gate tracks", () => {
    const first = wire(4), next = makeTrack([{ x: 4, y: 0 }, { x: 4, y: 8 }], 1, 1);
    next.phaseOffset = first.len;
    const flow = new ObservedFlow([first, next], options);
    snapshot(flow, 0);
    const before = snapshot(flow, 999).find((packet) => packet.track === 0 && packet.sequence === 0)!;
    const after = snapshot(flow, 1001).find((packet) => packet.track === 1 && packet.sequence === 0)!;
    expect(first.len - before.distance).toBeCloseTo(.004);
    expect(after.distance).toBeCloseTo(.004);
    expect(conveyorPhase(1001, flow.opts.speed, flow.opts.gap, first.len)).toBeCloseTo(after.distance);
  });

  it.each([false, true])("keeps a captured value at a same-net handoff after the live source changes (reversed visit order: %s)", (reverse) => {
    const first = wire(10), next = makeTrack([{ x: 10, y: 0 }, { x: 15, y: 0 }], 0, 1);
    next.phaseOffset = 10;
    const flow = new ObservedFlow(reverse ? [next, first] : [first, next], options);
    const downstream = reverse ? 0 : 1;
    snapshot(flow, 0, { v: 0, u: 0 });
    snapshot(flow, 751, { v: 1, u: 0 });
    snapshot(flow, 2_499, { v: 1, u: 0 });
    const handedOff = snapshot(flow, 2_501, { v: 1, u: 0 }).find((packet) => packet.track === downstream && packet.sequence === 0)!;
    expect(handedOff).toMatchObject({ value: 0, unknownMask: 0, observedAt: 0, baseline: true });
    snapshot(flow, 3_249, { v: 1, u: 0 });
    const nextCarrier = snapshot(flow, 3_251, { v: 1, u: 0 }).find((packet) => packet.track === downstream && packet.sequence === 1)!;
    expect(nextCarrier).toMatchObject({ value: 1, unknownMask: 0, observedAt: 751, baseline: false });
  });

  it("shares only a real net's sample: the same sequence on another net retains its observed output", () => {
    const first = wire(10), output = wire(5, 1); output.phaseOffset = 10;
    const flow = new ObservedFlow([first, output], options);
    const read = (net: number) => ({ v: net === 0 ? 0 : 1, u: 0 });
    const seen: ObservedPacket[] = [];
    flow.step(0, read, () => undefined);
    flow.step(2_499, read, () => undefined);
    flow.step(2_501, read, (packet) => seen.push({ ...packet }));
    expect(seen.find((packet) => packet.track === 1 && packet.sequence === 0)).toMatchObject({ value: 1, unknownMask: 0 });
  });

  it("retains a partially unknown bus sample without substituting a complete X or the latest value", () => {
    const track = wire(); track.width = 4;
    const flow = new ObservedFlow([track], options);
    const before = snapshot(flow, 0, { v: 9, u: 2 });
    const after = snapshot(flow, 100, { v: 3, u: 0 });
    expect(before.every((packet) => packet.value === 9 && packet.unknownMask === 2)).toBe(true);
    expect(after.every((packet) => packet.value === 9 && packet.unknownMask === 2)).toBe(true);
  });

  it("bounds reusable slots globally and per track without rotating visible routes or leaking slots", () => {
    const tracks = Array.from({ length: 70 }, (_, index) => wire(4 + index, index));
    const flow = new ObservedFlow(tracks, { ...options, cap: 20, perTrack: 3 });
    const identities = new Set<ObservedPacket>(), read = vi.fn(() => ({ v: 0, u: 0 }));
    const routes = new Set<number>();
    for (let now = 0; now < 10_000; now += 17) {
      const counts = new Map<number, number>();
      const drawn = flow.step(now, read, (packet) => {
        identities.add(packet); routes.add(packet.track);
        counts.set(packet.track, (counts.get(packet.track) ?? 0) + 1);
      });
      expect(drawn).toBeLessThanOrEqual(20);
      expect(flow.observationCount).toBeLessThanOrEqual(drawn);
      expect(Math.max(0, ...counts.values())).toBeLessThanOrEqual(3);
    }
    expect(identities.size).toBeLessThanOrEqual(20);
    expect(routes.size).toBeLessThanOrEqual(20);
    expect(routes.has(0)).toBe(true);
    expect(Math.max(...routes)).toBeGreaterThan(60);
  });

  it("keeps the per-track budget at fractional path lengths without allocating an eighth boundary slot", () => {
    const track = wire(0.29394297065927605);
    const flow = new ObservedFlow([track], { ...options, gap: .01, perTrack: 7 });
    expect(snapshot(flow, 0)).toHaveLength(7);
    expect(flow.observationCount).toBeLessThanOrEqual(7);
    const slots = new Set<ObservedPacket>();
    for (let frame = 0; frame < 20; frame++) flow.step(frame * 20, () => ({ v: 0, u: 0 }), (packet) => slots.add(packet));
    expect(slots.size).toBeLessThanOrEqual(7);
  });

  it("ignores disconnected or empty routes and can be disabled by a zero host budget", () => {
    const tracks: Track[] = [wire(), wire(0), wire(10, -1)];
    const read = vi.fn(() => ({ v: 1, u: 0 }));
    const flow = new ObservedFlow(tracks, { ...options, cap: 0 });
    expect(flow.step(100, read, vi.fn())).toBe(0); expect(read).not.toHaveBeenCalled();
    const active = new ObservedFlow(tracks, options);
    expect(snapshot(active, 100).every((packet) => packet.track === 0)).toBe(true);
  });

  it("clears the observation epoch explicitly and tolerates backward frame timestamps", () => {
    const flow = new ObservedFlow([wire()], options);
    const before = snapshot(flow, 1_000);
    expect(snapshot(flow, 900)).toEqual(before);
    flow.clear();
    expect(flow.observationCount).toBe(0);
    const resumed = snapshot(flow, 0, { v: 0, u: 0 });
    expect(resumed.every((packet) => packet.baseline && packet.observedAt === 0 && packet.value === 0)).toBe(true);
  });
});

describe("transport path edges", () => {
  it("preserves the real direction when a route repeats its first or last point", () => {
    const track = makeTrack([{ x: 2, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 8 }, { x: 2, y: 8 }], 0, 1);
    for (const distance of [0, .001, track.len]) {
      const at = sampleTrack(track, distance);
      expect([at.dx, at.dy]).toEqual([0, 1]);
    }
  });
});
