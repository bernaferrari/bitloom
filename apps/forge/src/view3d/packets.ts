import type { Vec } from "../model/types";

/**
 * Shapez-style item flow, independent of three.js so it can be tested.
 *
 * Every wire is a "belt" (a Track). Whenever the value on a net changes, a packet leaves the
 * driver end of every belt on that net and rides to the reader end at a calm speed. Packets
 * carry the value they were born with, so you can literally watch 0s and 1s (or bus numbers)
 * travel through the factory.
 */

export interface Track {
  pts: Vec[];
  /** Cumulative length at each point. */
  cum: number[];
  len: number;
  net: number;
  width: number;
  /** Id of the hub delivery terminal this belt feeds, if any. */
  sink?: string;
}

export function makeTrack(pts: Vec[], net: number, width: number, sink?: string): Track {
  const cum = [0];
  for (let i = 1; i < pts.length; i++)
    cum.push(cum[i - 1]! + Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y));
  return { pts, cum, len: cum[cum.length - 1] ?? 0, net, width, sink };
}

export interface Sample {
  x: number;
  y: number;
  /** Unit direction of travel. */
  dx: number;
  dy: number;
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
    out.dx = 1;
    return out;
  }
  if (pts.length === 1 || d <= 0) {
    out.x = pts[0]!.x;
    out.y = pts[0]!.y;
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
  segDir(pts, lo, out);
  return out;
}

function segDir(pts: Vec[], i: number, out: Sample) {
  const a = pts[Math.max(0, i - 1)]!;
  const b = pts[Math.min(pts.length - 1, i)]!;
  const l = Math.hypot(b.x - a.x, b.y - a.y);
  out.dx = l > 0 ? (b.x - a.x) / l : 1;
  out.dy = l > 0 ? (b.y - a.y) / l : 0;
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
  if (unknown) return set(out, 2.4, 1.2, 0.15);
  if (width <= 1) return value ? set(out, 0.6, 3.2, 1.7) : set(out, 0.22, 0.3, 0.55);
  const n = Math.max(1, Math.min(31, width));
  const steps = Math.min(2 ** n, 12);
  const h = ((value % steps) / steps + 0.55) % 1;
  const [r, g, b] = hsl(h, 0.85, 0.6);
  const boost = 2.2;
  return set(out, r * boost, g * boost, b * boost);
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
