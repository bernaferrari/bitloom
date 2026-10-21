/**
 * Signal "packets": when the value on a wire changes, a small item travels from the driver to the reader,
 * like goods on a conveyor belt. This module is the pure bookkeeping (spawn, move, arrive) — drawing lives in
 * flowLayer.ts. No DOM here so it can be unit tested.
 */
import { mask } from "../model/library";
import { intersects, pointAtLength, type Rect, type Scene, type SceneNets, type WireInfo } from "./scene";
import type { Vec } from "../model/types";

export { conveyorPhase } from "../render/signalTransport";

/** Never keep more than this many packets alive. */
export const PACKET_CAP = 400;
/** World pixels per second (≈ 0.4 s for a typical 10-cell route at zoom 1). */
export const PACKET_SPEED = 260;
export const PACKET_MIN_MS = 280;
export const PACKET_MAX_MS = 800;
/** A wire never launches packets closer together than this (fast clocks would otherwise spam). */
export const PACKET_SPACING_MS = 90;

export interface Packet {
  wire: WireInfo;
  t0: number;
  dur: number;
  v: number;
  u: number;
  width: number;
}

export interface Arrival {
  wire: WireInfo;
  v: number;
  u: number;
  width: number;
  at: number;
}

export interface NetValues {
  v: ArrayLike<number>;
  u: ArrayLike<number>;
}

export interface SyncOptions {
  /** False under LOD / reduced motion: values are tracked but nothing is launched. */
  spawn: boolean;
  /** Only wires touching this rect (grid units) launch packets. */
  view?: Rect;
}

export const packetDuration = (lenPx: number) => Math.min(PACKET_MAX_MS, Math.max(PACKET_MIN_MS, (lenPx / PACKET_SPEED) * 1000));

/** Linear progress with a soft start, so packets look pushed rather than teleported. */
export const packetEase = (t: number) => (t < 0.15 ? (t * t) / 0.3 : t - 0.075) / 0.925;

export class PacketSystem {
  packets: Packet[] = [];
  /** Wires whose value changed during the last sync (lets the renderer skip redundant redraws). */
  changed = 0;
  private seeded = false;
  private last = new Map<string, { v: number; u: number }>();
  private lastSpawn = new Map<string, number>();
  private scene: Scene | null = null;

  /** Point the system at a (re)built scene. Switching circuits seeds values silently. */
  setScene(scene: Scene) {
    if (scene === this.scene) return;
    const prev = this.scene;
    this.scene = scene;
    if (!prev || prev.circuit.id !== scene.circuit.id) {
      this.packets = [];
      this.last.clear();
      this.lastSpawn.clear();
      this.seeded = false;
      return;
    }
    // Re-bind live packets to their (possibly re-routed) wires; drop packets on deleted wires.
    this.packets = this.packets.flatMap((p) => {
      const w = scene.wireById.get(p.wire.wire.id);
      return w ? [{ ...p, wire: w }] : [];
    });
    if (this.last.size > scene.wires.length * 2 + 64) {
      for (const id of this.last.keys()) if (!scene.wireById.has(id)) this.last.delete(id);
      for (const id of this.lastSpawn.keys()) if (!scene.wireById.has(id)) this.lastSpawn.delete(id);
    }
  }

  /**
   * Compare each wire's current value with the last one seen and launch packets on changes.
   * Returns the number of packets launched.
   */
  sync(nets: SceneNets, values: NetValues, now: number, opts: SyncOptions): number {
    const scene = this.scene;
    this.changed = 0;
    if (!scene) return 0;
    const seeding = !this.seeded;
    this.seeded = true;
    let spawned = 0;
    for (const w of scene.wires) {
      const net = nets.wire[w.idx] ?? -1;
      const v = net >= 0 ? values.v[net]! : 0;
      const u = net >= 0 ? values.u[net]! : mask(w.width);
      const id = w.wire.id;
      const prev = this.last.get(id);
      if (prev && prev.v === v && prev.u === u) continue;
      this.changed++;
      if (prev) {
        prev.v = v;
        prev.u = u;
      } else this.last.set(id, { v, u });
      if (seeding || !opts.spawn) continue;
      // A brand-new wire that carries nothing interesting stays quiet.
      if (!prev && v === 0) continue;
      if (u === mask(w.width)) continue; // floating: nothing to carry
      if (this.packets.length >= PACKET_CAP) continue;
      if (opts.view && !intersects(w, opts.view)) continue;
      const ls = this.lastSpawn.get(id);
      if (ls !== undefined && now - ls < PACKET_SPACING_MS) continue;
      this.lastSpawn.set(id, now);
      this.packets.push({ wire: w, t0: now, dur: packetDuration(w.len), v, u, width: w.width });
      spawned++;
    }
    return spawned;
  }

  /** Drop finished packets; returns the ones that just arrived. */
  step(now: number): Arrival[] {
    const arrivals: Arrival[] = [];
    let k = 0;
    for (const p of this.packets) {
      if (now - p.t0 >= p.dur) arrivals.push({ wire: p.wire, v: p.v, u: p.u, width: p.width, at: p.t0 + p.dur });
      else this.packets[k++] = p;
    }
    this.packets.length = k;
    return arrivals;
  }

  clear() {
    this.packets = [];
  }
}

/** Where a packet is right now (world px) and its progress 0..1. */
export function packetPos(p: Packet, now: number): { pos: Vec; t: number } {
  const t = Math.min(1, Math.max(0, (now - p.t0) / p.dur));
  return { pos: pointAtLength(p.wire, p.wire.len * packetEase(t)), t };
}
