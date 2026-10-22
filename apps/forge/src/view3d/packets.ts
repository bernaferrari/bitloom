import type { Vec } from "../model/types";
import { conveyorPhase } from "../render/signalTransport";

export { conveyorPhase } from "../render/signalTransport";

/**
 * Shapez-style item flow, independent of three.js so it can be tested.
 *
 * Every wire is a "belt" (a Track). Whenever the value on a net changes, a packet leaves the
 * driver end of every belt on that net and rides to the reader end at a calm speed. Packets
 * carry the value they were born with, so you can literally watch 0s and 1s (or bus numbers)
 * travel through the factory.
 */

/** Optional elevation uses the same units as X/Y. Ordinary schematic tracks remain flat. */
export interface TrackPoint extends Vec { h?: number }

export interface Track {
  pts: TrackPoint[];
  /** Cumulative length at each point. */
  cum: number[];
  len: number;
  net: number;
  width: number;
  /** Id of the hub delivery terminal this belt feeds, if any. */
  sink?: string;
  /** Distance from the beginning of an adjoining route; keeps illustrative carriers in phase. */
  phaseOffset?: number;
}

export function makeTrack(pts: TrackPoint[], net: number, width: number, sink?: string): Track {
  const cum = [0];
  for (let i = 1; i < pts.length; i++)
    cum.push(cum[i - 1]! + Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y, (pts[i]!.h ?? 0) - (pts[i - 1]!.h ?? 0)));
  return { pts, cum, len: cum[cum.length - 1] ?? 0, net, width, sink };
}

export interface Sample {
  x: number;
  y: number;
  /** Unit direction of travel. */
  dx: number;
  dy: number;
  /** Elevation above the local surface, in track units. */
  h?: number;
}

/** Position and heading at distance d along a track (clamped). */
export function sampleTrack(
  t: Track,
  d: number,
  out: Sample = { x: 0, y: 0, dx: 1, dy: 0 },
): Sample {
  const { pts, cum } = t;
  if (pts.length === 0) {
    out.x = out.y = out.dy = 0;
    out.h = 0;
    out.dx = 1;
    return out;
  }
  if (pts.length === 1 || d <= 0) {
    out.x = pts[0]!.x;
    out.y = pts[0]!.y;
    out.h = pts[0]!.h ?? 0;
    segDir(pts, 1, out);
    return out;
  }
  // binary search the segment
  let lo = 1;
  let hi = pts.length - 1;
  if (d >= t.len) lo = hi;
  else
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid]! < d) lo = mid + 1;
      else hi = mid;
    }
  const a = pts[lo - 1]!;
  const b = pts[lo]!;
  const l = cum[lo]! - cum[lo - 1]!;
  const k = l > 0 ? Math.min(1, (d - cum[lo - 1]!) / l) : 1;
  out.x = a.x + (b.x - a.x) * k;
  out.y = a.y + (b.y - a.y) * k;
  out.h = (a.h ?? 0) + ((b.h ?? 0) - (a.h ?? 0)) * k;
  segDir(pts, lo, out);
  return out;
}

function segDir(pts: Vec[], i: number, out: Sample) {
  // Rounded paths may repeat endpoints. Keep the neighboring real heading instead of
  // turning a stationary sample east for one frame at a vertical start/end or join.
  for (let j = Math.max(1, i); j < pts.length; j++) {
    const a = pts[j - 1]!, b = pts[j]!;
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (length > 0) { out.dx = (b.x - a.x) / length; out.dy = (b.y - a.y) / length; return; }
  }
  for (let j = Math.min(i - 1, pts.length - 1); j > 0; j--) {
    const a = pts[j - 1]!, b = pts[j]!;
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (length > 0) { out.dx = (b.x - a.x) / length; out.dy = (b.y - a.y) / length; return; }
  }
  out.dx = 1;
  out.dy = 0;
}

export interface Packet {
  track: number;
  t0: number;
  /** Grid units per second. */
  speed: number;
  value: number;
  unknown: boolean;
  /** Captured per-bit unknown state; optional for callers using the original boolean API. */
  unknownMask?: number;
}

export interface FlowOptions {
  /** Global cap on packets in flight. */
  cap: number;
  /** Max packets on one belt. */
  perTrack: number;
  /** Calm base speed (grid units / s). */
  speed: number;
  /** Long belts speed up so no trip takes longer than this (ms). */
  maxTrip: number;
  /** A new value replaces the newest packet if it has not travelled this far yet (grid units). */
  minGap: number;
}

export const DEFAULT_FLOW: FlowOptions = {
  cap: 1200,
  perTrack: 6,
  speed: 7,
  maxTrip: 2600,
  minGap: 1.4,
};

export function speedFor(len: number, o: FlowOptions) {
  return Math.max(o.speed, len / (o.maxTrip / 1000));
}

