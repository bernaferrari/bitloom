import { Engine } from "../sim/engine";
import type { Project } from "../model/types";
import { inputsFor, type Order } from "./hub";

/**
 * The hub's factory logic, independent of React so it can be tested.
 *
 * Each hub tick: every connected lane gets fresh inputs, then (if the hub has a CLK
 * terminal) one rising clock edge, then outputs are read. Lanes may be pipelined:
 * the hub figures out each lane's latency by matching outputs against recent inputs,
 * and only counts deliveries once a lane is locked on.
 */

export const MAX_LATENCY = 8;
/** Consecutive matches needed before a pipelined lane's latency is trusted. */
export const LOCK = 6;
/** A combinational lane must be right this many times in a row before it earns deliveries. */
export const TRUST = 3;

export interface Case {
  k: number;
  ins: number[];
  want: number[];
}

export interface LaneState {
  /** Memory of a stateful (stream) lane, and how many ticks since it was connected. */
  state: number[];
  session: number;
  hist: Case[];
  streak: number[];
  latency: number | null;
  lastBad?: { ins: number[]; want: number[]; got: number[] };
}

export type LaneStatus = "ok" | "warm" | "bad" | "idle" | "big";

export interface TickResult {
  status: LaneStatus[];
  /** Deliveries this tick: which item (k) and what the lane produced. */
  delivered: { lane: number; k: number; got: number[] }[];
}

export const inId = (lane: number, label: string) => `hub_i${lane}_${label}`;
export const outId = (lane: number, label: string) => `hub_o${lane}_${label}`;
export const CLK_ID = "hub_clk";

/** Hub tick period in ms: deeper logic (a longer critical path) runs slower. */
export function tickMs(critical: number) {
  return 120 + 60 * Math.max(0, critical);
}

export class HubSim {
  lanes: LaneState[] = [];
  next = 0;

  constructor(
    public order: Order,
    public laneCount: number,
  ) {
    for (let l = 0; l < laneCount; l++) this.lanes.push({ state: [], session: 0, hist: [], streak: Array(MAX_LATENCY + 1).fill(0), latency: null });
  }

  /** Item index for a lane this tick (scan orders paint pixels in order). */
  private itemFor(lane: number) {
    return this.order.scan ? (this.next + lane) % 256 : this.next * this.laneCount + lane + 1;
  }

  tick(engine: Engine, connected: boolean[], hasClock: boolean): TickResult {
    const o = this.order;
    const status: LaneStatus[] = [];
    const delivered: TickResult["delivered"] = [];
    // 1) feed every lane
    for (let l = 0; l < this.laneCount; l++) {
      if (!connected[l]) continue;
      const k = this.itemFor(l);
      const lane = this.lanes[l]!;
      const ins = o.feed ? o.feed(lane.state, lane.session) : inputsFor(o, k);
      let want: number[];
      if (o.stream) {
        // the hub resets a freshly connected lane on its first tick
        const r = o.inputs.findIndex((io) => io.label === "R");
        if (r >= 0) ins[r] = lane.session === 0 ? 1 : 0;
        const [next, out] = o.stream(lane.state, ins);
        lane.state = next;
        want = out;
      } else want = o.fn(ins, k);
      lane.session++;
      o.inputs.forEach((io, i) => engine.setInput(inId(l, io.label), ins[i]!));
      lane.hist.push({ k, ins, want });
      if (lane.hist.length > MAX_LATENCY + 1) lane.hist.shift();
    }
    // 2) one clock edge for pipelined designs
    if (hasClock) {
      engine.setInput(CLK_ID, 0);
      engine.setInput(CLK_ID, 1);
    }
    // 3) read and match
    for (let l = 0; l < this.laneCount; l++) {
      const lane = this.lanes[l]!;
      if (!connected[l]) {
        status.push("idle");
        lane.hist = [];
        lane.streak.fill(0);
        lane.latency = null;
        lane.state = [];
        lane.session = 0;
        continue;
      }
      const got = o.outputs.map((io) => {
        const { v, u } = engine.value(engine.netAt(outId(l, io.label), "i", "in"), io.bits);
        return u ? -1 : v;
      });
      const n = lane.hist.length;
      for (let L = 0; L <= MAX_LATENCY; L++) {
        const c = lane.hist[n - 1 - L];
        const ok = !!c && c.want.every((w, i) => w === got[i]);
        lane.streak[L] = ok ? lane.streak[L]! + 1 : 0;
      }
      if (!hasClock) {
        // Without a clock nothing can be delayed: results must be right immediately.
        lane.latency = 0;
      } else if (lane.latency === null || lane.streak[lane.latency] === 0) {
        // Pipelined: (re)lock onto the smallest latency with a convincing streak.
        const L = lane.streak.findIndex((s) => s >= LOCK);
        lane.latency = L >= 0 ? L : null;
      }
      const need = hasClock ? LOCK : TRUST;
      if (lane.latency !== null && lane.streak[lane.latency]! >= need) {
        const c = lane.hist[n - 1 - lane.latency]!;
        delivered.push({ lane: l, k: c.k, got });
        status.push("ok");
      } else {
        const building = lane.latency !== null ? lane.streak[lane.latency]! > 0 : hasClock && lane.streak.some((s) => s > 0);
        status.push(building ? "warm" : "bad");
        if (!building) {
          const c = lane.hist[n - 1]!;
          lane.lastBad = { ins: c.ins, want: c.want, got };
        }
      }
    }
    this.next++;
    return { status, delivered };
  }
}

/* ---------- Per-lane cost: only what actually feeds a lane counts ---------- */


/** Parts (root level) in the fan-in cone of a lane's outputs, stopping at hub terminals. */
export function laneCone(project: Project, lane: number): Set<string> {
  const c = project.circuits[project.main]!;
  const into = new Map<string, string[]>();
  for (const w of c.wires) into.set(w.to.part, [...(into.get(w.to.part) ?? []), w.from.part]);
  const cone = new Set<string>();
  const stack = c.parts.filter((p) => p.id.startsWith(`hub_o${lane}_`)).flatMap((p) => into.get(p.id) ?? []);
  while (stack.length) {
    const id = stack.pop()!;
    if (cone.has(id) || id.startsWith("hub_")) continue;
    cone.add(id);
    for (const src of into.get(id) ?? []) stack.push(src);
  }
  return cone;
}

/** Gates and critical path of one lane, counted inside chips too. */
export function laneCost(project: Project, lane: number) {
  const c = project.circuits[project.main]!;
  const cone = laneCone(project, lane);
  const keep = (id: string) => cone.has(id) || id.startsWith(`hub_i${lane}_`) || id.startsWith(`hub_o${lane}_`) || id === CLK_ID;
  const sub = { ...c, id: "lane_cost", parts: c.parts.filter((p) => keep(p.id)), wires: c.wires.filter((w) => keep(w.from.part) && keep(w.to.part)) };
  const e = new Engine();
  e.compile({ ...project, main: sub.id, circuits: { ...project.circuits, [sub.id]: sub } }, sub.id);
  const st = e.stats();
  return { gates: st.gates, critical: st.critical, parts: cone.size };
}