export interface Arrival {
  track: number;
  value: number;
  unknown: boolean;
  unknownMask?: number;
}

export class PacketFlow {
  packets: Packet[] = [];
  private last = new Map<number, string>();
  private byNet = new Map<number, number[]>();
  private onTrack: number[] = [];

  constructor(
    public tracks: Track[],
    public opts: FlowOptions = DEFAULT_FLOW,
  ) {
    tracks.forEach((t, i) => {
      if (t.net < 0 || t.len <= 0) return;
      const list = this.byNet.get(t.net);
      if (list) list.push(i);
      else this.byNet.set(t.net, [i]);
    });
    this.onTrack = tracks.map(() => 0);
  }

  /**
   * Compare current net values with the previous observation and launch packets on every
   * belt of each net that changed. The first observation only records a baseline.
   * Returns how many packets were launched.
   */
  observe(
    valueOf: (net: number, width: number) => { v: number; u: number },
    now: number,
    onLaunch?: (track: number) => void,
  ): number {
    let spawned = 0;
    for (const [net, list] of this.byNet) {
      const width = this.tracks[list[0]!]!.width;
      const { v, u } = valueOf(net, width);
      const key = `${v}|${u}`;
      const prev = this.last.get(net);
      this.last.set(net, key);
      if (prev === undefined || prev === key) continue;
      for (const ti of list)
        if (this.launch(ti, v, u !== 0, now, u)) {
          spawned++;
          onLaunch?.(ti);
        }
    }
    return spawned;
  }

  /** Launch one packet on a belt. Returns false if it was merged into a fresh packet or capped. */
  launch(ti: number, value: number, unknown: boolean, now: number, unknownMask?: number): boolean {
    const t = this.tracks[ti]!;
    const speed = speedFor(t.len, this.opts);
    // a packet that has barely left just takes the newer value (keeps fast toggles calm)
    for (let i = this.packets.length - 1; i >= 0; i--) {
      const p = this.packets[i]!;
      if (p.track !== ti) continue;
      if (((now - p.t0) / 1000) * p.speed < this.opts.minGap) {
        p.value = value;
        p.unknown = unknown;
        p.unknownMask = unknownMask;
        return false;
      }
      break;
    }
    if (this.packets.length >= this.opts.cap || this.onTrack[ti]! >= this.opts.perTrack)
      return false;
    this.packets.push({
      track: ti,
      t0: now,
      speed,
      value,
      unknown,
      ...(unknownMask === undefined ? {} : { unknownMask }),
    });
    this.onTrack[ti]!++;
    return true;
  }

  /**
   * Advance to `now`: calls visit for every packet still travelling (distance along its belt and
   * progress 0..1), removes packets that arrived and returns them.
   */
  step(now: number, visit?: (p: Packet, d: number, progress: number) => void): Arrival[] {
    const arrived: Arrival[] = [];
    let w = 0;
    for (let i = 0; i < this.packets.length; i++) {
      const p = this.packets[i]!;
      const t = this.tracks[p.track]!;
      const d = Math.max(0, ((now - p.t0) / 1000) * p.speed);
      if (d >= t.len) {
        arrived.push({
          track: p.track,
          value: p.value,
          unknown: p.unknown,
          ...(p.unknownMask === undefined ? {} : { unknownMask: p.unknownMask }),
        });
        this.onTrack[p.track]!--;
        continue;
      }
      visit?.(p, d, d / t.len);
      this.packets[w++] = p;
    }
    this.packets.length = w;
    return arrived;
  }

  clear() {
    this.packets.length = 0;
    this.onTrack.fill(0);
  }
}

export interface ObservedFlowOptions {
  /** Global budget, including all wires and gate lanes in this observation. */
  cap: number;
  perTrack: number;
  /** Route units per second; constant around turns and across adjoining routes. */
  speed: number;
  /** Minimum spacing. The constructor may increase it consistently across the entire flow. */
  gap: number;
}

export const DEFAULT_OBSERVED_FLOW: ObservedFlowOptions = { cap: 400, perTrack: 12, speed: 7, gap: 3.2 };

export interface ObservedPacket extends Packet {
  /** Stable, bounded object-pool identity. Reused only after the previous carrier leaves. */
  slot: number;
  /** Integer carrier identity, shared across adjoining routes with matching phase offsets. */
  sequence: number;
  /** Real presentation time at which this value was observed, not a simulated propagation time. */
  observedAt: number;
  /** Initial route seeding represents the current observation, not fabricated earlier history. */
  baseline: boolean;
}

interface ObservationLane {
  track: number;
  slots: ObservedPacket[];
  initialized: boolean;
}

interface SharedObservation {
  net: number;
  sequence: number;
  value: number;
  unknownMask: number;
  observedAt: number;
  baseline: boolean;
  frame: number;
}

/** Periodic source observations for a steady conveyor, separate from captured change events.
 * A carrier retains its observed value until it leaves. Initial seeding makes a stable circuit
 * immediately readable; subsequent carriers latch real source samples without altering the engine.
 * The host gates frames for visibility/reduced motion, and can clear an observation epoch on resume.
 */
export class ObservedFlow {
  readonly opts: ObservedFlowOptions;
  private readonly lanes: ObservationLane[] = [];
  private readonly observations = new Map<number, Map<number, SharedObservation>>();
  private readonly liveObservations: SharedObservation[] = [];
  private readonly freeObservations: SharedObservation[] = [];
  private frame = 0;
  private lastTime: number | null = null;
  private readonly currentValues = new Map<number, { v: number; u: number }>();

  /** Shared same-net carrier samples still visible on at least one route; bounded by the slots. */
  get observationCount() { return this.liveObservations.length; }

  constructor(public readonly tracks: Track[], options: ObservedFlowOptions = DEFAULT_OBSERVED_FLOW) {
    const cap = Number.isFinite(options.cap) ? Math.max(0, Math.floor(options.cap)) : 0;
    const perTrack = Number.isFinite(options.perTrack) ? Math.max(0, Math.floor(options.perTrack)) : 0;
    const speed = Number.isFinite(options.speed) ? Math.max(0, options.speed) : 0;
    let gap = Number.isFinite(options.gap) && options.gap > 0 ? options.gap : DEFAULT_OBSERVED_FLOW.gap;
    this.opts = { cap, perTrack, speed, gap };
    if (!cap || !perTrack || !speed) return;

    const eligible = tracks.flatMap((track, index) => track.net >= 0 && track.len > 0 && Number.isFinite(track.len) ? [index] : []);
    // Over budget, keep a stable spread across the diagram. Rotating routes every frame
    // would itself make carriers disappear halfway through an otherwise unchanged wire.
    const selected = eligible.length > cap ? Array.from({ length: cap }, (_, index) => eligible[Math.floor(index * eligible.length / cap)]!) : eligible;
    const countAt = (spacing: number) => selected.reduce((count, index) => count + Math.ceil(tracks[index]!.len / spacing), 0);
    // A quotient such as 7.000000000000001 must not allocate an eighth pooled slot.
    for (const index of selected) gap = Math.max(gap, tracks[index]!.len / perTrack * (1 + Number.EPSILON));
    if (countAt(gap) > cap) {
      let low = gap, high = gap * 2;
      while (countAt(high) > cap) high *= 2;
      // One common spacing preserves phase continuity across wires and gate lanes.
      for (let iteration = 0; iteration < 40; iteration++) {
        const middle = (low + high) / 2;
        if (countAt(middle) > cap) low = middle; else high = middle;
      }
      gap = high;
    }
    this.opts.gap = gap;
    let slot = 0;
    for (const index of selected) {
      const count = Math.ceil(tracks[index]!.len / gap);
      const slots = Array.from({ length: count }, (): ObservedPacket => ({
        track: index, t0: 0, speed, value: 0, unknown: false, unknownMask: 0,
        slot: slot++, sequence: Number.NaN, observedAt: 0, baseline: true,
      }));
      this.lanes.push({ track: index, slots, initialized: false });
    }
    // Before a frame finishes, both its old and new sequences may be needed: a source
    // visit must not evict an older observation before a downstream lane can receive it.
    for (let index = 0; index < slot * 2; index++) this.freeObservations.push({
      net: -1, sequence: 0, value: 0, unknownMask: 0, observedAt: 0, baseline: true, frame: -1,
    });
  }

  /** Visitor receives reusable objects; copy fields if retaining an observation outside this frame. */
  step(now: number, valueOf: (net: number, width: number) => { v: number; u: number }, visit: (packet: ObservedPacket, distance: number, progress: number) => void, mode: "sampled" | "live" | "synchronized" = "sampled"): number {
    const time = Math.max(this.lastTime ?? 0, Number.isFinite(now) ? now : this.lastTime ?? 0);
    this.lastTime = time;
    const frame = ++this.frame;
    this.currentValues.clear();
    const { speed, gap } = this.opts;
    let drawn = 0;
    for (const lane of this.lanes) {
      const track = this.tracks[lane.track]!;
      if (track.net < 0 || !lane.slots.length) continue;
      if (mode === "synchronized") {
        // These are live value annotations, not simulated particles. One shared
        // presentation cycle prevents drawing length from masquerading as delay.
        let current = this.currentValues.get(track.net);
        if (!current) { current = valueOf(track.net, track.width); this.currentValues.set(track.net, current); }
        const packet = lane.slots[0]!;
        const cycle = time / 1800, progress = cycle - Math.floor(cycle);
        packet.sequence = Math.floor(cycle); packet.t0 = packet.sequence * 1800;
        packet.observedAt = time; packet.baseline = false;
        packet.value = current.v; packet.unknownMask = current.u; packet.unknown = current.u !== 0;
        visit(packet, progress * track.len, progress);
        drawn++;
        lane.initialized = true;
        continue;
      }
      const offset = track.phaseOffset ?? 0;
      const phase = conveyorPhase(time, speed, gap, offset);
      const newest = Math.floor((time * speed / 1000 - offset) / gap);
      let shared = this.observations.get(track.net);
      let read = false, value = 0, unknown = 0;
      for (let index = 0; index < lane.slots.length; index++) {
        const distance = phase + index * gap;
        if (distance >= track.len) break;
        const sequence = newest - index;
        const slot = ((sequence % lane.slots.length) + lane.slots.length) % lane.slots.length;
        const packet = lane.slots[slot]!;
        let observation = shared?.get(sequence);
        if (!observation) {
          if (!shared) { shared = new Map(); this.observations.set(track.net, shared); }
          observation = this.freeObservations.pop()!;
          observation.net = track.net;
          observation.sequence = sequence;
          if (packet.sequence === sequence) {
            observation.value = packet.value;
            observation.unknownMask = packet.unknownMask ?? 0;
            observation.observedAt = packet.observedAt;
            observation.baseline = packet.baseline;
          } else {
            if (!read) { const observed = valueOf(track.net, track.width); value = observed.v; unknown = observed.u; read = true; }
            observation.value = value;
            observation.unknownMask = unknown;
            observation.observedAt = time;
            observation.baseline = !lane.initialized;
          }
          shared.set(sequence, observation);
          this.liveObservations.push(observation);
        }
        if (mode === "live") {
          let current = this.currentValues.get(track.net);
          if (!current) { current = valueOf(track.net, track.width); this.currentValues.set(track.net, current); }
          observation.value = current.v;
          observation.unknownMask = current.u;
          observation.observedAt = time;
          observation.baseline = false;
        }
        observation.frame = frame;
        packet.sequence = sequence;
        packet.t0 = (sequence * gap + offset) / speed * 1000;
        packet.observedAt = observation.observedAt;
        packet.baseline = observation.baseline;
        packet.value = observation.value;
        packet.unknown = observation.unknownMask !== 0;
        packet.unknownMask = observation.unknownMask;
        visit(packet, distance, distance / track.len);
        drawn++;
      }
      lane.initialized = true;
    }
    let kept = 0;
    for (let index = 0; index < this.liveObservations.length; index++) {
      const observation = this.liveObservations[index]!;
      if (observation.frame === frame) this.liveObservations[kept++] = observation;
      else {
        const shared = this.observations.get(observation.net)!;
        shared.delete(observation.sequence);
        if (!shared.size) this.observations.delete(observation.net);
        this.freeObservations.push(observation);
      }
    }
    this.liveObservations.length = kept;
    return drawn;
  }

  /** Preserve the bounded pool but start a fresh, explicitly seeded observation on the next frame. */
  clear() {
    this.lastTime = null;
    this.frame = 0;
    this.observations.clear();
    this.currentValues.clear();
    for (const observation of this.liveObservations) this.freeObservations.push(observation);
    this.liveObservations.length = 0;
    for (const lane of this.lanes) {
      lane.initialized = false;
      for (const packet of lane.slots) packet.sequence = Number.NaN;
    }
  }
}

/**
 * Packet colour (linear RGB, may exceed 1 so bloom picks it up).
 * 1-bit: bright mint for 1, dim slate for 0. Buses: a hue per value, like Shapez colours.
 * Unknown/floating: amber.
 */
export function packetColor(
  value: number,
  unknown: boolean,
  width: number,
  out: [number, number, number] = [0, 0, 0],
): [number, number, number] {
  // The board's colours (--sig-*), in linear light for three.js instance colours.
  if (unknown) return set(out, 0.693, 0.254, 0);
  if (width <= 1) return value ? set(out, 0.0137, 0.392, 0.165) : set(out, 0.337, 0.356, 0.407);
  const n = Math.max(1, Math.min(31, width));
  const steps = Math.min(2 ** n, 12);
  const h = ((value % steps) / steps + 0.55) % 1;
  const [r, g, b] = hsl(h, 0.6, 0.45);
  return set(out, r ** 2.2, g ** 2.2, b ** 2.2);
}

function set(o: [number, number, number], r: number, g: number, b: number) {
  o[0] = r;
  o[1] = g;
  o[2] = b;
  return o;
}

function hsl(h: number, s: number, l: number): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}
