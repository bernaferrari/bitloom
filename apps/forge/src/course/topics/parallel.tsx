import { layoutLength } from "../../layoutStyle";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { TopicContent } from "../content";
import { Bit, Goal, Slider, T, useSolveWhen, useTx, type WidgetProps } from "../kit";
import type { Text } from "../../i18n";
import { sfx } from "../../ui/sound";
import "./parallel.css";

/* =====================================================================
   PURE LOGIC (unit-tested in parallel.test.ts)
   ===================================================================== */

/* ---------- io: polling vs interrupts ---------- */

export const IO_T = 400;
export const KEY_TIMES = [23, 61, 66, 118, 150, 197, 235, 241, 290, 322, 351, 380];
export const POLL_COST = 2;
export const READ_COST = 2;
export const IRQ_COST = 4;
export const USEFUL_TARGET = 85;

export interface Busy {
  t0: number;
  t1: number;
  kind: "poll" | "read" | "irq";
}
export interface IoRun {
  caught: number[];
  lost: number[];
  /** When each key's fate was decided (read by the CPU, or overwritten/abandoned). */
  fate: { key: number; at: number; ok: boolean }[];
  busy: Busy[];
  useful: number;
}

export function simulatePolling(period: number, keys = KEY_TIMES, T = IO_T): IoRun {
  const caught: number[] = [];
  const lost: number[] = [];
  const busy: Busy[] = [];
  const fate: IoRun["fate"] = [];
  let pending: number | null = null;
  let k = 0;
  const arrive = () => {
    if (pending !== null)
      (lost.push(pending), fate.push({ key: pending, at: keys[k]!, ok: false }));
    pending = keys[k++]!;
  };
  for (let t = Math.max(1, period); t < T; t += Math.max(1, period)) {
    while (k < keys.length && keys[k]! <= t) arrive();
    busy.push({ t0: t, t1: t + POLL_COST, kind: "poll" });
    if (pending !== null) {
      busy.push({ t0: t + POLL_COST, t1: t + POLL_COST + READ_COST, kind: "read" });
      caught.push(pending);
      fate.push({ key: pending, at: t + POLL_COST, ok: true });
      pending = null;
    }
  }
  while (k < keys.length) arrive();
  if (pending !== null) (lost.push(pending), fate.push({ key: pending, at: T, ok: false }));
  const used = busy.reduce((s, b) => s + Math.max(0, Math.min(T, b.t1) - b.t0), 0);
  return { caught, lost, fate, busy, useful: Math.max(0, (100 * (T - used)) / T) };
}

export function simulateInterrupts(keys = KEY_TIMES, T = IO_T): IoRun {
  const busy: Busy[] = [];
  let free = 0;
  for (const k of keys) {
    const t0 = Math.max(k, free);
    busy.push({ t0, t1: t0 + IRQ_COST, kind: "irq" });
    free = t0 + IRQ_COST;
  }
  const used = busy.reduce((s, b) => s + b.t1 - b.t0, 0);
  return {
    caught: [...keys],
    lost: [],
    fate: busy.map((b, i) => ({ key: keys[i]!, at: b.t1, ok: true })),
    busy,
    useful: (100 * (T - used)) / T,
  };
}

export const ioGoalMet = (r: IoRun) => r.lost.length === 0 && r.useful >= USEFUL_TARGET;

/* ---------- io: interrupt sequence ---------- */

export const IRQ_ORDER = ["raise", "savexp", "jump", "push", "read", "pop", "ret"] as const;
export type IrqStep = (typeof IRQ_ORDER)[number];

/** Index of the first misplaced step, or -1 when the whole order is right. */
export function firstWrongStep(order: readonly string[]): number {
  for (let i = 0; i < IRQ_ORDER.length; i++) if (order[i] !== IRQ_ORDER[i]) return i;
  return -1;
}

/* ---------- io: memory-mapped I/O ---------- */

export const ADDR_RAM = 0x0100;
export const ADDR_LED = 0xff00;
export const ADDR_SCR = 0xff10;
export const SCR_LEN = 4;
export const LED_TARGET = 0b10100101;
export const SCR_TARGET = "GPU!";

export interface Mmio {
  leds: number;
  screen: number[];
  ram: number;
}
export const mmioInit = (): Mmio => ({ leds: 0, screen: Array(SCR_LEN).fill(32), ram: 0 });

export function mmioStore(s: Mmio, addr: number, value: number): Mmio {
  const v = value & 0xff;
  if (addr === ADDR_LED) return { ...s, leds: v };
  if (addr >= ADDR_SCR && addr < ADDR_SCR + SCR_LEN)
    return { ...s, screen: s.screen.map((c, i) => (i === addr - ADDR_SCR ? v : c)) };
  if (addr === ADDR_RAM) return { ...s, ram: v };
  return s;
}
export const screenText = (s: Mmio) => s.screen.map((c) => String.fromCharCode(c)).join("");

/* ---------- io: interrupt priorities ---------- */

export interface Device {
  id: string;
  icon: string;
  period: number;
  service: number;
  deadline: number;
}
export const DEVICES: Device[] = [
  { id: "disk", icon: "💽", period: 40, service: 9, deadline: 30 },
  { id: "key", icon: "⌨️", period: 40, service: 3, deadline: 40 },
  { id: "net", icon: "📡", period: 20, service: 4, deadline: 10 },
  { id: "audio", icon: "🔊", period: 10, service: 2, deadline: 4 },
];
export const PRIO_H = 40;

export interface PrioRun {
  /** For each device (index into the given list): executed time slots. */
  slots: number[][];
  /** Per device, per job: { release, finish, missed } */
  jobs: { release: number; finish: number; missed: boolean }[][];
  misses: number;
}

/** Preemptive fixed-priority interrupt service; `order[0]` is the highest priority (indices into devs). */
export function simulatePriorities(order: number[], devs = DEVICES, H = PRIO_H): PrioRun {
  const n = devs.length;
  const slots: number[][] = devs.map(() => []);
  const jobs: PrioRun["jobs"] = devs.map(() => []);
  const left = devs.map(() => 0);
  const cur = devs.map(() => -1);
  for (let t = 0; t < H; t++) {
    for (let d = 0; d < n; d++) {
      const dev = devs[d]!;
      if (t % dev.period === 0) {
        if (left[d]! > 0) {
          const j = jobs[d]![cur[d]!]!;
          j.missed = true;
        }
        jobs[d]!.push({ release: t, finish: -1, missed: false });
        cur[d] = jobs[d]!.length - 1;
        left[d] = dev.service;
      }
    }
    const run = order.find((d) => left[d]! > 0);
    if (run === undefined) continue;
    slots[run]!.push(t);
    left[run]!--;
    if (left[run] === 0) {
      const j = jobs[run]![cur[run]!]!;
      j.finish = t + 1;
      if (j.finish - j.release > devs[run]!.deadline) j.missed = true;
    }
  }
  for (let d = 0; d < n; d++) if (left[d]! > 0) jobs[d]![cur[d]!]!.missed = true;
  const misses = jobs.reduce((s, js) => s + js.filter((j) => j.missed).length, 0);
  return { slots, jobs, misses };
}

/* ---------- comm: shared bus arbitration ---------- */

export interface BusJob {
  dev: number;
  release: number;
  need: number;
  deadline: number;
}
export const BUS_CYCLES = 12;
export const BUS_DEVS = [
  { id: "cpu", icon: "🧠" },
  { id: "gpu", icon: "🎮" },
  { id: "disk", icon: "💽" },
];
export const BUS_JOBS: BusJob[] = [
  { dev: 0, release: 0, need: 2, deadline: 4 },
  { dev: 0, release: 4, need: 2, deadline: 8 },
  { dev: 0, release: 8, need: 2, deadline: 12 },
  { dev: 1, release: 0, need: 3, deadline: 7 },
  { dev: 2, release: 0, need: 3, deadline: 10 },
];

export interface BusState {
  done: number[];
  finish: number[];
  missed: boolean[];
}

/** Replay a list of grants (device index per cycle, -1 = idle). */
export function busReplay(grants: number[], jobs = BUS_JOBS): BusState {
  const done = jobs.map(() => 0);
  const finish = jobs.map(() => -1);
  for (let c = 0; c < grants.length; c++) {
    const j = activeJob(grants[c]!, c, done, jobs);
    if (j < 0) continue;
    done[j]!++;
    if (done[j] === jobs[j]!.need) finish[j] = c + 1;
  }
  const now = grants.length;
  const missed = jobs.map((jb, i) =>
    finish[i]! >= 0 ? finish[i]! > jb.deadline : now >= jb.deadline,
  );
  return { done, finish, missed };
}

/** The job a device would work on at cycle c (earliest released unfinished), or -1. */
export function activeJob(dev: number, c: number, done: number[], jobs = BUS_JOBS): number {
  for (let i = 0; i < jobs.length; i++) {
    const j = jobs[i]!;
    if (j.dev === dev && j.release <= c && done[i]! < j.need) return i;
  }
  return -1;
}

/** Fixed-priority arbiter: the lowest device index with pending work always wins. */
export function fixedPriorityGrants(
  jobs = BUS_JOBS,
  cycles = BUS_CYCLES,
  devs = BUS_DEVS.length,
): number[] {
  const grants: number[] = [];
  for (let c = 0; c < cycles; c++) {
    const done = busReplay(grants, jobs).done;
    let g = -1;
    for (let d = 0; d < devs && g < 0; d++) if (activeJob(d, c, done, jobs) >= 0) g = d;
    grants.push(g);
  }
  return grants;
}

/** Earliest-deadline-first: a schedule that meets every deadline when one exists. */
export function edfGrants(jobs = BUS_JOBS, cycles = BUS_CYCLES, devs = BUS_DEVS.length): number[] {
  const grants: number[] = [];
  for (let c = 0; c < cycles; c++) {
    const done = busReplay(grants, jobs).done;
    let best = -1;
    let bestD = Infinity;
    for (let d = 0; d < devs; d++) {
      const j = activeJob(d, c, done, jobs);
      if (j >= 0 && jobs[j]!.deadline < bestD) {
        bestD = jobs[j]!.deadline;
        best = d;
      }
    }
    grants.push(best);
  }
  return grants;
}

/* ---------- comm: network topologies ---------- */

export const NET_N = 8;
export type Edge = [number, number];
export const ekey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);

export function hopMatrix(n: number, edges: Edge[]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a]!.push(b);
    adj[b]!.push(a);
  }
  return Array.from({ length: n }, (_, s) => {
    const d = Array(n).fill(Infinity);
    d[s] = 0;
    const q = [s];
    while (q.length) {
      const u = q.shift()!;
      for (const v of adj[u]!) if (d[v] === Infinity) ((d[v] = d[u] + 1), q.push(v));
    }
    return d;
  });
}

export function netStats(n: number, edges: Edge[]) {
  const h = hopMatrix(n, edges);
  let diameter = 0;
  let far: Edge = [0, 0];
  let sum = 0;
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) {
      const d = h[a]![b]!;
      sum += d;
      if (d > diameter) ((diameter = d), (far = [a, b]));
    }
  const degree = Array(n).fill(0) as number[];
  for (const [a, b] of edges) (degree[a]!++, degree[b]!++);
  return {
    diameter,
    far,
    avgHops: sum / ((n * (n - 1)) / 2),
    bisection: bisection(n, edges),
    wires: edges.length,
    maxDegree: Math.max(...degree),
    degree,
  };
}

/** Fewest links cut by any split of the nodes into two equal halves. */
export function bisection(n: number, edges: Edge[]): number {
  let best = Infinity;
  for (let m = 0; m < 1 << n; m++) {
    if (popcount(m) !== n / 2 || !(m & 1)) continue;
    let cut = 0;
    for (const [a, b] of edges) if (((m >> a) & 1) !== ((m >> b) & 1)) cut++;
    best = Math.min(best, cut);
  }
  return best;
}
const popcount = (x: number) => {
  let c = 0;
  for (; x; x &= x - 1) c++;
  return c;
};

export const NET_PRESETS: Record<"ring" | "mesh" | "tree" | "xbar", Edge[]> = {
  ring: Array.from({ length: NET_N }, (_, i) => [i, (i + 1) % NET_N] as Edge),
  mesh: [
    [0, 1],
    [1, 2],
    [2, 3],
    [4, 5],
    [5, 6],
    [6, 7],
    [0, 7],
    [1, 6],
    [2, 5],
    [3, 4],
  ],
  tree: [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
    [3, 7],
  ],
  xbar: Array.from({ length: NET_N }, (_, a) =>
    Array.from({ length: NET_N - a - 1 }, (_, k) => [a, a + k + 1] as Edge),
  ).flat(),
};

export interface NetRound {
  wires: number;
  diameter: number;
  ports: number;
}
export const NET_ROUNDS: NetRound[] = [
  { wires: 8, diameter: 4, ports: 2 },
  { wires: 12, diameter: 2, ports: 3 },
];
export function netRoundMet(r: NetRound, edges: Edge[]) {
  const s = netStats(NET_N, edges);
  return s.wires <= r.wires && s.diameter <= r.diameter && s.maxDegree <= r.ports;
}

/* ---------- comm: 4-phase REQ/ACK handshake ---------- */

export const HS_MESSAGE = "GPU";
export type HsAction = "data" | "req1" | "req0";
export type HsError = "dataWhileBusy" | "reqNoData" | "reqTooEarly" | "dropTooEarly" | "nothing";
export interface Hs {
  req: 0 | 1;
  ack: 0 | 1;
  /** Byte currently driven on the data wires (null = nothing new yet). */
  data: number | null;
  /** Index of the next character to send. */
  next: number;
  received: string;
  errors: number;
}
export const hsInit = (): Hs => ({ req: 0, ack: 0, data: null, next: 0, received: "", errors: 0 });

/** The sender (you) acts. Errors abort the current byte and reset the wires. */
export function hsSend(s: Hs, a: HsAction, msg = HS_MESSAGE): { s: Hs; err?: HsError } {
  const fail = (err: HsError) => ({
    s: { ...s, req: 0 as const, ack: 0 as const, data: null, errors: s.errors + 1 },
    err,
  });
  if (a === "data") {
    if (s.req || s.ack) return fail("dataWhileBusy");
    if (s.next >= msg.length) return { s, err: "nothing" };
    return { s: { ...s, data: msg.charCodeAt(s.next) } };
  }
  if (a === "req1") {
    if (s.req) return { s, err: "nothing" };
    if (s.ack) return fail("reqTooEarly");
    if (s.data === null) return fail("reqNoData");
    return { s: { ...s, req: 1 } };
  }
  if (!s.req) return { s, err: "nothing" };
  if (!s.ack) return fail("dropTooEarly");
  return { s: { ...s, req: 0, data: null } };
}

/** The receiver's next move, or null if it is waiting for you. */
export function hsReceive(s: Hs): Hs | null {
  if (s.req && !s.ack)
    return {
      ...s,
      ack: 1,
      received: s.received + String.fromCharCode(s.data ?? 63),
      next: s.next + 1,
    };
  if (!s.req && s.ack) return { ...s, ack: 0 };
  return null;
}
export const hsDone = (s: Hs, msg = HS_MESSAGE) => s.received === msg && !s.req && !s.ack;

/* ---------- parallel: Amdahl ---------- */

export const amdahl = (p: number, n: number) => 1 / (1 - p + p / n);
export const CORE_PRICE = 2;
export const BUDGET = 100;
export const MAX_CORES = 50;
export const REWRITES = [
  { p: 0.9, cost: 0 },
  { p: 0.95, cost: 20 },
  { p: 0.98, cost: 40 },
  { p: 0.99, cost: 70 },
];
export const AMDAHL_ROUNDS = [
  { target: 5, rewrites: false },
  { target: 12, rewrites: true },
];
export const amdahlCost = (n: number, level: number) => n * CORE_PRICE + REWRITES[level]!.cost;
export const amdahlMet = (round: number, n: number, level: number) => {
  const r = AMDAHL_ROUNDS[round]!;
  return (
    amdahl(REWRITES[level]!.p, n) >= r.target - 1e-9 &&
    amdahlCost(n, level) <= BUDGET &&
    (r.rewrites || level === 0)
  );
};

/* ---------- parallel: SIMD shader ---------- */

export type Rgb = [number, number, number];
export const IMG_W = 8;
export const IMG_N = IMG_W * IMG_W;

/** A small, colourful test picture: sky gradient, a sun, a green hill. */
export const PICTURE: Rgb[] = Array.from({ length: IMG_N }, (_, i) => {
  const x = i % IMG_W;
  const y = Math.floor(i / IMG_W);
  if ((x - 5.5) ** 2 + (y - 2) ** 2 < 2.6) return [255, 214, 60];
  if (y >= (x > 3 ? 5 : 6)) return [40 + x * 12, 170 - y * 6, 60];
  return [40 + y * 22, 90 + y * 14, 240 - y * 18];
});

export const SIMD_OPS = {
  r: { label: "v = r", f: (_v: number, p: Rgb) => p[0] },
  g: { label: "v += g", f: (v: number, p: Rgb) => v + p[1] },
  b: { label: "v += b", f: (v: number, p: Rgb) => v + p[2] },
  div3: { label: "v ÷= 3", f: (v: number) => Math.floor(v / 3) },
  inv: { label: "v = 255 − v", f: (v: number) => 255 - v },
  th: { label: "v > 127 ?", f: (v: number) => (v > 127 ? 255 : 0) },
  th3: { label: "v > 383 ?", f: (v: number) => (v > 383 ? 255 : 0) },
} as const;
export type SimdOp = keyof typeof SIMD_OPS;
export const SIMD_PALETTE: SimdOp[] = ["r", "g", "b", "div3", "inv", "th", "th3"];
export const LANE_OPTIONS = [1, 2, 4, 8, 16];

export function runShader(prog: SimdOp[], p: Rgb): number {
  let v = 0;
  for (const op of prog) v = SIMD_OPS[op].f(v, p);
  return Math.max(0, Math.min(255, v));
}
export const simdCycles = (progLen: number, lanes: number, n = IMG_N) =>
  Math.ceil(n / lanes) * progLen;

export const SIMD_ROUNDS: { ref: SimdOp[]; budget: number }[] = [
  { ref: ["r", "g", "b", "div3"], budget: 16 },
  { ref: ["r", "g", "b", "div3", "inv"], budget: 20 },
  { ref: ["r", "g", "b", "div3", "th"], budget: 16 },
];
export const shaderMatches = (prog: SimdOp[], ref: SimdOp[], img = PICTURE) =>
  prog.length > 0 && img.every((p) => runShader(prog, p) === runShader(ref, p));
export const simdMet = (round: number, prog: SimdOp[], lanes: number) => {
  const r = SIMD_ROUNDS[round]!;
  return shaderMatches(prog, r.ref) && simdCycles(prog.length, lanes) <= r.budget;
};

/* ---------- parallel: divergence ---------- */

export type Form = "branch" | "select";
export const WARP = 8;
export const DIV_BUDGET = 100;
export interface DivCycle {
  label: string;
  mask: boolean[];
}

const SKY_OPS = ["sky.r", "sky.g", "sky.b", "sky.mix"];
const GND_OPS = ["grass.r", "grass.g", "grass.b", "grass.mix"];

/** Instruction-by-instruction trace of one warp (one row of 8 pixels, lanes = x). */
export function warpTrace(y: number, sky: Form, stripes: Form): DivCycle[] {
  const all = Array(WARP).fill(true) as boolean[];
  const cyc: DivCycle[] = [{ label: "load", mask: all }];
  const isSky = y < 4;
  const skyMask = all.map(() => isSky);
  const gndMask = all.map(() => !isSky);
  // Block 1: depends only on y → every lane in the warp agrees.
  if (sky === "branch") {
    cyc.push({ label: "test y<4", mask: all }, { label: "branch", mask: all });
    if (skyMask.some(Boolean)) {
      for (const op of SKY_OPS) cyc.push({ label: op, mask: skyMask });
      cyc.push({ label: "jump", mask: skyMask });
    }
    if (gndMask.some(Boolean)) for (const op of GND_OPS) cyc.push({ label: op, mask: gndMask });
  } else {
    cyc.push({ label: "test y<4", mask: all });
    for (const op of SKY_OPS) cyc.push({ label: op, mask: all });
    for (const op of GND_OPS) cyc.push({ label: op, mask: all });
    cyc.push({ label: "select", mask: all });
  }
  // Block 2: depends on x → lanes disagree.
  const odd = all.map((_, x) => x % 2 === 1);
  const even = odd.map((o) => !o);
  if (stripes === "branch") {
    cyc.push({ label: "test x odd", mask: all }, { label: "branch", mask: all });
    cyc.push({ label: "c += 40", mask: odd }, { label: "jump", mask: odd });
    cyc.push({ label: "c −= 40", mask: even }, { label: "reconverge", mask: all });
  } else {
    cyc.push(
      { label: "test x odd", mask: all },
      { label: "a = c + 40", mask: all },
      { label: "b = c − 40", mask: all },
      { label: "select", mask: all },
    );
  }
  cyc.push({ label: "store", mask: all });
  return cyc;
}
export const divCycles = (sky: Form, stripes: Form) =>
  Array.from({ length: IMG_W }, (_, y) => warpTrace(y, sky, stripes).length).reduce(
    (a, b) => a + b,
    0,
  );
export function divUtilisation(sky: Form, stripes: Form) {
  let active = 0;
  let total = 0;
  for (let y = 0; y < IMG_W; y++)
    for (const c of warpTrace(y, sky, stripes)) {
      total += WARP;
      active += c.mask.filter(Boolean).length;
    }
  return active / total;
}
/** Both forms compute the same picture. */
export function stripesPixel(x: number, y: number): Rgb {
  const base: Rgb = y < 4 ? [70 + y * 20, 130 + y * 15, 245] : [60, 150 - (y - 4) * 12, 70];
  const d = x % 2 === 1 ? 40 : -40;
  return base.map((c) => Math.max(0, Math.min(255, c + d))) as Rgb;
}

/* ---------- parallel: MSI coherence ---------- */

export type Msi = "M" | "S" | "I";
export interface Coh {
  st: [Msi, Msi];
  val: [number, number];
  mem: number;
  /** The value the most recent write produced — what every read must see. */
  truth: number;
}
export type BusAct = "hit" | "busrd" | "busrdx";
export interface CohOp {
  core: 0 | 1;
  write?: number;
}
export const COH_PROGRAM: CohOp[] = [
  { core: 0 },
  { core: 1 },
  { core: 0, write: 7 },
  { core: 1 },
  { core: 1, write: 9 },
  { core: 0 },
  { core: 0 },
];
export const cohInit = (): Coh => ({ st: ["I", "I"], val: [0, 0], mem: 5, truth: 5 });

export interface CohResult {
  s: Coh;
  /** "nocopy": tried to hit on an invalid line. "stale": a read returned an old value. */
  err?: "nocopy" | "stale";
  flushed?: 0 | 1;
  invalidated?: 0 | 1;
  readValue?: number;
}

export function cohApply(s: Coh, op: CohOp, act: BusAct): CohResult {
  const me = op.core;
  const other = (1 - me) as 0 | 1;
  const st = [...s.st] as [Msi, Msi];
  const val = [...s.val] as [number, number];
  let mem = s.mem;
  let flushed: 0 | 1 | undefined;
  let invalidated: 0 | 1 | undefined;
  if (act === "hit") {
    if (st[me] === "I") return { s, err: "nocopy" };
  } else {
    if (st[other] === "M") {
      mem = val[other];
      flushed = other;
      st[other] = "S";
    }
    if (act === "busrdx" && st[other] !== "I") {
      st[other] = "I";
      invalidated = other;
    }
    val[me] = mem;
    st[me] = act === "busrdx" ? "M" : "S";
  }
  if (op.write !== undefined) {
    val[me] = op.write;
    st[me] = "M";
    return { s: { st, val, mem, truth: op.write }, flushed, invalidated };
  }
  const readValue = val[me];
  const next = { st, val, mem, truth: s.truth };
  return readValue === s.truth
    ? { s: next, flushed, invalidated, readValue }
    : { s: next, err: "stale", flushed, invalidated, readValue };
}

/** The textbook MSI choice: hit when the line allows it, otherwise the right bus request. */
export function msiCorrect(s: Coh, op: CohOp): BusAct {
  const mine = s.st[op.core];
  if (op.write !== undefined) return mine === "M" ? "hit" : "busrdx";
  return mine === "I" ? "busrd" : "hit";
}

/* ---------- parallel: the GPU finale ---------- */

export const GPU_W = 32;
export const GPU_N = GPU_W * GPU_W;
export const GPU_BUDGET = 200;
export const GPU_LANES = [1, 4, 16, 64, 256];

export const GPU_LAYERS = {
  bg: [
    { id: "black", ops: 0 },
    { id: "sky", ops: 2 },
    { id: "checker", ops: 2 },
  ],
  shape: [
    { id: "none", ops: 0 },
    { id: "sun", ops: 4 },
    { id: "ring", ops: 5 },
  ],
  fx: [
    { id: "none", ops: 0 },
    { id: "glow", ops: 3 },
    { id: "stripes", ops: 2 },
  ],
} as const;
export type GpuPick = { bg: number; shape: number; fx: number };
export const GPU_TARGET: GpuPick = { bg: 1, shape: 1, fx: 1 };
export const gpuOps = (p: GpuPick) =>
  1 + GPU_LAYERS.bg[p.bg]!.ops + GPU_LAYERS.shape[p.shape]!.ops + GPU_LAYERS.fx[p.fx]!.ops;
export const gpuCycles = (p: GpuPick, lanes: number) => Math.ceil(GPU_N / lanes) * gpuOps(p);

/** The shader every lane runs: one pixel in, one colour out. t animates the scene. */
export function gpuShade(p: GpuPick, x: number, y: number, t = 0): Rgb {
  const u = (x + 0.5) / GPU_W;
  const v = (y + 0.5) / GPU_W;
  let c: Rgb;
  const bg = GPU_LAYERS.bg[p.bg]!.id;
  if (bg === "sky")
    c = [
      Math.round(255 * (0.15 + 0.85 * v)),
      Math.round(255 * (0.1 + 0.45 * v)),
      Math.round(255 * (0.55 - 0.25 * v)),
    ];
  else if (bg === "checker") c = (x >> 2) % 2 === (y >> 2) % 2 ? [40, 44, 70] : [90, 96, 140];
  else c = [8, 10, 18];
  const cx = 0.5 + 0.18 * Math.sin(t);
  const cy = 0.55 - 0.12 * Math.cos(t);
  const d = Math.hypot(u - cx, v - cy);
  const shape = GPU_LAYERS.shape[p.shape]!.id;
  const fx = GPU_LAYERS.fx[p.fx]!.id;
  if (fx === "glow" && shape !== "none") {
    const g = Math.max(0, 1 - d / 0.45) ** 2;
    c = c.map((k, i) => k + g * [255, 190, 90][i]!) as Rgb;
  }
  if (shape === "sun" && d < 0.2) c = [255, 236, 140];
  if (shape === "ring" && Math.abs(d - 0.24) < 0.05) c = [124, 200, 255];
  if (fx === "stripes" && y % 4 === 0) c = c.map((k) => k * 0.5) as Rgb;
  return c.map((k) => Math.max(0, Math.min(255, Math.round(k)))) as Rgb;
}
export const gpuSame = (a: GpuPick, b: GpuPick) =>
  a.bg === b.bg && a.shape === b.shape && a.fx === b.fx;
export const gpuMet = (p: GpuPick, lanes: number) =>
  gpuSame(p, GPU_TARGET) && gpuCycles(p, lanes) <= GPU_BUDGET;

/* =====================================================================
   SHARED UI HELPERS
   ===================================================================== */

/** A 0→1 progress value driven by requestAnimationFrame. pos = -1 when idle. */
function usePlayer() {
  const [pos, setPos] = useState(-1);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const play = (ms: number, done?: () => void) => {
    cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      setPos(p);
      if (p < 1) raf.current = requestAnimationFrame(step);
      else done?.();
    };
    setPos(0);
    raf.current = requestAnimationFrame(step);
  };
  const reset = () => {
    cancelAnimationFrame(raf.current);
    setPos(-1);
  };
  return { pos, play, reset, playing: pos >= 0 && pos < 1 };
}

/** Advance to the next round shortly after the current one is beaten. */
function useRoundAdvance(
  met: boolean,
  round: number,
  rounds: number,
  setRound: (r: number) => void,
  delay = 1100,
) {
  const set = useRef(setRound);
  set.current = setRound;
  useEffect(() => {
    if (!met || round >= rounds) return;
    sfx("pass");
    const id = setTimeout(() => set.current(round + 1), delay);
    return () => clearTimeout(id);
  }, [met, round, rounds, delay]);
}

const hex4 = (a: number) => `0x${a.toString(16).toUpperCase().padStart(4, "0")}`;
const rgb = (c: Rgb) => `rgb(${c[0]},${c[1]},${c[2]})`;
const gray = (v: number) => `rgb(${v},${v},${v})`;

function Readout({ v, label, tone }: { v: ReactNode; label: ReactNode; tone?: "accent" | "warn" }) {
  return (
    <div className={`readout${tone ? ` ${tone}` : ""}`}>
      <b>{v}</b>
      <span>{label}</span>
    </div>
  );
}

function Seg<V extends string | number>({
  value,
  options,
  onChange,
  render,
}: {
  value: V;
  options: readonly V[];
  onChange: (v: V) => void;
  render?: (v: V) => ReactNode;
}) {
  return (
    <div className="par-seg" role="radiogroup">
      {options.map((o) => (
        <button
          key={String(o)}
          role="radio"
          aria-checked={o === value}
          className={o === value ? "on" : ""}
          onClick={() => {
            if (o !== value) sfx("click");
            onChange(o);
          }}
        >
          {render ? render(o) : String(o)}
        </button>
      ))}
    </div>
  );
}

/* =====================================================================
   L18 — DEVICES & INTERRUPTS
   ===================================================================== */

/* ---------- io-poll ---------- */

export function IoPoll({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [mode, setMode] = useState<"poll" | "irq">("poll");
  const [period, setPeriod] = useState(40);
  const [done, setDone] = useState(false);
  const player = usePlayer();
  const run = useMemo(
    () => (mode === "poll" ? simulatePolling(period) : simulateInterrupts()),
    [mode, period],
  );
  useSolveWhen(done && ioGoalMet(run), onSolve, solved);

  const reconfigure = (fn: () => void) => {
    player.reset();
    setDone(false);
    fn();
  };
  const go = () => {
    setDone(false);
    sfx("click");
    player.play(2600, () => {
      setDone(true);
      sfx(ioGoalMet(run) ? "pass" : "fail");
    });
  };
  const now = player.pos < 0 ? 0 : player.pos * IO_T;
  const seen = run.fate.filter((f) => f.at <= now);
  const caughtNow = seen.filter((f) => f.ok).length;
  const lostNow = seen.filter((f) => !f.ok).length;
  const usedNow = run.busy.reduce((s, b) => s + Math.max(0, Math.min(now, b.t1) - b.t0), 0);
  const usefulNow = now > 0 ? (100 * (now - usedNow)) / now : 100;
  const useful = done ? run.useful : usefulNow;
  const X = (v: number) => 10 + (v / IO_T) * 380;
  const polls = run.busy.filter((b) => b.kind === "poll");
  const verdict = !done
    ? null
    : ioGoalMet(run)
      ? T(
          "Every key caught, and the game kept almost all the CPU. That's what interrupts are for!",
          "Todas as teclas pegas e o jogo ficou com quase toda a CPU. É para isso que servem interrupções!",
          "Toutes les touches attrapées, et le jeu garde presque tout le CPU. Voilà à quoi servent les interruptions !",
        )
      : run.lost.length > 0
        ? T(
            "Too slow: a new key overwrote one you hadn't read yet. Check more often…",
            "Devagar demais: uma tecla nova apagou outra que você ainda não tinha lido. Verifique mais vezes…",
            "Trop lent : une nouvelle touche a écrasé une touche pas encore lue. Vérifie plus souvent…",
          )
        : T(
            "No keys lost — but all that checking ate the game's CPU time. Is there a way to not check at all?",
            "Nenhuma tecla perdida — mas tanta verificação comeu o tempo de CPU do jogo. Dá para não verificar nunca?",
            "Aucune touche perdue — mais toutes ces vérifications ont mangé le temps du jeu. Peut-on ne jamais vérifier ?",
          );
  return (
    <div className="forge-w">
      <Goal
        text={T(
          `Catch all ${KEY_TIMES.length} key presses AND leave at least ${USEFUL_TARGET}% of the CPU for the game.`,
          `Pegue as ${KEY_TIMES.length} teclas E deixe pelo menos ${USEFUL_TARGET}% da CPU para o jogo.`,
          `Attrape les ${KEY_TIMES.length} touches ET laisse au moins ${USEFUL_TARGET} % du CPU au jeu.`,
        )}
        done={solved}
        sub={
          done ? `${run.caught.length}/${KEY_TIMES.length} · ${run.useful.toFixed(0)}%` : undefined
        }
      />
      <div className="w-row">
        <button
          className={`toggle-big par-mode${mode === "poll" ? " on" : ""}`}
          onClick={() => reconfigure(() => setMode("poll"))}
        >
          🔁 {t(T("Polling", "Polling (consulta)", "Scrutation"))}
        </button>
        <button
          className={`toggle-big par-mode${mode === "irq" ? " on" : ""}`}
          onClick={() => reconfigure(() => setMode("irq"))}
        >
          🔔 {t(T("Interrupts", "Interrupções", "Interruptions"))}
        </button>
      </div>
      {mode === "poll" ? (
        <Slider
          value={period}
          min={2}
          max={60}
          onChange={(v) => reconfigure(() => setPeriod(v))}
          label={t(
            T("Check the keyboard every", "Ver o teclado a cada", "Vérifier le clavier tous les"),
          )}
          format={(v) => `${v} ${t(T("cycles", "ciclos", "cycles"))}`}
        />
      ) : (
        <p className="w-note">
          {t(
            T(
              `The keyboard rings the CPU's doorbell. Each ring costs ${IRQ_COST} cycles to handle.`,
              `O teclado toca a campainha da CPU. Cada toque custa ${IRQ_COST} ciclos para tratar.`,
              `Le clavier sonne chez le CPU. Chaque sonnerie coûte ${IRQ_COST} cycles.`,
            ),
          )}
        </p>
      )}
      <svg viewBox="0 0 400 128" className="par-timeline">
        <text x={10} y={12} className="par-ax">
          ⌨️ {t(T("keyboard", "teclado", "clavier"))}
        </text>
        <text x={10} y={66} className="par-ax">
          🧠 CPU
        </text>
        <rect x={10} y={72} width={380} height={26} rx={6} className="par-lane-bg" />
        <rect x={10} y={72} width={X(now) - 10} height={26} rx={6} className="par-game" />
        {mode === "poll" &&
          polls.map((b, i) => (
            <line key={i} x1={X(b.t0)} x2={X(b.t0)} y1={102} y2={108} className="par-polltick" />
          ))}
        {run.busy.map((b, i) =>
          b.t0 < now ? (
            <rect
              key={i}
              x={X(b.t0)}
              y={72}
              width={Math.max(1.2, X(Math.min(now, b.t1)) - X(b.t0))}
              height={26}
              className={`par-busy ${b.kind}`}
            />
          ) : null,
        )}
        {KEY_TIMES.map((k) => {
          const f = run.fate.find((x) => x.key === k);
          const state = k > now ? "future" : !f || f.at > now ? "waiting" : f.ok ? "ok" : "lost";
          return (
            <g key={k} className={`par-key ${state}`} transform={`translate(${X(k)},34)`}>
              <rect x={-7} y={-11} width={14} height={18} rx={4} />
              <text y={3}>{state === "lost" ? "✕" : state === "ok" ? "✓" : "•"}</text>
            </g>
          );
        })}
        {player.pos >= 0 && (
          <line x1={X(now)} x2={X(now)} y1={18} y2={104} className="par-cursor" />
        )}
        <text x={10} y={124} className="par-ax dim">
          0
        </text>
        <text x={390} y={124} textAnchor="end" className="par-ax dim">
          {IO_T} {t(T("cycles", "ciclos", "cycles"))}
        </text>
      </svg>
      <div className="par-legend">
        <span className="game">
          {t(T("game (useful work)", "jogo (trabalho útil)", "jeu (travail utile)"))}
        </span>
        {mode === "poll" ? (
          <>
            <span className="poll">
              {t(T("checking keyboard", "consultando teclado", "scrutation"))}
            </span>
            <span className="read">{t(T("reading a key", "lendo tecla", "lecture"))}</span>
          </>
        ) : (
          <span className="irq">
            {t(T("interrupt handler", "tratador de interrupção", "gestionnaire d’interruption"))}
          </span>
        )}
      </div>
      <div className="w-row">
        <Readout
          v={`${caughtNow}/${KEY_TIMES.length}`}
          label={t(T("keys caught", "teclas pegas", "touches attrapées"))}
          tone={done && run.lost.length === 0 ? "accent" : undefined}
        />
        <Readout
          v={lostNow}
          label={t(T("keys lost", "teclas perdidas", "touches perdues"))}
          tone={lostNow > 0 ? "warn" : undefined}
        />
        <Readout
          v={`${useful.toFixed(0)}%`}
          label={t(
            T(
              `CPU left for the game (need ${USEFUL_TARGET}%)`,
              `CPU para o jogo (precisa ${USEFUL_TARGET}%)`,
              `CPU pour le jeu (il faut ${USEFUL_TARGET} %)`,
            ),
          )}
          tone={player.pos < 0 ? undefined : useful >= USEFUL_TARGET ? "accent" : "warn"}
        />
        <div className="forge-layout-flex-1" />
        <button className="btn go" onClick={go} disabled={player.playing}>
          ▶ {t(T("Run", "Rodar", "Lancer"))}
        </button>
      </div>
      {verdict && <p className={ioGoalMet(run) ? "good" : "w-note"}>{t(verdict)}</p>}
    </div>
  );
}

/* ---------- io-irq ---------- */

const IRQ_TEXT: Record<IrqStep, Text> = {
  raise: T(
    "⌨️ Keyboard raises its IRQ line",
    "⌨️ O teclado levanta sua linha de IRQ",
    "⌨️ Le clavier lève sa ligne IRQ",
  ),
  savexp: T(
    "💾 CPU saves PC+4 in XP (a bookmark)",
    "💾 A CPU guarda PC+4 em XP (um marcador)",
    "💾 Le CPU range PC+4 dans XP (un marque-page)",
  ),
  jump: T(
    "🦘 CPU jumps to the handler (kernel mode)",
    "🦘 A CPU pula para o tratador (modo kernel)",
    "🦘 Le CPU saute au gestionnaire (mode noyau)",
  ),
  push: T(
    "📥 Handler saves the registers it will use",
    "📥 O tratador salva os registradores que vai usar",
    "📥 Le gestionnaire sauve ses registres",
  ),
  read: T(
    "🔑 Handler reads the key (IRQ line drops)",
    "🔑 O tratador lê a tecla (a linha IRQ desce)",
    "🔑 Le gestionnaire lit la touche (IRQ retombe)",
  ),
  pop: T(
    "📤 Handler restores those registers",
    "📤 O tratador restaura esses registradores",
    "📤 Le gestionnaire restaure les registres",
  ),
  ret: T(
    "↩️ XP−4, JMP(XP): back to the game",
    "↩️ XP−4, JMP(XP): de volta ao jogo",
    "↩️ XP−4, JMP(XP) : retour au jeu",
  ),
};
const IRQ_WHY: Record<IrqStep, Text> = {
  raise: T(
    "Nothing can happen until the device asks for attention — the CPU has no reason to stop.",
    "Nada acontece até o dispositivo pedir atenção — a CPU não tem motivo para parar.",
    "Rien ne se passe tant que le périphérique ne demande rien.",
  ),
  savexp: T(
    "The CPU left without writing down where it was. It can never find its way back to the game!",
    "A CPU saiu sem anotar onde estava. Ela nunca vai achar o caminho de volta ao jogo!",
    "Le CPU est parti sans noter où il était : impossible de revenir au jeu !",
  ),
  jump: T(
    "The handler can't run before the CPU jumps to it.",
    "O tratador não pode rodar antes de a CPU pular para ele.",
    "Le gestionnaire ne peut pas tourner avant le saut.",
  ),
  push: T(
    "The handler used R1 before saving it — the game's score just got wiped!",
    "O tratador usou R1 antes de salvá-lo — a pontuação do jogo foi apagada!",
    "Le gestionnaire a utilisé R1 sans le sauver : le score du jeu est effacé !",
  ),
  read: T(
    "Nobody read the key, so the IRQ line stays up and the interrupt fires again forever.",
    "Ninguém leu a tecla, então a linha IRQ continua alta e a interrupção dispara para sempre.",
    "Personne n’a lu la touche : l’IRQ reste levée et l’interruption revient sans fin.",
  ),
  pop: T(
    "The game resumes with the handler's junk in R1. Restore registers before returning!",
    "O jogo volta com o lixo do tratador em R1. Restaure antes de voltar!",
    "Le jeu reprend avec les déchets du gestionnaire dans R1. Restaure avant de revenir !",
  ),
  ret: T(
    "The handler never returned — the game is frozen.",
    "O tratador nunca voltou — o jogo travou.",
    "Le gestionnaire n’est jamais revenu : le jeu est figé.",
  ),
};
const IRQ_POOL: IrqStep[] = ["read", "jump", "ret", "raise", "pop", "savexp", "push"];
interface Machine {
  pc: string;
  xp: string;
  mode: "user" | "kernel";
  irq: 0 | 1;
  r1: string;
  stack: string;
  typed: string;
}
const MACHINE: Machine[] = [
  { pc: "0x0108", xp: "—", mode: "user", irq: 0, r1: "42", stack: "", typed: "" },
  { pc: "0x0108", xp: "—", mode: "user", irq: 1, r1: "42", stack: "", typed: "" },
  { pc: "0x0108", xp: "0x010C", mode: "user", irq: 1, r1: "42", stack: "", typed: "" },
  { pc: "0x8000", xp: "0x010C", mode: "kernel", irq: 1, r1: "42", stack: "", typed: "" },
  { pc: "0x8004", xp: "0x010C", mode: "kernel", irq: 1, r1: "42", stack: "R1=42", typed: "" },
  { pc: "0x8008", xp: "0x010C", mode: "kernel", irq: 0, r1: "'k'", stack: "R1=42", typed: "k" },
  { pc: "0x800C", xp: "0x010C", mode: "kernel", irq: 0, r1: "42", stack: "", typed: "k" },
  { pc: "0x0108", xp: "0x0108", mode: "user", irq: 0, r1: "42", stack: "", typed: "k" },
];

export function IoIrq({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [order, setOrder] = useState<IrqStep[]>([]);
  const [k, setK] = useState(-1); // steps executed so far while running
  const [result, setResult] = useState<"ok" | number | null>(null);
  const running = k >= 0 && result === null;
  const bad = firstWrongStep(order);
  useSolveWhen(result === "ok", onSolve, solved);
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      if (k >= IRQ_ORDER.length) {
        setResult("ok");
        sfx("unlock");
        return;
      }
      if (order[k] !== IRQ_ORDER[k]) {
        setResult(k);
        sfx("fail");
        return;
      }
      sfx("tick");
      setK(k + 1);
    }, 650);
    return () => clearTimeout(id);
  }, [k, running, order]);
  const place = (s: IrqStep) => {
    if (running) return;
    sfx("click");
    setResult(null);
    setK(-1);
    setOrder([...order, s]);
  };
  const unplace = (i: number) => {
    if (running) return;
    sfx("off");
    setResult(null);
    setK(-1);
    setOrder(order.filter((_, j) => j !== i));
  };
  const m = MACHINE[Math.max(0, Math.min(k, MACHINE.length - 1))]!;
  const pool = IRQ_POOL.filter((s) => !order.includes(s));
  const failAt = typeof result === "number" ? result : -1;
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "A key was pressed mid-game. Put the 7 interrupt steps in order, then run them.",
          "Uma tecla foi apertada no meio do jogo. Ponha os 7 passos da interrupção em ordem e rode.",
          "Une touche est pressée en plein jeu. Range les 7 étapes de l’interruption, puis lance-les.",
        )}
        done={solved}
        sub={`${order.length}/7`}
      />
      <div className="w-split">
        <div className="w-col">
          <ol className="par-steps">
            {Array.from({ length: IRQ_ORDER.length }, (_, i) => {
              const s = order[i];
              const st =
                failAt === i
                  ? " bad"
                  : k > i || result === "ok"
                    ? " ok"
                    : k === i && running
                      ? " now"
                      : "";
              return (
                <li key={i}>
                  <span className="par-stepnum">{i + 1}</span>
                  {s ? (
                    <button
                      className={`par-card placed${st}`}
                      onClick={() => unplace(i)}
                      disabled={running}
                    >
                      {t(IRQ_TEXT[s])}
                    </button>
                  ) : (
                    <span className="par-card empty">
                      {t(T("tap a step below", "toque num passo abaixo", "touche une étape"))}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          {pool.length > 0 && (
            <div className="par-pool">
              {pool.map((s) => (
                <button key={s} className="par-card" onClick={() => place(s)}>
                  {t(IRQ_TEXT[s])}
                </button>
              ))}
            </div>
          )}
          <div className="w-row">
            <button
              className="btn go"
              disabled={order.length < IRQ_ORDER.length || running}
              onClick={() => (setResult(null), setK(0))}
            >
              ▶ {t(T("Run the interrupt", "Rodar a interrupção", "Lancer l’interruption"))}
            </button>
            <button
              className="btn ghost"
              disabled={running || order.length === 0}
              onClick={() => (setOrder([]), setK(-1), setResult(null))}
            >
              {t(T("Clear", "Limpar", "Effacer"))}
            </button>
          </div>
        </div>
        <div className="w-col par-machine">
          <div className={`par-irqlamp${m.irq ? " on" : ""}`}>IRQ</div>
          <div className="par-regs">
            <div className={m.pc.startsWith("0x8") ? "hot" : ""}>
              <span>PC</span>
              <b>{m.pc}</b>
            </div>
            <div className={m.xp !== "—" ? "hot" : ""}>
              <span>XP</span>
              <b>{m.xp}</b>
            </div>
            <div>
              <span>{t(T("mode", "modo", "mode"))}</span>
              <b className={m.mode === "kernel" ? "kern" : ""}>
                {m.mode === "kernel" ? "kernel" : t(T("user", "usuário", "utilisateur"))}
              </b>
            </div>
            <div className={failAt === 3 || failAt === 5 ? "err" : ""}>
              <span>R1 ({t(T("score", "pontos", "score"))})</span>
              <b>{failAt === 3 || failAt === 5 ? "'k' ✕" : m.r1}</b>
            </div>
            <div>
              <span>{t(T("stack", "pilha", "pile"))}</span>
              <b>{m.stack || "·"}</b>
            </div>
            <div>
              <span>{t(T("typed", "digitado", "tapé"))}</span>
              <b>{m.typed || "·"}</b>
            </div>
          </div>
          <div
            className={`par-screen${m.mode === "kernel" ? " paused" : ""}${result === "ok" ? " back" : ""}`}
          >
            {m.mode === "kernel"
              ? "⏸ " + t(T("game paused", "jogo pausado", "jeu en pause"))
              : "🎮 " + t(T("game running", "jogo rodando", "jeu en cours"))}
          </div>
        </div>
      </div>
      {failAt >= 0 && <p className="bad-text">✕ {t(IRQ_WHY[IRQ_ORDER[failAt]!])}</p>}
      {result === "ok" && (
        <p className="good">
          ✓{" "}
          {t(
            T(
              "The game never noticed it was paused — that's a perfect interrupt.",
              "O jogo nem percebeu que foi pausado — uma interrupção perfeita.",
              "Le jeu n’a rien remarqué : interruption parfaite.",
            ),
          )}
        </p>
      )}
      {bad >= 0 && order.length === IRQ_ORDER.length && result === null && !running && (
        <p className="w-note">
          {t(
            T(
              "Run it to test your order.",
              "Rode para testar sua ordem.",
              "Lance pour tester ton ordre.",
            ),
          )}
        </p>
      )}
    </div>
  );
}

/* ---------- io-mmio ---------- */

const MMIO_ADDRS: { a: number; label: Text }[] = [
  { a: ADDR_RAM, label: T("RAM", "RAM", "RAM") },
  { a: ADDR_LED, label: T("LEDs", "LEDs", "LED") },
  ...Array.from({ length: SCR_LEN }, (_, i) => ({
    a: ADDR_SCR + i,
    label: T(`screen[${i}]`, `tela[${i}]`, `écran[${i}]`),
  })),
];
const MMIO_ROUNDS = [
  T(
    `Light the LEDs exactly like the pattern: store the right byte to the LED address.`,
    `Acenda os LEDs igual ao padrão: guarde o byte certo no endereço dos LEDs.`,
    `Allume les LED comme le motif : range le bon octet à l’adresse des LED.`,
  ),
  T(
    `Now print "${SCR_TARGET}" on the screen. Letters are numbers: 'A' = 65.`,
    `Agora escreva "${SCR_TARGET}" na tela. Letras são números: 'A' = 65.`,
    `Écris maintenant "${SCR_TARGET}" à l’écran. Les lettres sont des nombres : 'A' = 65.`,
  ),
];

export function IoMmio({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [dev, setDev] = useState<Mmio>(mmioInit);
  const [addr, setAddr] = useState(ADDR_RAM);
  const [val, setVal] = useState(0);
  const [log, setLog] = useState<{ a: number; v: number }[]>([]);
  const [flash, setFlash] = useState(-1);
  const met =
    round === 0 ? dev.leds === LED_TARGET : round === 1 ? screenText(dev) === SCR_TARGET : false;
  useRoundAdvance(met, round, MMIO_ROUNDS.length, setRound);
  useSolveWhen(round >= MMIO_ROUNDS.length, onSolve, solved);
  const store = () => {
    sfx(addr === ADDR_RAM ? "click" : "on");
    setDev(mmioStore(dev, addr, val));
    setLog([{ a: addr, v: val }, ...log].slice(0, 4));
    setFlash(addr);
    setTimeout(() => setFlash(-1), 350);
  };
  const ch = val >= 32 && val < 127 ? String.fromCharCode(val) : "·";
  const bump = (d: number) => setVal(Math.max(0, Math.min(255, val + d)));
  return (
    <div className="forge-w">
      <Goal
        text={MMIO_ROUNDS[Math.min(round, MMIO_ROUNDS.length - 1)]!}
        done={solved}
        sub={`${Math.min(round, MMIO_ROUNDS.length)}/${MMIO_ROUNDS.length}`}
      />
      <div className="par-devices">
        <div className={`par-ledbar${flash === ADDR_LED ? " flash" : ""}`}>
          {Array.from({ length: 8 }, (_, i) => {
            const b = 7 - i;
            const on = (dev.leds >> b) & 1;
            const want = round === 0 && (LED_TARGET >> b) & 1;
            return (
              <div key={b} className="par-ledcell">
                <span className={`par-led${on ? " on" : ""}${want ? " want" : ""}`} />
                <small>{b}</small>
              </div>
            );
          })}
          <span className="par-devlabel mono">LEDs @ {hex4(ADDR_LED)}</span>
        </div>
        <div className={`par-lcd${round >= 1 && screenText(dev) === SCR_TARGET ? " win" : ""}`}>
          {dev.screen.map((c, i) => (
            <span key={i} className={flash === ADDR_SCR + i ? "flash" : ""}>
              {c >= 33 && c < 127 ? String.fromCharCode(c) : " "}
              {round === 1 && <i>{SCR_TARGET[i]}</i>}
            </span>
          ))}
          <span className="par-devlabel mono">
            {t(T("screen", "tela", "écran"))} @ {hex4(ADDR_SCR)}…{hex4(ADDR_SCR + SCR_LEN - 1)}
          </span>
        </div>
      </div>
      <div className="par-addrs">
        {MMIO_ADDRS.map(({ a, label }) => (
          <button
            key={a}
            className={`par-addr${addr === a ? " on" : ""}${a === ADDR_RAM ? " ram" : ""}`}
            onClick={() => (sfx("click"), setAddr(a))}
          >
            <b className="mono">{hex4(a)}</b>
            <small>{t(label)}</small>
          </button>
        ))}
      </div>
      <div className="par-bits">
        {Array.from({ length: 8 }, (_, i) => {
          const b = 7 - i;
          return (
            <Bit
              key={b}
              v={(val >> b) & 1}
              label={1 << b}
              onClick={() => (sfx("click"), setVal(val ^ (1 << b)))}
            />
          );
        })}
      </div>
      <div className="w-row center">
        <button className="btn sm par-step" onClick={() => bump(-10)}>
          −10
        </button>
        <button className="btn sm par-step" onClick={() => bump(-1)}>
          −1
        </button>
        <div className="par-valbox mono">
          <b>{val}</b>
          <span>
            0x{val.toString(16).toUpperCase().padStart(2, "0")} · '{ch}'
          </span>
        </div>
        <button className="btn sm par-step" onClick={() => bump(1)}>
          +1
        </button>
        <button className="btn sm par-step" onClick={() => bump(10)}>
          +10
        </button>
      </div>
      <div className="w-row center">
        <code className="par-instr">
          ST(<b>{val}</b>, <b>{hex4(addr)}</b>)
        </code>
        <button className="btn go" onClick={store}>
          ⚡ {t(T("Store", "Guardar", "Ranger"))}
        </button>
      </div>
      {log.length > 0 && (
        <div className="par-log mono">
          {log.map((l, i) => (
            <span key={i} className={i === 0 ? "now" : ""}>
              {hex4(l.a)} ← {l.v}
              {l.a === ADDR_RAM
                ? ` (${t(T("just memory — nothing to see", "só memória — nada aparece", "simple mémoire"))})`
                : ""}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- io-prio ---------- */

const DEV_NAME: Record<string, Text> = {
  disk: T("Disk", "Disco", "Disque"),
  key: T("Keyboard", "Teclado", "Clavier"),
  net: T("Network", "Rede", "Réseau"),
  audio: T("Sound card", "Placa de som", "Carte son"),
};

export function IoPrio({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [order, setOrder] = useState([0, 1, 2, 3]);
  const [moves, setMoves] = useState(0);
  const run = useMemo(() => simulatePriorities(order), [order]);
  useSolveWhen(moves > 0 && run.misses === 0, onSolve, solved);
  const prev = useRef(run.misses);
  useEffect(() => {
    if (run.misses === 0 && prev.current > 0) sfx("pass");
    prev.current = run.misses;
  }, [run.misses]);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const o = [...order];
    [o[i], o[j]] = [o[j]!, o[i]!];
    sfx("click");
    setOrder(o);
    setMoves(moves + 1);
  };
  const X = (v: number) => 56 + v * 8.5;
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Four devices interrupt the CPU. Reorder their priorities so no device ever misses its deadline.",
          "Quatro dispositivos interrompem a CPU. Reordene as prioridades para nenhum perder o prazo.",
          "Quatre périphériques interrompent le CPU. Range leurs priorités pour qu’aucun ne rate son échéance.",
        )}
        done={solved}
        sub={`${run.misses} ${t(T("missed", "perdidos", "ratés"))}`}
      />
      <div className="par-prio">
        {order.map((d, i) => {
          const dev = DEVICES[d]!;
          const miss = run.jobs[d]!.some((j) => j.missed);
          return (
            <div key={dev.id} className={`par-prow dev-${dev.id}${miss ? " miss" : " "}`}>
              <span className="par-rank">{i === 0 ? t(T("TOP", "1º", "1er")) : i + 1}</span>
              <span className="par-dicon">{dev.icon}</span>
              <div className="par-dinfo">
                <b>{t(DEV_NAME[dev.id]!)}</b>
                <small className="mono">
                  {t(T("every", "a cada", "tous les"))} {dev.period} ·{" "}
                  {t(T("needs", "precisa", "besoin"))} {dev.service} · ⏰ {dev.deadline}
                </small>
              </div>
              <span className={miss ? "bad-text" : "good"}>{miss ? "✕" : "✓"}</span>
              <button
                className="btn sm par-arrow"
                disabled={i === 0}
                onClick={() => move(i, -1)}
                aria-label="up"
              >
                ▲
              </button>
              <button
                className="btn sm par-arrow"
                disabled={i === order.length - 1}
                onClick={() => move(i, 1)}
                aria-label="down"
              >
                ▼
              </button>
            </div>
          );
        })}
      </div>
      <svg viewBox={`0 0 ${X(PRIO_H) + 6} ${order.length * 30 + 22}`} className="par-gantt">
        {Array.from({ length: PRIO_H / 5 + 1 }, (_, i) => (
          <g key={i}>
            <line
              x1={X(i * 5)}
              x2={X(i * 5)}
              y1={4}
              y2={order.length * 30 + 6}
              className="par-grid"
            />
            <text
              x={X(i * 5)}
              y={order.length * 30 + 18}
              className="par-ax dim"
              textAnchor="middle"
            >
              {i * 5}
            </text>
          </g>
        ))}
        {order.map((d, row) => {
          const dev = DEVICES[d]!;
          const y = 6 + row * 30;
          return (
            <g key={dev.id} className={`dev-${dev.id}`}>
              <text x={4} y={y + 16} className="par-ax">
                {dev.icon}
              </text>
              {run.slots[d]!.map((s) => (
                <rect
                  key={s}
                  x={X(s) + 0.5}
                  y={y + 3}
                  width={7.5}
                  height={18}
                  rx={2}
                  className="par-slot"
                />
              ))}
              {run.jobs[d]!.map((j, ji) => {
                const dl = j.release + dev.deadline;
                return (
                  <g key={ji}>
                    <path d={`M${X(j.release)} ${y} l4 -4 h-8 z`} className="par-release" />
                    {dl <= PRIO_H && (
                      <line
                        x1={X(dl)}
                        x2={X(dl)}
                        y1={y}
                        y2={y + 24}
                        className={`par-deadline${j.missed ? " miss" : ""}`}
                      />
                    )}
                    {j.missed && (
                      <text
                        x={X(Math.min(dl, PRIO_H)) - 2}
                        y={y + 17}
                        className="par-missx"
                        textAnchor="end"
                      >
                        ✕
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
      <p className="w-note">
        {t(
          T(
            "▼ = request arrives · | = deadline · blocks = time spent in that device's handler. A higher-priority device can interrupt a lower one's handler.",
            "▼ = pedido chega · | = prazo · blocos = tempo no tratador. Um dispositivo de prioridade maior pode interromper o tratador de um menor.",
            "▼ = demande · | = échéance · blocs = temps dans le gestionnaire. Un périphérique prioritaire peut interrompre un autre.",
          ),
        )}
      </p>
    </div>
  );
}

/* =====================================================================
   L20 — SYSTEM-LEVEL COMMUNICATION
   ===================================================================== */

/* ---------- comm-bus ---------- */

const BUS_NAME: Text[] = [
  T("CPU", "CPU", "CPU"),
  T("GPU", "GPU", "GPU"),
  T("Disk", "Disco", "Disque"),
];

function BusGrid({
  grants,
  jobs = BUS_JOBS,
  cursor,
}: {
  grants: number[];
  jobs?: BusJob[];
  cursor?: number;
}) {
  const st = busReplay(grants, jobs);
  const W = 28;
  const X = (c: number) => 34 + c * W;
  return (
    <svg viewBox={`0 0 ${X(BUS_CYCLES) + 4} ${BUS_DEVS.length * 34 + 20}`} className="par-busgrid">
      {Array.from({ length: BUS_CYCLES }, (_, c) => (
        <text
          key={c}
          x={X(c) + W / 2}
          y={BUS_DEVS.length * 34 + 16}
          className="par-ax dim"
          textAnchor="middle"
        >
          {c}
        </text>
      ))}
      {BUS_DEVS.map((d, row) => {
        const y = 4 + row * 34;
        return (
          <g key={d.id} className={`bus-${d.id}`}>
            <text x={4} y={y + 20} className="par-ax">
              {d.icon}
            </text>
            {jobs.map((j, ji) =>
              j.dev === row ? (
                <g key={ji}>
                  <rect
                    x={X(j.release) + 1}
                    y={y + 2}
                    width={(j.deadline - j.release) * W - 2}
                    height={26}
                    rx={5}
                    className={`par-window${st.missed[ji] ? " miss" : st.finish[ji]! >= 0 ? " met" : ""}`}
                  />
                  <line
                    x1={X(j.deadline)}
                    x2={X(j.deadline)}
                    y1={y - 1}
                    y2={y + 31}
                    className={`par-deadline${st.missed[ji] ? " miss" : ""}`}
                  />
                </g>
              ) : null,
            )}
            {grants.map((g, c) =>
              g === row ? (
                <rect
                  key={c}
                  x={X(c) + 3}
                  y={y + 6}
                  width={W - 6}
                  height={18}
                  rx={4}
                  className="par-grant"
                />
              ) : null,
            )}
          </g>
        );
      })}
      {cursor !== undefined && cursor < BUS_CYCLES && (
        <rect
          x={X(cursor)}
          y={1}
          width={W}
          height={BUS_DEVS.length * 34 + 2}
          rx={4}
          className="par-buscursor"
        />
      )}
    </svg>
  );
}

export function CommBus({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [grants, setGrants] = useState<number[]>([]);
  const [phase, setPhase] = useState<"manual" | "auto" | "ask" | "done">("manual");
  const [auto, setAuto] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  useSolveWhen(phase === "done", onSolve, solved);
  const st = busReplay(grants);
  const c = grants.length;
  const full = c >= BUS_CYCLES;
  const allMet = full && !st.missed.some(Boolean);
  const fixed = useMemo(() => fixedPriorityGrants(), []);
  const fixedSt = busReplay(fixed);
  const starved = fixedSt.missed.map((m, i) => (m ? BUS_JOBS[i]!.dev : -1)).filter((d) => d >= 0);
  useEffect(() => {
    if (phase !== "manual" || !full) return;
    if (allMet) {
      sfx("pass");
      const id = setTimeout(() => setPhase("auto"), 900);
      return () => clearTimeout(id);
    }
    sfx("fail");
  }, [full, allMet, phase]);
  useEffect(() => {
    if (phase !== "auto" || auto < 1) return;
    if (auto > BUS_CYCLES) {
      setPhase("ask");
      return;
    }
    const id = setTimeout(() => (sfx("tick"), setAuto(auto + 1)), 260);
    return () => clearTimeout(id);
  }, [phase, auto]);
  const grant = (d: number) => {
    if (full) return;
    sfx(d < 0 ? "off" : "connect");
    setGrants([...grants, d]);
  };
  const pendingAny = BUS_DEVS.some((_, d) => activeJob(d, c, st.done) >= 0);
  const answer = (d: number) => {
    if (starved.includes(d)) {
      sfx("unlock");
      setPhase("done");
    } else {
      sfx("fail");
      setWrong(d);
    }
  };
  return (
    <div className="forge-w">
      <Goal
        text={
          phase === "manual"
            ? T(
                "You are the bus arbiter. Each cycle, give the one shared bus to a device so every job finishes before its deadline.",
                "Você é o árbitro do barramento. A cada ciclo, dê o único barramento a um dispositivo para todo trabalho terminar antes do prazo.",
                "Tu es l’arbitre du bus. À chaque cycle, donne le bus à un périphérique pour que chaque tâche finisse avant son échéance.",
              )
            : T(
                "Now watch a lazy 'fixed priority' arbiter (CPU always first). Which device starves?",
                "Agora veja um árbitro preguiçoso de 'prioridade fixa' (CPU sempre primeiro). Qual dispositivo passa fome?",
                "Regarde un arbitre à 'priorité fixe' (CPU toujours d’abord). Qui est affamé ?",
              )
        }
        done={solved}
        sub={
          phase === "manual"
            ? `${t(T("cycle", "ciclo", "cycle"))} ${Math.min(c, BUS_CYCLES)}/${BUS_CYCLES}`
            : "2/2"
        }
      />
      {phase === "manual" ? (
        <>
          <BusGrid grants={grants} cursor={c} />
          <div className="w-row center">
            {BUS_DEVS.map((d, i) => {
              const j = activeJob(i, c, st.done);
              const left = j >= 0 ? BUS_JOBS[j]!.need - st.done[j]! : 0;
              const dl = j >= 0 ? BUS_JOBS[j]!.deadline : 0;
              return (
                <button
                  key={d.id}
                  className={`par-busbtn bus-${d.id}`}
                  disabled={j < 0 || full}
                  onClick={() => grant(i)}
                >
                  <span className="par-dicon">{d.icon}</span>
                  <b>{t(BUS_NAME[i]!)}</b>
                  <small className="mono">
                    {j >= 0
                      ? `${left} ${t(T("left", "faltam", "restent"))} · ⏰${dl}`
                      : t(T("nothing to send", "nada a enviar", "rien à envoyer"))}
                  </small>
                </button>
              );
            })}
          </div>
          <div className="w-row center">
            {!pendingAny && !full && (
              <button className="btn" onClick={() => grant(-1)}>
                {t(T("Idle cycle", "Ciclo ocioso", "Cycle libre"))}
              </button>
            )}
            <button
              className="btn ghost"
              disabled={c === 0}
              onClick={() => (sfx("off"), setGrants(grants.slice(0, -1)))}
            >
              ↶ {t(T("Undo", "Desfazer", "Annuler"))}
            </button>
            <button className="btn ghost" disabled={c === 0} onClick={() => setGrants([])}>
              {t(T("Restart", "Recomeçar", "Recommencer"))}
            </button>
          </div>
          {st.missed.some(Boolean) && (
            <p className="bad-text">
              ✕{" "}
              {t(
                T(
                  "A job missed its deadline (red). Undo and try a different order — who is in the biggest hurry?",
                  "Um trabalho perdeu o prazo (vermelho). Desfaça e tente outra ordem — quem tem mais pressa?",
                  "Une tâche a raté son échéance (rouge). Annule et essaie un autre ordre : qui est le plus pressé ?",
                ),
              )}
            </p>
          )}
          {allMet && (
            <p className="good">
              ✓{" "}
              {t(
                T(
                  "All deadlines met! The trick: serve whoever's deadline is soonest.",
                  "Todos os prazos cumpridos! O truque: atender quem tem o prazo mais próximo.",
                  "Toutes les échéances tenues ! L’astuce : servir l’échéance la plus proche.",
                ),
              )}
            </p>
          )}
        </>
      ) : (
        <>
          <div className="par-cmp">
            <div>
              <small>
                {t(
                  T(
                    "You (soonest deadline first)",
                    "Você (prazo mais próximo primeiro)",
                    "Toi (échéance la plus proche)",
                  ),
                )}
              </small>
              <BusGrid grants={grants} />
            </div>
            <div>
              <small>
                {t(
                  T(
                    "Fixed priority: CPU > GPU > Disk",
                    "Prioridade fixa: CPU > GPU > Disco",
                    "Priorité fixe : CPU > GPU > Disque",
                  ),
                )}
              </small>
              <BusGrid
                grants={fixed.slice(0, phase === "auto" ? Math.max(0, auto - 1) : BUS_CYCLES)}
                cursor={phase === "auto" && auto > 0 ? auto - 1 : undefined}
              />
            </div>
          </div>
          {phase === "auto" && auto === 0 && (
            <div className="w-row center">
              <button className="btn go" onClick={() => setAuto(1)}>
                ▶{" "}
                {t(
                  T(
                    "Run the fixed-priority arbiter",
                    "Rodar o árbitro de prioridade fixa",
                    "Lancer l’arbitre à priorité fixe",
                  ),
                )}
              </button>
            </div>
          )}
          {(phase === "ask" || phase === "done") && (
            <>
              <div className="w-row center">
                {BUS_DEVS.map((d, i) => (
                  <button
                    key={d.id}
                    className={`toggle-big${phase === "done" && starved.includes(i) ? " on" : ""}${wrong === i ? " par-wrong" : ""}`}
                    onClick={() => phase === "ask" && answer(i)}
                  >
                    {d.icon} {t(BUS_NAME[i]!)}
                  </button>
                ))}
              </div>
              {wrong !== null && phase === "ask" && (
                <p className="w-note">
                  {t(
                    T(
                      "Look for the red window in the lower chart.",
                      "Procure a janela vermelha no gráfico de baixo.",
                      "Cherche la fenêtre rouge en bas.",
                    ),
                  )}
                </p>
              )}
              {phase === "done" && (
                <p className="good">
                  ✓{" "}
                  {t(
                    T(
                      "The disk kept losing to the CPU and GPU and missed its deadline: starvation. With point-to-point links (one wire per device) nobody waits — but you pay for 3× the wires.",
                      "O disco sempre perdia para CPU e GPU e perdeu o prazo: inanição. Com ligações ponto a ponto (um fio por dispositivo) ninguém espera — mas você paga 3× mais fios.",
                      "Le disque perdait toujours face au CPU et au GPU : famine. Avec des liens point à point, personne n’attend — mais il faut 3× plus de fils.",
                    ),
                  )}
                </p>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

/* ---------- comm-topo ---------- */

const NET_POS = Array.from({ length: NET_N }, (_, i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / NET_N;
  return { x: 150 + 108 * Math.cos(a), y: 140 + 108 * Math.sin(a) };
});

function shortestPath(n: number, edges: Edge[], a: number, b: number): number[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) (adj[u]!.push(v), adj[v]!.push(u));
  const prev = Array(n).fill(-1) as number[];
  const seen = new Set([a]);
  const q = [a];
  while (q.length) {
    const u = q.shift()!;
    if (u === b) break;
    for (const v of adj[u]!) if (!seen.has(v)) (seen.add(v), (prev[v] = u), q.push(v));
  }
  if (!seen.has(b)) return [];
  const p = [b];
  while (p[0] !== a) p.unshift(prev[p[0]!]!);
  return p;
}

export function CommTopo({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const r = NET_ROUNDS[Math.min(round, NET_ROUNDS.length - 1)]!;
  const s = netStats(NET_N, edges);
  const met = round < NET_ROUNDS.length && netRoundMet(r, edges);
  useRoundAdvance(met, round, NET_ROUNDS.length, setRound, 1300);
  useSolveWhen(round >= NET_ROUNDS.length, onSolve, solved);
  const keys = new Set(edges.map(([a, b]) => ekey(a, b)));
  const path =
    s.diameter > 0 && s.diameter < Infinity ? shortestPath(NET_N, edges, s.far[0], s.far[1]) : [];
  const pathKeys = new Set(path.slice(1).map((v, i) => ekey(path[i]!, v)));
  const tap = (i: number) => {
    if (sel === null) {
      sfx("pick");
      setSel(i);
      return;
    }
    if (sel === i) {
      setSel(null);
      return;
    }
    const k = ekey(sel, i);
    if (keys.has(k)) {
      sfx("off");
      setEdges(edges.filter(([a, b]) => ekey(a, b) !== k));
    } else {
      sfx("connect");
      setEdges([...edges, [sel, i]]);
    }
    setSel(null);
  };
  const goals = [
    T(
      `Connect all 8 cores so any message needs at most ${NET_ROUNDS[0]!.diameter} hops — with only ${NET_ROUNDS[0]!.wires} wires and 2 ports per core.`,
      `Ligue os 8 núcleos para qualquer mensagem precisar de no máximo ${NET_ROUNDS[0]!.diameter} saltos — com só ${NET_ROUNDS[0]!.wires} fios e 2 portas por núcleo.`,
      `Relie les 8 cœurs pour que tout message fasse au plus ${NET_ROUNDS[0]!.diameter} sauts — avec ${NET_ROUNDS[0]!.wires} fils et 2 ports par cœur.`,
    ),
    T(
      `Faster! Every core must reach every other in ≤ ${NET_ROUNDS[1]!.diameter} hops, with ≤ ${NET_ROUNDS[1]!.wires} wires and ≤ ${NET_ROUNDS[1]!.ports} ports per core.`,
      `Mais rápido! Todo núcleo deve alcançar qualquer outro em ≤ ${NET_ROUNDS[1]!.diameter} saltos, com ≤ ${NET_ROUNDS[1]!.wires} fios e ≤ ${NET_ROUNDS[1]!.ports} portas por núcleo.`,
      `Plus vite ! Chaque cœur doit joindre tous les autres en ≤ ${NET_ROUNDS[1]!.diameter} sauts, avec ≤ ${NET_ROUNDS[1]!.wires} fils et ≤ ${NET_ROUNDS[1]!.ports} ports.`,
    ),
  ];
  const load = (k: keyof typeof NET_PRESETS) => {
    sfx("click");
    setSel(null);
    setEdges(NET_PRESETS[k].map(([a, b]) => [a, b] as Edge));
  };
  const diam = s.diameter === Infinity ? "∞" : s.diameter;
  return (
    <div className="forge-w">
      <Goal
        text={goals[Math.min(round, goals.length - 1)]!}
        done={solved}
        sub={`${Math.min(round, NET_ROUNDS.length)}/${NET_ROUNDS.length}`}
      />
      <div className="w-split">
        <svg viewBox="0 0 300 280" className={`par-net${met ? " win" : ""}`}>
          {edges.map(([a, b]) => {
            const k = ekey(a, b);
            return (
              <line
                key={k}
                x1={NET_POS[a]!.x}
                y1={NET_POS[a]!.y}
                x2={NET_POS[b]!.x}
                y2={NET_POS[b]!.y}
                className={`par-link${pathKeys.has(k) ? " far" : ""}`}
              />
            );
          })}
          {NET_POS.map((p, i) => {
            const over = s.degree[i]! > r.ports;
            const far =
              s.diameter < Infinity && s.diameter > 0 && (s.far[0] === i || s.far[1] === i);
            return (
              <g
                key={i}
                className={`par-node${sel === i ? " sel" : ""}${over ? " over" : ""}${far ? " far" : ""}`}
                transform={`translate(${p.x},${p.y})`}
                onClick={() => tap(i)}
                role="button"
                aria-label={`core ${i}`}
              >
                <circle r={22} />
                <text y={5}>{i}</text>
                <text y={-28} className="par-ports">
                  {"●".repeat(Math.min(s.degree[i]!, 7))}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="w-col">
          <div className="w-row">
            <Readout
              v={`${s.wires}/${r.wires}`}
              label={t(T("wires (cost)", "fios (custo)", "fils (coût)"))}
              tone={s.wires > r.wires ? "warn" : undefined}
            />
            <Readout
              v={`${diam}`}
              label={t(
                T(
                  `max hops (need ≤ ${r.diameter})`,
                  `máx. saltos (precisa ≤ ${r.diameter})`,
                  `sauts max (≤ ${r.diameter})`,
                ),
              )}
              tone={s.diameter <= r.diameter ? "accent" : "warn"}
            />
          </div>
          <div className="w-row">
            <Readout
              v={`${s.maxDegree}/${r.ports}`}
              label={t(
                T(
                  "ports on busiest core",
                  "portas no núcleo mais cheio",
                  "ports du cœur le plus chargé",
                ),
              )}
              tone={s.maxDegree > r.ports ? "warn" : undefined}
            />
            <Readout
              v={s.bisection}
              label={t(
                T(
                  "bisection (links across the middle)",
                  "bissecção (ligações no meio)",
                  "bissection (liens au milieu)",
                ),
              )}
            />
          </div>
          <Readout
            v={s.avgHops === Infinity ? "∞" : s.avgHops.toFixed(2)}
            label={t(T("average hops", "saltos médios", "sauts moyens"))}
          />
          <div className="w-row">
            {(["ring", "mesh", "tree", "xbar"] as const).map((k) => (
              <button key={k} className="btn sm" onClick={() => load(k)}>
                {t(
                  {
                    ring: T("Ring", "Anel", "Anneau"),
                    mesh: T("Mesh", "Malha", "Maillage"),
                    tree: T("Tree", "Árvore", "Arbre"),
                    xbar: T("Crossbar", "Crossbar", "Crossbar"),
                  }[k],
                )}
              </button>
            ))}
            <button className="btn sm ghost" onClick={() => (setEdges([]), setSel(null))}>
              {t(T("Clear", "Limpar", "Effacer"))}
            </button>
          </div>
          <p className="w-note">
            {sel === null
              ? t(
                  T(
                    "Tap a core, then another, to add or remove a wire. The glowing path is the longest trip.",
                    "Toque num núcleo e depois noutro para pôr ou tirar um fio. O caminho brilhante é a viagem mais longa.",
                    "Touche un cœur puis un autre pour ajouter/retirer un fil. Le chemin lumineux est le plus long trajet.",
                  ),
                )
              : t(
                  T(
                    `Core ${sel} selected — tap another core.`,
                    `Núcleo ${sel} escolhido — toque em outro.`,
                    `Cœur ${sel} choisi — touche un autre.`,
                  ),
                )}
          </p>
          {round === 1 && s.diameter > 2 && edges.length >= 8 && (
            <p className="w-note">
              💡{" "}
              {t(
                T(
                  "A ring is a start. Shortcuts straight across the circle cut trips in half.",
                  "Um anel é um começo. Atalhos atravessando o círculo cortam as viagens pela metade.",
                  "Un anneau, c’est un début. Des raccourcis à travers le cercle coupent les trajets en deux.",
                ),
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- comm-hs ---------- */

const HS_ERR: Record<Exclude<HsError, "nothing">, Text> = {
  dataWhileBusy: T(
    "You changed the data while the receiver was still reading it — garbled! Wait until REQ and ACK are both low.",
    "Você mudou o dado enquanto o receptor ainda lia — embaralhou! Espere REQ e ACK estarem baixos.",
    "Tu as changé la donnée pendant la lecture — brouillé ! Attends que REQ et ACK soient bas.",
  ),
  reqNoData: T(
    "You raised REQ with nothing on the data wires. Put the byte there first!",
    "Você levantou REQ sem dado nos fios. Coloque o byte primeiro!",
    "REQ levé sans donnée sur les fils. Mets l’octet d’abord !",
  ),
  reqTooEarly: T(
    "The receiver hadn't finished (ACK still high). Wait for ACK to drop before the next REQ.",
    "O receptor não tinha terminado (ACK ainda alto). Espere o ACK descer antes do próximo REQ.",
    "Le récepteur n’avait pas fini (ACK haut). Attends qu’ACK retombe.",
  ),
  dropTooEarly: T(
    "You dropped REQ before the receiver said ACK — it never got the byte!",
    "Você baixou REQ antes do receptor dizer ACK — ele nunca pegou o byte!",
    "REQ baissé avant l’ACK — l’octet est perdu !",
  ),
};

export function CommHs({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [hs, setHs] = useState<Hs>(hsInit);
  const [wave, setWave] = useState<{ req: number; ack: number; data: number | null }[]>([
    { req: 0, ack: 0, data: null },
  ]);
  const [err, setErr] = useState<Exclude<HsError, "nothing"> | null>(null);
  const [handshakes, setHandshakes] = useState(0);
  const done = hsDone(hs);
  useSolveWhen(done, onSolve, solved);
  const push = (s: Hs) =>
    setWave((w) => [...w, { req: s.req, ack: s.ack, data: s.data }].slice(-14));
  useEffect(() => {
    const nxt = hsReceive(hs);
    if (!nxt) return;
    const id = setTimeout(
      () => {
        sfx(nxt.ack ? "on" : "off");
        setHs(nxt);
        push(nxt);
        if (!nxt.ack) setHandshakes((h) => h + 1);
      },
      550 + Math.random() * 900,
    );
    return () => clearTimeout(id);
  }, [hs]);
  const act = (a: HsAction) => {
    if (done) return;
    const r = hsSend(hs, a);
    if (r.err === "nothing") return;
    if (r.err) {
      sfx("fail");
      setErr(r.err);
    } else {
      sfx(a === "req0" ? "off" : a === "req1" ? "on" : "click");
      setErr(null);
    }
    setHs(r.s);
    push(r.s);
  };
  const nextCh = HS_MESSAGE[hs.next];
  const X = (i: number) => 52 + i * 24;
  const lane = (sig: "req" | "ack", y: number) => {
    let d = "";
    wave.forEach((w, i) => {
      const yy = w[sig] ? y - 14 : y;
      d += i === 0 ? `M${X(0)} ${yy}` : ` V${yy}`;
      d += ` H${X(i + 1)}`;
    });
    return d;
  };
  return (
    <div className="forge-w">
      <Goal
        text={T(
          `Send "${HS_MESSAGE}" to the receiver, one byte per handshake: data → REQ↑ → wait for ACK↑ → REQ↓ → wait for ACK↓.`,
          `Envie "${HS_MESSAGE}" ao receptor, um byte por aperto de mão: dado → REQ↑ → espere ACK↑ → REQ↓ → espere ACK↓.`,
          `Envoie "${HS_MESSAGE}" au récepteur, un octet par poignée de main : donnée → REQ↑ → attends ACK↑ → REQ↓ → attends ACK↓.`,
        )}
        done={solved}
        sub={`${hs.received.length}/${HS_MESSAGE.length} · ${hs.errors} ${t(T("errors", "erros", "erreurs"))}`}
      />
      <div className="par-hs">
        <div className="par-hsend">
          <small>{t(T("Sender (you)", "Emissor (você)", "Émetteur (toi)"))}</small>
          <div className="par-hsmsg mono">
            {HS_MESSAGE.split("").map((c, i) => (
              <span
                key={i}
                className={i < hs.received.length ? "sent" : i === hs.next ? "next" : ""}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
        <div className="par-wires">
          <div className={`par-wire${hs.req ? " hi" : ""}`}>
            REQ <span>→</span>
          </div>
          <div className={`par-wire ack${hs.ack ? " hi" : ""}`}>
            <span>←</span> ACK
          </div>
          <div className={`par-wire data${hs.data !== null ? " hi" : ""}`}>
            DATA
            <span className="mono">
              {hs.data !== null
                ? ` '${String.fromCharCode(hs.data)}' ${hs.data.toString(2).padStart(8, "0")}`
                : " ········"}
            </span>
          </div>
        </div>
        <div className="par-hrecv">
          <small>{t(T("Receiver", "Receptor", "Récepteur"))}</small>
          <div className={`par-lcd small${done ? " win" : ""}`}>
            {HS_MESSAGE.split("").map((_, i) => (
              <span key={i}>{hs.received[i] ?? " "}</span>
            ))}
          </div>
        </div>
      </div>
      <svg viewBox={`0 0 ${X(14) + 6} 96`} className="par-wave">
        <text x={4} y={30} className="par-ax">
          REQ
        </text>
        <text x={4} y={60} className="par-ax">
          ACK
        </text>
        <text x={4} y={88} className="par-ax">
          DATA
        </text>
        <path d={lane("req", 34)} className="par-sig req" />
        <path d={lane("ack", 64)} className="par-sig ack" />
        {wave.map((w, i) =>
          w.data !== null ? (
            <g key={i}>
              <rect x={X(i) + 1} y={74} width={22} height={16} rx={5} className="par-databox" />
              <text x={X(i) + 12} y={86} textAnchor="middle" className="par-ax">
                {String.fromCharCode(w.data)}
              </text>
            </g>
          ) : (
            <line key={i} x1={X(i)} x2={X(i + 1)} y1={82} y2={82} className="par-sig idle" />
          ),
        )}
      </svg>
      <div className="w-row center">
        <button className="btn par-hsbtn" onClick={() => act("data")} disabled={done || !nextCh}>
          📦 {t(T("Put", "Pôr", "Mettre"))} '{nextCh ?? "—"}'{" "}
          {t(T("on data", "no dado", "sur DATA"))}
        </button>
        <button
          className={`btn par-hsbtn${hs.req ? "" : " primary"}`}
          onClick={() => act("req1")}
          disabled={done || hs.req === 1}
        >
          REQ ↑
        </button>
        <button
          className={`btn par-hsbtn${hs.req ? " primary" : ""}`}
          onClick={() => act("req0")}
          disabled={done || hs.req === 0}
        >
          REQ ↓
        </button>
      </div>
      {err && <p className="bad-text">✕ {t(HS_ERR[err])}</p>}
      {!err && !done && (
        <p className="w-note">
          {hs.req && !hs.ack
            ? t(
                T(
                  "Waiting for the receiver to say ACK…",
                  "Esperando o receptor dizer ACK…",
                  "On attend l’ACK du récepteur…",
                ),
              )
            : !hs.req && hs.ack
              ? t(
                  T(
                    "Receiver is finishing up — wait for ACK to drop…",
                    "O receptor está terminando — espere o ACK descer…",
                    "Le récepteur termine — attends qu’ACK retombe…",
                  ),
                )
              : hs.req && hs.ack
                ? t(
                    T(
                      "Got it! Now you can drop REQ.",
                      "Recebido! Agora pode baixar o REQ.",
                      "Reçu ! Tu peux baisser REQ.",
                    ),
                  )
                : " "}
        </p>
      )}
      {done && (
        <p className="good">
          ✓{" "}
          {t(
            T(
              `Delivered in ${handshakes} handshakes over 8 parallel data wires. A serial link with 1 data wire would need ${handshakes * 8} — so fast serial links ditch the handshake and send bits back-to-back on a clock.`,
              `Entregue em ${handshakes} apertos de mão com 8 fios de dados em paralelo. Um link serial com 1 fio precisaria de ${handshakes * 8} — por isso links seriais rápidos dispensam o aperto e mandam bits colados num relógio.`,
              `Livré en ${handshakes} poignées de main sur 8 fils parallèles. Un lien série à 1 fil en demanderait ${handshakes * 8}.`,
            ),
          )}
        </p>
      )}
    </div>
  );
}

/* =====================================================================
   L21 — PARALLEL PROCESSING
   ===================================================================== */

/* ---------- par-amdahl ---------- */

export function ParAmdahl({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [n, setN] = useState(1);
  const [level, setLevel] = useState(0);
  const r = AMDAHL_ROUNDS[Math.min(round, AMDAHL_ROUNDS.length - 1)]!;
  const p = REWRITES[level]!.p;
  const S = amdahl(p, n);
  const cost = amdahlCost(n, level);
  const met = round < AMDAHL_ROUNDS.length && amdahlMet(round, n, level);
  useRoundAdvance(met, round, AMDAHL_ROUNDS.length, setRound, 1400);
  useSolveWhen(round >= AMDAHL_ROUNDS.length, onSolve, solved);
  const YMAX = 16;
  const X = (k: number) => 34 + ((k - 1) / (MAX_CORES - 1)) * 274;
  const Y = (s: number) => 150 - (Math.min(s, YMAX) / YMAX) * 140;
  const curve = (pp: number) =>
    Array.from(
      { length: MAX_CORES },
      (_, i) => `${i ? "L" : "M"}${X(i + 1).toFixed(1)} ${Y(amdahl(pp, i + 1)).toFixed(1)}`,
    ).join(" ");
  const limit = 1 / (1 - p);
  const stuck = round === 1 && level === 0 && n >= 30;
  const serialW = (1 - p) * 100;
  return (
    <div className="forge-w">
      <Goal
        text={
          round === 0
            ? T(
                `Make the render job ${AMDAHL_ROUNDS[0]!.target}× faster by buying cores ($${CORE_PRICE} each, budget $${BUDGET}).`,
                `Deixe o trabalho de renderização ${AMDAHL_ROUNDS[0]!.target}× mais rápido comprando núcleos ($${CORE_PRICE} cada, orçamento $${BUDGET}).`,
                `Rends le rendu ${AMDAHL_ROUNDS[0]!.target}× plus rapide en achetant des cœurs (${CORE_PRICE} $ l’un, budget ${BUDGET} $).`,
              )
            : T(
                `Now reach ${AMDAHL_ROUNDS[1]!.target}× — same $${BUDGET} budget. Cores alone won't cut it…`,
                `Agora chegue a ${AMDAHL_ROUNDS[1]!.target}× — mesmo orçamento de $${BUDGET}. Só núcleos não bastam…`,
                `Atteins ${AMDAHL_ROUNDS[1]!.target}× — même budget de ${BUDGET} $. Des cœurs seuls ne suffiront pas…`,
              )
        }
        done={solved}
        sub={`${Math.min(round, AMDAHL_ROUNDS.length)}/${AMDAHL_ROUNDS.length}`}
      />
      <div className="par-timebar" aria-hidden>
        <div
          className={`par-tb-serial${true && `${serialW}%` != null ? " forge-layout-width" : ""}`}
          style={{ "--forge-layout-width": layoutLength(`${serialW}%`) } as CSSProperties}
        >
          {serialW >= 6 && t(T("serial", "serial", "série"))}
        </div>
        <div
          className={`par-tb-par${true && `${(p * 100) / n}%` != null ? " forge-layout-width" : ""}`}
          style={{ "--forge-layout-width": layoutLength(`${(p * 100) / n}%`) } as CSSProperties}
        >
          {Array.from({ length: Math.min(n, 40) }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <div className="par-tb-saved" />
      </div>
      <p className="w-note">
        {t(
          T(
            "Bar = time to finish. Red can't be split; blue is shared by all cores.",
            "Barra = tempo para terminar. O vermelho não se divide; o azul é dividido entre os núcleos.",
            "Barre = temps total. Le rouge ne se partage pas ; le bleu se partage entre les cœurs.",
          ),
        )}
      </p>
      <div className="w-split">
        <svg viewBox="0 0 320 172" className="par-chart">
          {[0, 4, 8, 12, 16].map((s) => (
            <g key={s}>
              <line x1={34} x2={308} y1={Y(s)} y2={Y(s)} className="par-grid" />
              <text x={28} y={Y(s) + 4} className="par-ax dim" textAnchor="end">
                {s}×
              </text>
            </g>
          ))}
          {[1, 10, 20, 30, 40, 50].map((k) => (
            <text key={k} x={X(k)} y={166} className="par-ax dim" textAnchor="middle">
              {k}
            </text>
          ))}
          <line x1={34} x2={308} y1={Y(r.target)} y2={Y(r.target)} className="par-target" />
          <text x={306} y={Y(r.target) - 4} className="par-ax target" textAnchor="end">
            {t(T("goal", "meta", "but"))} {r.target}×
          </text>
          {limit <= YMAX && (
            <>
              <line x1={34} x2={308} y1={Y(limit)} y2={Y(limit)} className="par-limit" />
              <text x={38} y={Y(limit) - 4} className="par-ax warn">
                {t(T("ceiling", "teto", "plafond"))} 1/(1−p) = {limit.toFixed(0)}×
              </text>
            </>
          )}
          <path d={curve(p)} className="par-curve" />
          <circle cx={X(n)} cy={Y(S)} r={6} className={`par-dot${met ? " hit" : ""}`} />
        </svg>
        <div className="w-col">
          <div className={`bignum${met ? " hit" : ""}`}>{S.toFixed(2)}×</div>
          <div className="par-formula mono">
            S = 1 / ((1 − {p.toFixed(2)}) + {p.toFixed(2)}/{n})
          </div>
          <div className="w-row">
            <Readout
              v={`$${cost}`}
              label={t(
                T(`spent of $${BUDGET}`, `gastos de $${BUDGET}`, `dépensés sur ${BUDGET} $`),
              )}
              tone={cost > BUDGET ? "warn" : undefined}
            />
            <Readout
              v={`${Math.round(p * 100)}%`}
              label={t(
                T(
                  "of the code is parallel (p)",
                  "do código é paralelo (p)",
                  "du code est parallèle (p)",
                ),
              )}
            />
          </div>
        </div>
      </div>
      <Slider
        value={n}
        min={1}
        max={MAX_CORES}
        onChange={(v) => (sfx("tick"), setN(v))}
        label={t(T("Cores", "Núcleos", "Cœurs"))}
        format={(v) => `${v} · $${v * CORE_PRICE}`}
      />
      {round >= 1 && (
        <div className="w-col">
          <small className="w-note">
            {t(
              T(
                "Pay programmers to make more of the code parallel:",
                "Pague programadores para deixar mais código paralelo:",
                "Paie des programmeurs pour paralléliser plus de code :",
              ),
            )}
          </small>
          <Seg
            value={level}
            options={REWRITES.map((_, i) => i)}
            onChange={setLevel}
            render={(i) => `${Math.round(REWRITES[i]!.p * 100)}% · $${REWRITES[i]!.cost}`}
          />
        </div>
      )}
      {stuck && (
        <p className="w-note">
          💡{" "}
          {t(
            T(
              `Even with infinite cores, 10% serial work means at most ${limit.toFixed(0)}×. Shrink the serial part!`,
              `Mesmo com infinitos núcleos, 10% de trabalho serial dá no máximo ${limit.toFixed(0)}×. Diminua a parte serial!`,
              `Même avec une infinité de cœurs, 10 % de travail série limite à ${limit.toFixed(0)}×. Réduis la partie série !`,
            ),
          )}
        </p>
      )}
      {cost > BUDGET && (
        <p className="bad-text">
          {t(T("Over budget!", "Estourou o orçamento!", "Budget dépassé !"))}
        </p>
      )}
    </div>
  );
}

/* ---------- par-simd ---------- */

const SIMD_GOALS = [
  T(
    "Write a shader that turns the picture grey: brightness = (r+g+b)/3. Finish 64 pixels in ≤ 16 cycles.",
    "Escreva um shader que deixa a imagem cinza: brilho = (r+g+b)/3. Termine 64 pixels em ≤ 16 ciclos.",
    "Écris un shader qui rend l’image grise : luminosité = (r+g+b)/3. 64 pixels en ≤ 16 cycles.",
  ),
  T(
    "Night vision! Make the negative of the grey picture, in ≤ 20 cycles.",
    "Visão noturna! Faça o negativo da imagem cinza, em ≤ 20 ciclos.",
    "Vision nocturne ! Fais le négatif de l’image grise, en ≤ 20 cycles.",
  ),
  T(
    "Poster: pure black & white (white when brightness > 127). Budget: 16 cycles. Can you skip a step?",
    "Pôster: só preto e branco (branco quando brilho > 127). Orçamento: 16 ciclos. Dá para pular um passo?",
    "Affiche : noir et blanc pur (blanc si luminosité > 127). Budget : 16 cycles. Peux-tu sauter une étape ?",
  ),
];

function PixelGrid({
  colors,
  hot,
  className,
}: {
  colors: (string | null)[];
  hot?: Set<number>;
  className?: string;
}) {
  return (
    <svg viewBox={`0 0 ${IMG_W * 20} ${IMG_W * 20}`} className={`par-pix ${className ?? ""}`}>
      {colors.map((c, i) => (
        <rect
          key={i}
          x={(i % IMG_W) * 20 + 1}
          y={Math.floor(i / IMG_W) * 20 + 1}
          width={18}
          height={18}
          rx={3}
          fill={c ?? "var(--panel-3)"}
          className={hot?.has(i) ? "hot" : ""}
        />
      ))}
    </svg>
  );
}

export function ParSimd({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [prog, setProg] = useState<SimdOp[]>([]);
  const [lanes, setLanes] = useState(1);
  const [cyc, setCyc] = useState(-1); // cycles executed while running
  const [result, setResult] = useState<"ok" | "wrong" | "slow" | null>(null);
  const r = SIMD_ROUNDS[Math.min(round, SIMD_ROUNDS.length - 1)]!;
  const total = simdCycles(prog.length, lanes);
  const running = cyc >= 0 && cyc < total;
  const met = result === "ok";
  useRoundAdvance(
    met,
    round,
    SIMD_ROUNDS.length,
    (x) => {
      setRound(x);
      setResult(null);
      setCyc(-1);
    },
    1500,
  );
  useSolveWhen(round >= SIMD_ROUNDS.length, onSolve, solved);
  useEffect(() => {
    if (!running) return;
    const ms = Math.max(16, Math.min(160, 2600 / total));
    const id = setTimeout(() => {
      const nx = cyc + 1;
      if (nx % prog.length === 0) sfx("tick");
      setCyc(nx);
      if (nx >= total) {
        const ok = shaderMatches(prog, r.ref);
        const res = !ok ? "wrong" : total > r.budget ? "slow" : "ok";
        setResult(res);
        if (res !== "ok") sfx("fail");
      }
    }, ms);
    return () => clearTimeout(id);
  }, [cyc, running, total, prog, r]);
  const edit = (p: SimdOp[]) => {
    if (running) return;
    setProg(p);
    setCyc(-1);
    setResult(null);
  };
  const wave = prog.length ? Math.floor(Math.max(0, cyc) / prog.length) : 0;
  const opIdx = prog.length ? Math.max(0, cyc) % prog.length : 0;
  const doneUpTo = cyc < 0 ? 0 : cyc >= total ? IMG_N : wave * lanes;
  const hot = new Set<number>();
  if (running) for (let i = wave * lanes; i < Math.min(IMG_N, (wave + 1) * lanes); i++) hot.add(i);
  const out = PICTURE.map((px, i) => (i < doneUpTo ? gray(runShader(prog, px)) : null));
  const target = PICTURE.map((px) => gray(runShader(r.ref, px)));
  return (
    <div className="forge-w">
      <Goal
        text={SIMD_GOALS[Math.min(round, SIMD_GOALS.length - 1)]!}
        done={solved}
        sub={`${Math.min(round, SIMD_ROUNDS.length)}/${SIMD_ROUNDS.length}`}
      />
      <div className="par-simd">
        <figure>
          <PixelGrid colors={PICTURE.map(rgb)} hot={hot} />
          <figcaption>{t(T("input", "entrada", "entrée"))}</figcaption>
        </figure>
        <figure>
          <PixelGrid colors={out} hot={hot} className="out" />
          <figcaption>{t(T("your output", "sua saída", "ta sortie"))}</figcaption>
        </figure>
        <figure>
          <PixelGrid colors={target} className="target" />
          <figcaption>{t(T("target", "alvo", "cible"))}</figcaption>
        </figure>
      </div>
      <div
        className={`par-lanes${true && `repeat(${lanes}, 1fr)` != null ? " forge-layout-grid-template-columns" : ""}`}
        style={{ "--forge-layout-grid-template-columns": `repeat(${lanes}, 1fr)` } as CSSProperties}
      >
        {Array.from({ length: lanes }, (_, i) => (
          <div key={i} className={`par-lanechip${running ? " busy" : ""}`}>
            <small>L{i}</small>
            {lanes <= 8 && (
              <span className="mono">
                {running ? SIMD_OPS[prog[opIdx]!].label.replace(/^v\s*/, "") : "·"}
              </span>
            )}
          </div>
        ))}
      </div>
      {running && (
        <p className="par-now mono">
          {t(T("all lanes", "todas as pistas", "toutes les voies"))}:{" "}
          <b>{SIMD_OPS[prog[opIdx]!].label}</b>
        </p>
      )}
      <div className="par-prog">
        <span className="par-prog-label mono">shader:</span>
        {prog.length === 0 && (
          <span className="w-note">
            {t(
              T("tap instructions below", "toque nas instruções abaixo", "touche les instructions"),
            )}
          </span>
        )}
        {prog.map((op, i) => (
          <button
            key={i}
            className={`par-op placed${running && i === opIdx ? " now" : ""}`}
            onClick={() => edit(prog.filter((_, j) => j !== i))}
          >
            {SIMD_OPS[op].label}
          </button>
        ))}
      </div>
      <div className="par-palette">
        {SIMD_PALETTE.map((op) => (
          <button
            key={op}
            className="par-op"
            disabled={prog.length >= 6 || running}
            onClick={() => (sfx("click"), edit([...prog, op]))}
          >
            {SIMD_OPS[op].label}
          </button>
        ))}
      </div>
      <div className="w-row">
        <span className="w-note">{t(T("Lanes", "Pistas", "Voies"))}</span>
        <Seg
          value={lanes}
          options={LANE_OPTIONS}
          onChange={(v) => !running && (setLanes(v), setCyc(-1), setResult(null))}
        />
      </div>
      <div className="w-row">
        <Readout
          v={`${running ? cyc : total}`}
          label={t(
            T(
              `cycles (budget ${r.budget})`,
              `ciclos (orçamento ${r.budget})`,
              `cycles (budget ${r.budget})`,
            ),
          )}
          tone={prog.length === 0 ? undefined : total <= r.budget ? "accent" : "warn"}
        />
        <Readout
          v={`${IMG_N}×${prog.length}`}
          label={t(T("1 lane would need", "1 pista precisaria", "1 voie demanderait"))}
        />
        <div className="forge-layout-flex-1" />
        <button
          className="btn go"
          disabled={prog.length === 0 || running}
          onClick={() => (setResult(null), setCyc(0))}
        >
          ▶ {t(T("Run on the GPU", "Rodar na GPU", "Lancer sur le GPU"))}
        </button>
      </div>
      {result === "wrong" && (
        <p className="bad-text">
          ✕{" "}
          {t(
            T(
              "The picture doesn't match the target. Check your shader's steps.",
              "A imagem não bate com o alvo. Confira os passos do shader.",
              "L’image ne correspond pas. Vérifie ton shader.",
            ),
          )}
        </p>
      )}
      {result === "slow" && (
        <p className="bad-text">
          ✕{" "}
          {t(
            T(
              `Right picture, but ${total} cycles > ${r.budget}. More lanes, or fewer instructions?`,
              `Imagem certa, mas ${total} ciclos > ${r.budget}. Mais pistas ou menos instruções?`,
              `Bonne image, mais ${total} cycles > ${r.budget}. Plus de voies ou moins d’instructions ?`,
            ),
          )}
        </p>
      )}
      {result === "ok" && (
        <p className="good">
          ✓{" "}
          {t(
            T(
              `${lanes} lanes × ${prog.length} instructions: ${total} cycles instead of ${IMG_N * prog.length}.`,
              `${lanes} pistas × ${prog.length} instruções: ${total} ciclos em vez de ${IMG_N * prog.length}.`,
              `${lanes} voies × ${prog.length} instructions : ${total} cycles au lieu de ${IMG_N * prog.length}.`,
            ),
          )}
        </p>
      )}
    </div>
  );
}

/* ---------- par-div ---------- */

export function ParDiv({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [sky, setSky] = useState<Form>("branch");
  const [stripes, setStripes] = useState<Form>("branch");
  const [pos, setPos] = useState(-1); // global cycle index while running
  const [last, setLast] = useState<{ cycles: number; util: number; ok: boolean } | null>(null);
  const traces = useMemo(
    () => Array.from({ length: IMG_W }, (_, y) => warpTrace(y, sky, stripes)),
    [sky, stripes],
  );
  const total = traces.reduce((s, tr) => s + tr.length, 0);
  const running = pos >= 0 && pos < total;
  useSolveWhen(!!last?.ok, onSolve, solved);
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      const nx = pos + 1;
      setPos(nx);
      if (nx >= total) {
        const ok = total <= DIV_BUDGET;
        setLast({ cycles: total, util: divUtilisation(sky, stripes), ok });
        sfx(ok ? "pass" : "fail");
      }
    }, 34);
    return () => clearTimeout(id);
  }, [pos, running, total, sky, stripes]);
  // Locate the current warp + instruction.
  let warp = 0;
  let ins = Math.max(0, pos);
  while (warp < IMG_W - 1 && ins >= traces[warp]!.length) ins -= traces[warp++]!.length;
  if (pos >= total) ((warp = IMG_W - 1), (ins = traces[warp]!.length - 1));
  const tr = traces[warp]!;
  const cur = tr[Math.min(ins, tr.length - 1)]!;
  const doneRows = pos < 0 ? 0 : pos >= total ? IMG_W : warp;
  const img = Array.from({ length: IMG_N }, (_, i) =>
    Math.floor(i / IMG_W) < doneRows ? rgb(stripesPixel(i % IMG_W, Math.floor(i / IMG_W))) : null,
  );
  const hot = new Set<number>();
  if (running) cur.mask.forEach((m, x) => m && hot.add(warp * IMG_W + x));
  const toggle = (which: "sky" | "stripes") => {
    if (running) return;
    sfx("click");
    if (which === "sky") setSky(sky === "branch" ? "select" : "branch");
    else setStripes(stripes === "branch" ? "select" : "branch");
    setPos(-1);
  };
  const code = (f: Form, cond: string, a: string[], b: string[]) =>
    f === "branch" ? (
      <>
        <div>
          <span className="kw">if</span> ({cond}) {"{"}
        </div>
        {a.map((l) => (
          <div key={l} className="ind">
            {l}
          </div>
        ))}
        <div>
          {"}"} <span className="kw">else</span> {"{"}
        </div>
        {b.map((l) => (
          <div key={l} className="ind">
            {l}
          </div>
        ))}
        <div>{"}"}</div>
      </>
    ) : (
      <>
        <div className="dim">
          //{" "}
          {t(
            T(
              "every lane computes both…",
              "toda pista calcula os dois…",
              "chaque voie calcule les deux…",
            ),
          )}
        </div>
        <div>A = {a.join("; ")}</div>
        <div>B = {b.join("; ")}</div>
        <div>
          c = <span className="kw">select</span>({cond}, A, B)
        </div>
      </>
    );
  return (
    <div className="forge-w">
      <Goal
        text={T(
          `Render the striped landscape in ≤ ${DIV_BUDGET} cycles. Each warp is one row of 8 lanes. Rewrite branches as select() — but only where it helps!`,
          `Desenhe a paisagem listrada em ≤ ${DIV_BUDGET} ciclos. Cada warp é uma linha de 8 pistas. Reescreva ifs como select() — mas só onde ajuda!`,
          `Dessine le paysage rayé en ≤ ${DIV_BUDGET} cycles. Chaque warp est une ligne de 8 voies. Remplace des if par select() — seulement là où ça aide !`,
        )}
        done={solved}
        sub={last ? `${last.cycles} ${t(T("cycles", "ciclos", "cycles"))}` : undefined}
      />
      <div className="w-split">
        <div className="w-col">
          <div className={`par-code mono${running ? " dim" : ""}`}>
            <div className="dim">
              //{" "}
              {t(
                T(
                  "sky or grass? (depends on y)",
                  "céu ou grama? (depende de y)",
                  "ciel ou herbe ? (dépend de y)",
                ),
              )}
            </div>
            {code(sky, "y < 4", ["c = sky(x, y)"], ["c = grass(x, y)"])}
            <button
              className={`btn sm par-swap${sky === "select" ? " on" : ""}`}
              onClick={() => toggle("sky")}
              disabled={running}
            >
              ⇄{" "}
              {sky === "branch"
                ? t(T("make it select()", "trocar por select()", "en select()"))
                : t(T("back to if/else", "voltar para if/else", "revenir au if/else"))}
            </button>
            <div className="dim forge-gap">
              // {t(T("stripes (depends on x)", "listras (depende de x)", "rayures (dépend de x)"))}
            </div>
            {code(stripes, "x is odd", ["c += 40"], ["c −= 40"])}
            <button
              className={`btn sm par-swap${stripes === "select" ? " on" : ""}`}
              onClick={() => toggle("stripes")}
              disabled={running}
            >
              ⇄{" "}
              {stripes === "branch"
                ? t(T("make it select()", "trocar por select()", "en select()"))
                : t(T("back to if/else", "voltar para if/else", "revenir au if/else"))}
            </button>
          </div>
          <button className="btn go" disabled={running} onClick={() => (setLast(null), setPos(0))}>
            ▶ {t(T("Run the warps", "Rodar os warps", "Lancer les warps"))}
          </button>
        </div>
        <div className="w-col par-divview">
          <PixelGrid colors={img} hot={hot} />
          <div className="par-warp">
            <div className="par-warphead mono">
              warp {warp} · y={warp}
            </div>
            <div className="par-maskrow">
              {cur.mask.map((m, x) => (
                <span key={x} className={pos < 0 ? "" : m ? "on" : "off"}>
                  {pos < 0 ? x : m ? "▮" : "z"}
                </span>
              ))}
            </div>
            <div className="par-insn mono">{pos < 0 ? "—" : cur.label}</div>
          </div>
        </div>
      </div>
      <div className="w-row">
        <Readout
          v={pos < 0 ? "?" : Math.min(pos, total)}
          label={t(
            T(
              `cycles (budget ${DIV_BUDGET})`,
              `ciclos (orçamento ${DIV_BUDGET})`,
              `cycles (budget ${DIV_BUDGET})`,
            ),
          )}
          tone={last ? (last.ok ? "accent" : "warn") : undefined}
        />
        <Readout
          v={last ? `${Math.round(last.util * 100)}%` : "?"}
          label={t(T("lanes awake", "pistas acordadas", "voies actives"))}
        />
      </div>
      {last && !last.ok && (
        <p className="bad-text">
          ✕{" "}
          {t(
            T(
              `${last.cycles} cycles. Watch the lanes: where do half of them sleep (z)? And where does select() make every lane do extra work for nothing?`,
              `${last.cycles} ciclos. Olhe as pistas: onde metade dorme (z)? E onde o select() faz todo mundo trabalhar à toa?`,
              `${last.cycles} cycles. Où la moitié des voies dorment-elles (z) ? Et où select() fait-il travailler tout le monde pour rien ?`,
            ),
          )}
        </p>
      )}
      {last?.ok && (
        <p className="good">
          ✓{" "}
          {t(
            T(
              "Stripes disagree inside a warp, so select() is cheaper there. Sky/grass agree across the whole row, so a real branch skips the unused side.",
              "As listras discordam dentro do warp, então select() é mais barato ali. Céu/grama concordam na linha toda, então um if de verdade pula o lado não usado.",
              "Les rayures divergent dans le warp : select() y est moins cher. Ciel/herbe sont uniformes sur la ligne : un vrai if saute le côté inutile.",
            ),
          )}
        </p>
      )}
    </div>
  );
}

/* ---------- par-msi ---------- */

const ACT_LABEL: Record<BusAct, Text> = {
  hit: T("Use my copy (no bus)", "Usar minha cópia (sem barramento)", "Ma copie (sans bus)"),
  busrd: T("BusRd: fetch a copy", "BusRd: buscar uma cópia", "BusRd : chercher une copie"),
  busrdx: T(
    "BusRdX: fetch & invalidate others",
    "BusRdX: buscar e invalidar os outros",
    "BusRdX : chercher et invalider",
  ),
};

export function ParMsi({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [hist, setHist] = useState<Coh[]>([cohInit()]);
  const [flash, setFlash] = useState<{
    flushed?: 0 | 1;
    invalidated?: 0 | 1;
    core?: 0 | 1;
    act?: BusAct;
    n: number;
  }>({ n: 0 });
  const [err, setErr] = useState<{
    kind: "nocopy" | "stale";
    core: number;
    got?: number;
    want?: number;
  } | null>(null);
  const [extra, setExtra] = useState(0);
  const [reads, setReads] = useState<(number | undefined)[]>([]);
  const step = hist.length - 1;
  const s = hist[step]!;
  const done = step >= COH_PROGRAM.length && !err;
  useSolveWhen(done, onSolve, solved);
  const op = COH_PROGRAM[step];
  const apply = (act: BusAct) => {
    if (!op || err?.kind === "stale") return;
    const res = cohApply(s, op, act);
    if (res.err === "nocopy") {
      sfx("fail");
      setErr({ kind: "nocopy", core: op.core });
      return;
    }
    if (act !== msiCorrect(s, op) && !res.err) setExtra(extra + 1);
    setFlash({
      flushed: res.flushed,
      invalidated: res.invalidated,
      core: op.core,
      act,
      n: flash.n + 1,
    });
    setHist([...hist, res.s]);
    setReads([...reads.slice(0, step), res.readValue]);
    if (res.err === "stale") {
      sfx("fail");
      setErr({ kind: "stale", core: op.core, got: res.readValue, want: s.truth });
    } else {
      setErr(null);
      sfx(act === "hit" ? "click" : "connect");
    }
  };
  const undo = () => {
    if (hist.length <= 1) return;
    sfx("off");
    setHist(hist.slice(0, -1));
    setErr(null);
    setFlash({ n: flash.n + 1 });
  };
  const reset = () => {
    setHist([cohInit()]);
    setErr(null);
    setExtra(0);
    setReads([]);
    setFlash({ n: flash.n + 1 });
  };
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Two cores share X. For each step, pick the bus action so every read sees the newest value of X.",
          "Dois núcleos compartilham X. Em cada passo, escolha a ação no barramento para toda leitura ver o valor mais novo de X.",
          "Deux cœurs partagent X. À chaque étape, choisis l’action de bus pour que chaque lecture voie la dernière valeur de X.",
        )}
        done={solved}
        sub={`${Math.min(step, COH_PROGRAM.length)}/${COH_PROGRAM.length}`}
      />
      <div className="par-msi">
        {[0, 1].map((c) => (
          <div key={c} className={`par-core${op?.core === c ? " active" : ""}`}>
            <small>
              {t(T("Core", "Núcleo", "Cœur"))} {c}
            </small>
            <div
              key={`${flash.n}-${c}`}
              className={`par-line st-${s.st[c]}${flash.invalidated === c ? " inval" : ""}${flash.flushed === c ? " flush" : ""}${flash.core === c && flash.act ? " acted" : ""}`}
            >
              <b>{s.st[c]}</b>
              <span className="mono">X = {s.st[c] === "I" ? "—" : s.val[c]}</span>
              {s.st[c] !== "I" && s.val[c] !== s.truth && (
                <em className="stale">{t(T("stale!", "velho!", "périmé !"))}</em>
              )}
            </div>
          </div>
        ))}
        <div
          className={`par-busline${flash.act && flash.act !== "hit" ? " pulse" : ""}`}
          key={`bus-${flash.n}`}
        >
          <span>
            {flash.act && flash.act !== "hit"
              ? flash.act === "busrd"
                ? "BusRd"
                : "BusRdX"
              : t(T("bus", "barramento", "bus"))}
          </span>
        </div>
        <div
          className={`par-mem${flash.flushed !== undefined ? " flush" : ""}`}
          key={`mem-${flash.n}`}
        >
          <small>{t(T("Memory", "Memória", "Mémoire"))}</small>
          <b className="mono">X = {s.mem}</b>
        </div>
      </div>
      <div className="par-msilegend">
        <span className="st-M">M = {t(T("mine, changed", "meu, alterado", "à moi, modifié"))}</span>
        <span className="st-S">
          S = {t(T("shared, clean", "compartilhado, limpo", "partagé, propre"))}
        </span>
        <span className="st-I">I = {t(T("invalid", "inválido", "invalide"))}</span>
      </div>
      <ol className="par-program">
        {COH_PROGRAM.map((o, i) => (
          <li
            key={i}
            className={
              i < step
                ? err?.kind === "stale" && i === step - 1
                  ? "bad"
                  : "ok"
                : i === step
                  ? "now"
                  : ""
            }
          >
            <span className="mono">
              {t(T("Core", "Núcleo", "Cœur"))} {o.core}:{" "}
              {o.write !== undefined
                ? `${t(T("write", "escreve", "écrit"))} X = ${o.write}`
                : `${t(T("read", "lê", "lit"))} X`}
            </span>
            {i < step && o.write === undefined && reads[i] !== undefined && (
              <b className="mono">→ {reads[i]}</b>
            )}
          </li>
        ))}
      </ol>
      {op && err?.kind !== "stale" && (
        <div className="w-row center">
          {(["hit", "busrd", "busrdx"] as BusAct[]).map((a) => (
            <button key={a} className="btn par-act" onClick={() => apply(a)}>
              {t(ACT_LABEL[a])}
            </button>
          ))}
        </div>
      )}
      <div className="w-row center">
        <button className="btn ghost sm" onClick={undo} disabled={hist.length <= 1}>
          ↶ {t(T("Undo", "Desfazer", "Annuler"))}
        </button>
        <button className="btn ghost sm" onClick={reset} disabled={hist.length <= 1}>
          {t(T("Restart", "Recomeçar", "Recommencer"))}
        </button>
        {extra > 0 && (
          <span className="w-note">
            {t(
              T(
                `${extra} unneeded bus trip(s) — works, but wastes bus time.`,
                `${extra} viagem(ns) desnecessária(s) no barramento — funciona, mas gasta tempo.`,
                `${extra} trajet(s) de bus inutile(s).`,
              ),
            )}
          </span>
        )}
      </div>
      {err?.kind === "nocopy" && (
        <p className="bad-text">
          ✕{" "}
          {t(
            T(
              `Core ${err.core}'s line is Invalid (I) — there's no copy to use. Ask the bus for it.`,
              `A linha do núcleo ${err.core} está Inválida (I) — não há cópia. Peça pelo barramento.`,
              `La ligne du cœur ${err.core} est invalide (I) : demande-la au bus.`,
            ),
          )}
        </p>
      )}
      {err?.kind === "stale" && (
        <p className="bad-text">
          ✕{" "}
          {t(
            T(
              `Core ${err.core} read ${err.got}, but the newest X is ${err.want}! Its copy went stale because a write didn't invalidate it. Undo back to that write.`,
              `O núcleo ${err.core} leu ${err.got}, mas o X mais novo é ${err.want}! A cópia ficou velha porque uma escrita não a invalidou. Desfaça até essa escrita.`,
              `Le cœur ${err.core} a lu ${err.got}, mais X vaut ${err.want} ! Sa copie est périmée. Reviens à l’écriture fautive.`,
            ),
          )}
        </p>
      )}
      {done && (
        <p className="good">
          ✓{" "}
          {t(
            T(
              "Coherent! Writers invalidate other copies; readers of a Modified line make it write back first.",
              "Coerente! Quem escreve invalida as outras cópias; quem lê uma linha Modificada faz ela ser escrita de volta antes.",
              "Cohérent ! L’écrivain invalide les autres copies ; lire une ligne Modifiée la fait d’abord réécrire.",
            ),
          )}
        </p>
      )}
    </div>
  );
}

/* ---------- par-gpu: the finale ---------- */

const LAYER_INFO: Record<string, { icon: string; name: Text }> = {
  black: { icon: "⬛", name: T("Black", "Preto", "Noir") },
  sky: { icon: "🌅", name: T("Sunset sky", "Céu de pôr do sol", "Ciel couchant") },
  checker: { icon: "▦", name: T("Checkerboard", "Xadrez", "Damier") },
  none: { icon: "∅", name: T("Nothing", "Nada", "Rien") },
  sun: { icon: "☀️", name: T("Sun", "Sol", "Soleil") },
  ring: { icon: "🪐", name: T("Ring", "Anel", "Anneau") },
  glow: { icon: "✨", name: T("Glow", "Brilho", "Halo") },
  stripes: { icon: "📺", name: T("Scanlines", "Linhas de TV", "Lignes TV") },
};
const LAYER_TITLE: Record<keyof typeof GPU_LAYERS, Text> = {
  bg: T("Background", "Fundo", "Fond"),
  shape: T("Shape", "Forma", "Forme"),
  fx: T("Effect", "Efeito", "Effet"),
};

function drawGpu(
  cv: HTMLCanvasElement | null,
  pick: GpuPick,
  time: number,
  upto = GPU_N,
  hot0 = -1,
  hot1 = -1,
) {
  const ctx = cv?.getContext("2d");
  if (!ctx) return;
  const img = ctx.createImageData(GPU_W, GPU_W);
  for (let i = 0; i < GPU_N; i++) {
    const x = i % GPU_W;
    const y = Math.floor(i / GPU_W);
    const c: Rgb =
      i >= hot0 && i < hot1
        ? [124, 140, 255]
        : i < upto
          ? gpuShade(pick, x, y, time)
          : [16, 19, 28];
    img.data[i * 4] = c[0];
    img.data[i * 4 + 1] = c[1];
    img.data[i * 4 + 2] = c[2];
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

const CONFETTI = Array.from({ length: 40 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 53) % 90) / 100,
  hue: [
    "var(--sig-high)",
    "var(--accent)",
    "var(--sig-x)",
    "var(--sig-bus)",
    "var(--forge-hue-rose)",
  ][i % 5]!,
  rot: (i * 47) % 360,
}));

export function ParGpu({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [pick, setPick] = useState<GpuPick>({ bg: 0, shape: 0, fx: 0 });
  const [lanes, setLanes] = useState(1);
  const [verdict, setVerdict] = useState<"wrong" | "slow" | null>(null);
  const [won, setWon] = useState(false);
  const [party, setParty] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const targetCv = useRef<HTMLCanvasElement>(null);
  const player = usePlayer();
  useSolveWhen(won, onSolve, solved);
  const ops = gpuOps(pick);
  const waves = Math.ceil(GPU_N / lanes);
  const cycles = gpuCycles(pick, lanes);
  const fps = Math.min(999, Math.round((60 * GPU_BUDGET) / cycles));
  useEffect(() => drawGpu(targetCv.current, GPU_TARGET, 0), []);
  // Progressive render while the lanes sweep the screen.
  useEffect(() => {
    if (won) return;
    if (player.pos < 0) return drawGpu(canvas.current, pick, 0, 0);
    const w = Math.floor(player.pos * waves);
    const upto = Math.min(GPU_N, w * lanes);
    drawGpu(
      canvas.current,
      pick,
      0,
      upto,
      player.pos < 1 ? upto : -1,
      player.pos < 1 ? upto + lanes : -1,
    );
  }, [player.pos, pick, waves, lanes, won]);
  // After the win: the GPU renders live, every frame, forever.
  useEffect(() => {
    if (!won) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      drawGpu(canvas.current, pick, (now - t0) / 900);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [won, pick]);
  const choose = (layer: keyof typeof GPU_LAYERS, i: number) => {
    if (player.playing) return;
    sfx("click");
    setPick({ ...pick, [layer]: i });
    setVerdict(null);
    if (!won) player.reset();
  };
  const render = () => {
    setVerdict(null);
    sfx("on");
    const ms = Math.max(1100, Math.min(6000, cycles * 4));
    const snapshot = { pick, lanes };
    player.play(ms, () => {
      if (gpuMet(snapshot.pick, snapshot.lanes)) {
        sfx("unlock");
        setWon(true);
        setParty((p) => p + 1);
      } else {
        sfx("fail");
        setVerdict(!gpuSame(snapshot.pick, GPU_TARGET) ? "wrong" : "slow");
      }
    });
  };
  const shownLanes = Math.min(lanes, 64);
  return (
    <div className="forge-w">
      <Goal
        text={T(
          `Final boss: build the shader that draws the target picture, and give your GPU enough lanes to render a frame in ≤ ${GPU_BUDGET} cycles (60 fps).`,
          `Chefão final: monte o shader que desenha a imagem-alvo e dê lanes suficientes à sua GPU para renderizar um quadro em ≤ ${GPU_BUDGET} ciclos (60 fps).`,
          `Boss final : construis le shader de l’image cible et donne assez de voies à ton GPU pour une image en ≤ ${GPU_BUDGET} cycles (60 i/s).`,
        )}
        done={solved}
        sub={won ? "🏆" : undefined}
      />
      <div className="par-gpu">
        <div className={`par-screenwrap${won ? " won" : ""}`}>
          <canvas ref={canvas} width={GPU_W} height={GPU_W} className="par-canvas" />
          {won && (
            <div className="par-confetti" key={party} aria-hidden>
              {CONFETTI.map((c, i) => (
                <i
                  key={i}
                  className={`${true && `${c.left}%` != null ? " forge-layout-left" : ""}${true && `${c.delay}s` != null ? " forge-layout-animation-delay" : ""}${true && c.hue != null ? " forge-layout-background" : ""}${true && `rotate(${c.rot}deg)` != null ? " forge-layout-transform" : ""}`}
                  style={
                    {
                      "--forge-layout-left": layoutLength(`${c.left}%`),
                      "--forge-layout-animation-delay": `${c.delay}s`,
                      "--forge-layout-background": c.hue,
                      "--forge-layout-transform": `rotate(${c.rot}deg)`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          )}
          {player.playing && (
            <div className="par-scanbadge mono">
              {Math.round(player.pos * cycles)} / {cycles}
            </div>
          )}
        </div>
        <div className="w-col par-gpuside">
          <div className="par-targetbox">
            <canvas ref={targetCv} width={GPU_W} height={GPU_W} className="par-canvas small" />
            <small>{t(T("target", "alvo", "cible"))}</small>
          </div>
          {(Object.keys(GPU_LAYERS) as (keyof typeof GPU_LAYERS)[]).map((layer) => (
            <div key={layer} className="par-layer">
              <small>{t(LAYER_TITLE[layer])}</small>
              <div className="par-layeropts">
                {GPU_LAYERS[layer].map((o, i) => (
                  <button
                    key={o.id}
                    className={`par-layerbtn${pick[layer] === i ? " on" : ""}`}
                    onClick={() => choose(layer, i)}
                    disabled={player.playing}
                  >
                    <span>{LAYER_INFO[o.id]!.icon}</span>
                    <b>{t(LAYER_INFO[o.id]!.name)}</b>
                    <small className="mono">{o.ops ? `+${o.ops} ops` : "0"}</small>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="par-gpulanes" aria-hidden>
        {Array.from({ length: shownLanes }, (_, i) => (
          <i
            key={i}
            className={`${player.playing || won ? "busy" : ""}${true && `${(i % 8) * 40}ms` != null ? " forge-layout-animation-delay" : ""}`}
            style={{ "--forge-layout-animation-delay": `${(i % 8) * 40}ms` } as CSSProperties}
          />
        ))}
        {lanes > 64 && <span className="mono">×{lanes / 64}</span>}
      </div>
      <div className="w-row">
        <span className="w-note">{t(T("Lanes", "Pistas", "Voies"))}</span>
        <Seg
          value={lanes}
          options={GPU_LANES}
          onChange={(v) =>
            !player.playing && (setLanes(v), setVerdict(null), won || player.reset())
          }
        />
      </div>
      <div className="w-row">
        <Readout
          v={ops}
          label={t(T("instructions per pixel", "instruções por pixel", "instructions par pixel"))}
        />
        <Readout
          v={waves}
          label={t(
            T(
              `waves (${GPU_N} px ÷ ${lanes})`,
              `ondas (${GPU_N} px ÷ ${lanes})`,
              `vagues (${GPU_N} px ÷ ${lanes})`,
            ),
          )}
        />
        <Readout
          v={cycles}
          label={t(
            T(
              `cycles/frame (≤ ${GPU_BUDGET})`,
              `ciclos/quadro (≤ ${GPU_BUDGET})`,
              `cycles/image (≤ ${GPU_BUDGET})`,
            ),
          )}
          tone={cycles <= GPU_BUDGET ? "accent" : "warn"}
        />
        <Readout v={`${fps}`} label="fps" tone={fps >= 60 ? "accent" : "warn"} />
      </div>
      <div className="w-row center">
        <button className="btn go par-renderbtn" onClick={render} disabled={player.playing}>
          {won
            ? "🔁 " + t(T("Render again", "Renderizar de novo", "Refaire le rendu"))
            : "🚀 " + t(T("Render frame", "Renderizar quadro", "Rendre l’image"))}
        </button>
      </div>
      {verdict === "wrong" && (
        <p className="bad-text">
          ✕{" "}
          {t(
            T(
              "Rendered — but it isn't the target picture. Compare background, shape and effect.",
              "Renderizou — mas não é a imagem-alvo. Compare fundo, forma e efeito.",
              "Rendu — mais ce n’est pas l’image cible. Compare fond, forme et effet.",
            ),
          )}
        </p>
      )}
      {verdict === "slow" && (
        <p className="bad-text">
          ✕{" "}
          {t(
            T(
              `Perfect picture, but ${cycles} cycles per frame is only ${fps} fps — it would stutter. Add lanes!`,
              `Imagem perfeita, mas ${cycles} ciclos por quadro dá só ${fps} fps — vai travar. Mais pistas!`,
              `Image parfaite, mais ${cycles} cycles = ${fps} i/s — ça saccade. Ajoute des voies !`,
            ),
          )}
        </p>
      )}
      {won && (
        <div className="par-victory">
          <div className="par-trophy">🏆</div>
          <div>
            <b>{t(T("You built a GPU!", "Você construiu uma GPU!", "Tu as construit un GPU !"))}</b>
            <p>
              {t(
                T(
                  `${lanes} lanes × ${ops} instructions × ${GPU_N} pixels → ${cycles} cycles per frame, ${fps} fps. It's running live now — change the layers and watch every pixel update at once.`,
                  `${lanes} pistas × ${ops} instruções × ${GPU_N} pixels → ${cycles} ciclos por quadro, ${fps} fps. Agora está rodando ao vivo — mude as camadas e veja todos os pixels mudarem juntos.`,
                  `${lanes} voies × ${ops} instructions × ${GPU_N} pixels → ${cycles} cycles par image, ${fps} i/s. Il tourne en direct : change les couches !`,
                ),
              )}
            </p>
            <p className="w-note">
              {t(
                T(
                  "From one NAND gate to adders, registers, a CPU, caches, interrupts, buses — and now thousands of pixels in parallel. That's the whole machine.",
                  "De uma porta NAND a somadores, registradores, CPU, caches, interrupções, barramentos — e agora milhares de pixels em paralelo. Essa é a máquina inteira.",
                  "D’une porte NAND aux additionneurs, registres, CPU, caches, interruptions, bus — et maintenant des milliers de pixels en parallèle.",
                ),
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* =====================================================================
   CONTENT
   ===================================================================== */

export const content: TopicContent[] = [
  {
    id: "io",
    widgets: { "io-poll": IoPoll, "io-irq": IoIrq, "io-mmio": IoMmio, "io-prio": IoPrio },
    sections: [
      {
        id: "poll",
        title: {
          en: "Polling or interrupts?",
          pt: "Polling ou interrupções?",
          fr: "Scrutation ou interruptions ?",
        },
        simple: {
          en: "Waiting for a pizza, you could run to the door every minute to check (polling) or keep playing until the doorbell rings (an interrupt). Check too rarely and you miss the delivery; check too often and you never get to play. A doorbell fixes both.",
          pt: "Esperando uma pizza, você pode correr até a porta a cada minuto para conferir (polling) ou continuar jogando até a campainha tocar (uma interrupção). Confira raramente e perde a entrega; confira demais e nunca joga. A campainha resolve as duas coisas.",
        },
        deeper: {
          en: "Polling costs a fixed overhead per check whether or not data is ready, and to avoid overruns the poll period must be shorter than the minimum gap between events (or the time to fill the device's buffer); CPU overhead = cost per poll × poll rate. With interrupts the device asserts a request line, so the CPU pays only per event: handler entry, service and exit. Interrupts win when events are sparse and unpredictable; at very high event rates (a fast network card) the per-interrupt overhead dominates, so real drivers switch to polling under load.",
          pt: "Polling custa uma sobrecarga fixa por consulta, haja dado pronto ou não, e para evitar perdas o período de consulta precisa ser menor que o menor intervalo entre eventos (ou o tempo para encher o buffer do dispositivo); sobrecarga de CPU = custo por consulta × taxa de consulta. Com interrupções o dispositivo ativa uma linha de pedido, e a CPU só paga por evento: entrada no tratador, serviço e saída. Interrupções vencem quando eventos são raros e imprevisíveis; com taxas muito altas (uma placa de rede rápida) o custo por interrupção domina, e drivers reais passam a usar polling sob carga.",
        },
        widget: "io-poll",
      },
      {
        id: "handler",
        title: {
          en: "Inside an interrupt",
          pt: "Por dentro de uma interrupção",
          fr: "Au cœur d’une interruption",
        },
        simple: {
          en: "When the doorbell rings, the CPU puts a bookmark in a special register, jumps to the handler code, deals with the device, and uses the bookmark to jump back. The interrupted program never even notices it was paused.",
          pt: "Quando a campainha toca, a CPU coloca um marcador num registrador especial, pula para o código tratador, cuida do dispositivo e usa o marcador para voltar. O programa interrompido nem percebe que foi pausado.",
        },
        deeper: {
          en: "The Beta checks for interrupts between instructions: hardware saves PC+4 in XP (R30), loads the handler's address into PC and switches to supervisor mode. Because it may interrupt arbitrary code, the handler must save every register it uses, service the device (reading the data register usually clears the request), restore the registers, and finally execute SUBC(XP, 4, XP) and JMP(XP) so the postponed instruction runs. The result is transparency: the program's state is exactly as if the interrupt never happened.",
          pt: "O Beta verifica interrupções entre instruções: o hardware guarda PC+4 em XP (R30), carrega o endereço do tratador no PC e entra em modo supervisor. Como pode interromper qualquer código, o tratador precisa salvar todo registrador que usa, atender o dispositivo (ler o registrador de dados costuma limpar o pedido), restaurar os registradores e por fim executar SUBC(XP, 4, XP) e JMP(XP) para que a instrução adiada rode. O resultado é transparência: o estado do programa fica exatamente como se a interrupção nunca tivesse acontecido.",
        },
        widget: "io-irq",
      },
      {
        id: "mmio",
        title: {
          en: "Talking to devices through addresses",
          pt: "Falando com dispositivos por endereços",
          fr: "Parler aux périphériques par des adresses",
        },
        simple: {
          en: "Some memory addresses aren't memory at all — they're wires to a device. Store a number at the LED address and lights turn on; store a letter's code at the screen address and it appears. Letters are just numbers: 'A' is 65.",
          pt: "Alguns endereços de memória não são memória — são fios ligados a um dispositivo. Guarde um número no endereço dos LEDs e as luzes acendem; guarde o código de uma letra no endereço da tela e ela aparece. Letras são só números: 'A' é 65.",
        },
        deeper: {
          en: "With memory-mapped I/O, device registers occupy part of the physical address space, so ordinary LD/ST instructions read status and data registers and write control registers; the address decoder steers those accesses to the device instead of DRAM. Because device accesses have side effects (a read may pop a FIFO, a write may launch a transfer), these addresses must be uncached and accesses must not be reordered or merged. The OS maps device pages only into kernel space, so user programs reach hardware through system calls.",
          pt: "Com E/S mapeada em memória, registradores de dispositivos ocupam parte do espaço de endereços físico, então instruções LD/ST comuns leem registradores de estado e dados e escrevem registradores de controle; o decodificador de endereços desvia esses acessos para o dispositivo em vez da DRAM. Como acessos a dispositivos têm efeitos colaterais (uma leitura pode retirar um item de uma fila, uma escrita pode iniciar uma transferência), esses endereços não podem ir para a cache e os acessos não podem ser reordenados nem fundidos. O SO mapeia as páginas de dispositivos só no espaço do kernel, então programas de usuário chegam ao hardware por chamadas de sistema.",
        },
        widget: "io-mmio",
      },
      {
        id: "prio",
        title: {
          en: "Who goes first? Priorities and deadlines",
          pt: "Quem vai primeiro? Prioridades e prazos",
          fr: "Qui passe d’abord ? Priorités et échéances",
        },
        simple: {
          en: "The sound card needs help every few moments or the music crackles; the disk can wait a bit longer. Give the most impatient device the highest priority and everyone finishes in time.",
          pt: "A placa de som precisa de ajuda a cada instante, senão a música chia; o disco pode esperar um pouco mais. Dê a maior prioridade ao dispositivo mais impaciente e todos terminam a tempo.",
        },
        deeper: {
          en: "With prioritised, preemptive (nested) interrupts, a higher-priority request may interrupt a lower-priority handler. A device's worst-case latency is its own service time plus the service of every higher-priority device that can arrive meanwhile, plus any section run with interrupts disabled. For periodic devices with deadlines ≤ periods, deadline-monotonic assignment (shorter deadline → higher priority) is optimal among fixed-priority schemes; utilisation U = Σ Cᵢ/Tᵢ must also be below 1 — here 2/10 + 4/20 + 9/40 + 3/40 = 0.7.",
          pt: "Com interrupções priorizadas e preemptivas (aninhadas), um pedido de prioridade maior pode interromper o tratador de um de prioridade menor. A latência de pior caso de um dispositivo é seu próprio tempo de serviço mais o serviço de todo dispositivo mais prioritário que possa chegar nesse meio-tempo, mais qualquer trecho com interrupções desligadas. Para dispositivos periódicos com prazos ≤ períodos, a atribuição deadline-monotonic (prazo menor → prioridade maior) é ótima entre esquemas de prioridade fixa; a utilização U = Σ Cᵢ/Tᵢ também precisa ficar abaixo de 1 — aqui 2/10 + 4/20 + 9/40 + 3/40 = 0,7.",
        },
        widget: "io-prio",
      },
    ],
  },
  {
    id: "comm",
    widgets: { "comm-bus": CommBus, "comm-topo": CommTopo, "comm-hs": CommHs },
    sections: [
      {
        id: "bus",
        title: { en: "Sharing one bus", pt: "Dividindo um barramento", fr: "Partager un bus" },
        simple: {
          en: "A bus is like a single walkie-talkie channel: only one device can talk at a time, so someone must decide who's next — the arbiter. A bossy arbiter that always picks its favourite can leave someone waiting forever.",
          pt: "Um barramento é como um único canal de walkie-talkie: só um dispositivo fala por vez, então alguém precisa decidir quem é o próximo — o árbitro. Um árbitro mandão que sempre escolhe o favorito pode deixar alguém esperando para sempre.",
        },
        deeper: {
          en: "A shared bus is cheap (one set of wires) but serialises every transfer, so its bandwidth is split among all clients, and long multi-drop wires limit its clock rate. The arbiter decides each grant: fixed priority is simple but lets low-priority requesters starve; round-robin bounds everyone's wait; earliest-deadline-first meets all deadlines whenever any schedule can, for preemptible unit transfers on a single resource. Point-to-point links remove contention altogether, at the cost of more wires and ports.",
          pt: "Um barramento compartilhado é barato (um conjunto de fios) mas serializa toda transferência, então sua banda é dividida entre todos, e fios longos com muitas derivações limitam o clock. O árbitro decide cada concessão: prioridade fixa é simples, mas deixa quem tem prioridade baixa passar fome; round-robin limita a espera de todos; earliest-deadline-first cumpre todos os prazos sempre que algum escalonamento consegue, para transferências unitárias preemptíveis num único recurso. Ligações ponto a ponto eliminam a disputa, ao custo de mais fios e portas.",
        },
        widget: "comm-bus",
      },
      {
        id: "topology",
        title: { en: "Networks on a chip", pt: "Redes dentro do chip", fr: "Réseaux sur puce" },
        simple: {
          en: "With many cores, one bus isn't enough, so chips get a little road network. More roads mean shorter trips, but roads cost money. A clever layout with a few shortcuts keeps every trip short without building a road between every pair.",
          pt: "Com muitos núcleos, um barramento não basta, então os chips ganham uma pequena rede de estradas. Mais estradas encurtam as viagens, mas estradas custam caro. Um traçado esperto com alguns atalhos deixa toda viagem curta sem construir estrada entre cada par.",
        },
        deeper: {
          en: "Topologies are compared by diameter (worst-case hop count, bounding latency), average distance, bisection bandwidth (links cut by the worst split into equal halves, bounding all-to-all throughput) and cost (links and router ports). An N-node ring has diameter ⌊N/2⌋ and bisection 2; a k×k mesh has diameter 2(k−1) and bisection k; a tree has logarithmic diameter but a bisection of 1 at its root; a crossbar has diameter 1 but O(N²) links. Many-core CPUs and GPUs use meshes or tori, with a small router on every tile.",
          pt: "Topologias são comparadas por diâmetro (pior número de saltos, que limita a latência), distância média, largura de bissecção (ligações cortadas pela pior divisão em metades iguais, que limita a vazão de todos-para-todos) e custo (ligações e portas de roteador). Um anel de N nós tem diâmetro ⌊N/2⌋ e bissecção 2; uma malha k×k tem diâmetro 2(k−1) e bissecção k; uma árvore tem diâmetro logarítmico, mas bissecção 1 na raiz; um crossbar tem diâmetro 1, mas O(N²) ligações. CPUs com muitos núcleos e GPUs usam malhas ou toros, com um pequeno roteador em cada bloco.",
        },
        widget: "comm-topo",
      },
      {
        id: "handshake",
        title: {
          en: "Handshakes: talking without a shared clock",
          pt: "Apertos de mão: conversar sem relógio comum",
          fr: "Poignées de main : parler sans horloge commune",
        },
        simple: {
          en: "When two devices don't share a clock, they follow a polite routine: 'here's a byte' (REQ up), 'got it!' (ACK up), 'okay' (REQ down), 'ready for more' (ACK down). Rush any step and the message gets garbled.",
          pt: "Quando dois dispositivos não têm o mesmo relógio, seguem uma rotina educada: 'aqui vai um byte' (REQ sobe), 'peguei!' (ACK sobe), 'certo' (REQ desce), 'pode mandar mais' (ACK desce). Apresse qualquer passo e a mensagem embaralha.",
        },
        deeper: {
          en: "A four-phase (return-to-zero) handshake moves one word per REQ↑ ACK↑ REQ↓ ACK↓ cycle; under the bundled-data rule, data must be stable before REQ rises and held until ACK rises. It works for any wire and logic delays, but costs four wire traversals per transfer; two-phase signalling encodes events as transitions to halve that. At high rates, skew between parallel wires becomes the limit, so modern links (USB, PCIe, SATA) are serial: a few differential lanes at many Gb/s, with the clock recovered from the data and packets framed by a protocol.",
          pt: "Um aperto de mão de quatro fases (retorno a zero) move uma palavra por ciclo REQ↑ ACK↑ REQ↓ ACK↓; pela regra de dados agrupados, o dado precisa estar estável antes de REQ subir e mantido até ACK subir. Funciona com quaisquer atrasos de fios e lógica, mas custa quatro travessias de fio por transferência; a sinalização de duas fases codifica eventos como transições e corta isso pela metade. Em taxas altas, a diferença de atraso entre fios paralelos vira o limite, por isso links modernos (USB, PCIe, SATA) são seriais: poucas pistas diferenciais a muitos Gb/s, com o relógio recuperado dos dados e pacotes delimitados por um protocolo.",
        },
        widget: "comm-hs",
      },
    ],
  },
  {
    id: "parallel",
    widgets: {
      "par-amdahl": ParAmdahl,
      "par-simd": ParSimd,
      "par-div": ParDiv,
      "par-msi": ParMsi,
      "par-gpu": ParGpu,
    },
    sections: [
      {
        id: "amdahl",
        title: {
          en: "Amdahl's law: more cores, how much faster?",
          pt: "Lei de Amdahl: mais núcleos, quanto mais rápido?",
          fr: "Loi d’Amdahl : plus de cœurs, combien plus vite ?",
        },
        simple: {
          en: "Ten friends can paint a fence ten times faster — but if there's one gate key and only one person can use it at a time, everyone waits for that part. The bit of work that can't be shared sets the top speed, however many friends you invite.",
          pt: "Dez amigos pintam uma cerca dez vezes mais rápido — mas se só existe uma chave do portão e uma pessoa por vez pode usá-la, todos esperam essa parte. O pedaço do trabalho que não dá para dividir define a velocidade máxima, não importa quantos amigos você chame.",
        },
        deeper: {
          en: "If a fraction p of the work parallelises perfectly over n processors, speedup S = 1/((1−p) + p/n), which tends to 1/(1−p) as n → ∞: with p = 0.9, never more than 10×. Each extra core helps less than the last, so effort is often better spent shrinking the serial fraction. Gustafson's law gives the complementary view: when the problem grows with the machine (more pixels, bigger meshes), the parallel fraction grows too — exactly the regime GPUs live in.",
          pt: "Se uma fração p do trabalho se paraleliza perfeitamente em n processadores, o ganho é S = 1/((1−p) + p/n), que tende a 1/(1−p) quando n → ∞: com p = 0,9, nunca mais que 10×. Cada núcleo extra ajuda menos que o anterior, então muitas vezes vale mais reduzir a fração serial. A lei de Gustafson dá a visão complementar: quando o problema cresce junto com a máquina (mais pixels, malhas maiores), a fração paralela cresce também — exatamente o regime em que as GPUs vivem.",
        },
        widget: "par-amdahl",
      },
      {
        id: "simd",
        title: {
          en: "SIMD: one instruction, many pixels",
          pt: "SIMD: uma instrução, muitos pixels",
          fr: "SIMD : une instruction, beaucoup de pixels",
        },
        simple: {
          en: "A teacher who shouts one instruction to the whole class — 'everyone add your numbers!' — is far faster than one who talks to each student. A GPU works like that: one instruction, many lanes, each lane working on its own pixel.",
          pt: "Uma professora que fala uma instrução para a turma toda — 'todo mundo some seus números!' — é muito mais rápida que uma que fala com cada aluno. Uma GPU funciona assim: uma instrução, muitas pistas, cada pista cuidando do seu pixel.",
        },
        deeper: {
          en: "SIMD (single instruction, multiple data) amortises instruction fetch, decode and control over N lanes that execute in lockstep, each with its own registers. A k-instruction kernel over M elements takes ⌈M/N⌉·k cycles instead of M·k. Lanes share control flow, so SIMD shines on data-parallel kernels with uniform work per element — pixel shading is the textbook case. Algebra matters as much as width: since ⌊s/3⌋ > 127 ⇔ s > 383, comparing the sum directly removes one instruction per pixel.",
          pt: "SIMD (uma instrução, múltiplos dados) divide o custo de buscar, decodificar e controlar instruções entre N pistas que executam em sincronia, cada uma com seus registradores. Um kernel de k instruções sobre M elementos leva ⌈M/N⌉·k ciclos em vez de M·k. As pistas compartilham o fluxo de controle, então SIMD brilha em kernels de dados paralelos com trabalho uniforme por elemento — colorir pixels é o exemplo clássico. A álgebra importa tanto quanto a largura: como ⌊s/3⌋ > 127 ⇔ s > 383, comparar a soma direto elimina uma instrução por pixel.",
        },
        widget: "par-simd",
      },
      {
        id: "divergence",
        title: {
          en: "When lanes disagree: divergence",
          pt: "Quando as pistas discordam: divergência",
          fr: "Quand les voies divergent",
        },
        simple: {
          en: "If half the class must do one thing and half another, the teacher has to give both instructions, one after the other, and each half sits idle while the other works. Sometimes it's faster to let everyone work out both answers and just keep the right one.",
          pt: "Se metade da turma precisa fazer uma coisa e metade outra, a professora tem que dar as duas instruções, uma depois da outra, e cada metade fica parada enquanto a outra trabalha. Às vezes é mais rápido todo mundo calcular as duas respostas e ficar só com a certa.",
        },
        deeper: {
          en: "In SIMT hardware a warp shares one program counter; on a data-dependent branch, lanes that disagree are masked off while each path executes in turn, then the warp reconverges — so a divergent if/else costs roughly both paths plus branch and reconvergence overhead. If-conversion (predication, or select/mux) computes both sides on every lane and picks per lane, removing control overhead; it wins for short paths but loses when the branch is uniform across the warp, because a real branch can then skip the unused path entirely. Note that 100% lane utilisation does not mean the fastest program.",
          pt: "Em hardware SIMT um warp compartilha um único contador de programa; num desvio que depende dos dados, as pistas que discordam são mascaradas enquanto cada caminho executa por vez, e depois o warp reconverge — então um if/else divergente custa mais ou menos os dois caminhos mais o custo do desvio e da reconvergência. A if-conversion (predicação, ou select/mux) calcula os dois lados em toda pista e escolhe por pista, eliminando o custo de controle; ela vence com caminhos curtos, mas perde quando o desvio é uniforme no warp, pois aí um desvio de verdade pula o caminho não usado. Repare: 100% de pistas ocupadas não significa o programa mais rápido.",
        },
        widget: "par-div",
      },
      {
        id: "coherence",
        title: {
          en: "Caches that agree: MSI",
          pt: "Caches que concordam: MSI",
          fr: "Des caches d’accord : MSI",
        },
        simple: {
          en: "Two cores each keep a copy of the same number in their own cache, like two friends with copies of one shopping list. If one friend changes their list, the other copy is now wrong! The rule: before writing, shout 'throw away your copy!'.",
          pt: "Dois núcleos guardam uma cópia do mesmo número na própria cache, como dois amigos com cópias da mesma lista de compras. Se um amigo muda a lista dele, a cópia do outro fica errada! A regra: antes de escrever, grite 'jogue fora sua cópia!'.",
        },
        deeper: {
          en: "Snooping MSI keeps each cache line Modified (the only valid copy, dirty), Shared (clean, possibly in several caches) or Invalid. A read miss issues BusRd; a cache holding the line in M supplies it, writes it back and drops to S. A write needs ownership: BusRdX (or an upgrade) invalidates every other copy and leaves the writer in M. This enforces single-writer/multiple-readers, so every read returns the latest write. MESI adds Exclusive to skip the bus when writing a line no one else holds; large systems replace snooping with directories.",
          pt: "O MSI por espionagem (snooping) mantém cada linha de cache Modificada (única cópia válida, suja), Compartilhada (limpa, talvez em várias caches) ou Inválida. Uma falha de leitura emite BusRd; uma cache com a linha em M fornece o dado, escreve de volta na memória e cai para S. Uma escrita precisa de posse: BusRdX (ou um upgrade) invalida todas as outras cópias e deixa quem escreve em M. Isso garante um escritor ou vários leitores, então toda leitura devolve a escrita mais recente. O MESI acrescenta o estado Exclusivo para evitar o barramento ao escrever numa linha que ninguém mais tem; sistemas grandes trocam a espionagem por diretórios.",
        },
        widget: "par-msi",
      },
      {
        id: "gpu",
        title: { en: "Your GPU", pt: "Sua GPU", fr: "Ton GPU" },
        simple: {
          en: "You did it: many lanes, one shader, a whole screen. Every pixel runs the same tiny program at the same time — that's how the graphics chip in a phone or game console draws a new picture 60 times every second.",
          pt: "Você conseguiu: muitas pistas, um shader, uma tela inteira. Cada pixel roda o mesmo programinha ao mesmo tempo — é assim que o chip gráfico de um celular ou videogame desenha uma imagem nova 60 vezes por segundo.",
        },
        deeper: {
          en: "A GPU is a throughput machine: many cores, each issuing SIMD instructions to wide warps (32 lanes) or wavefronts (64), with thousands of threads in flight so memory latency is hidden by switching warps rather than by big caches. A fragment shader is a pure function from pixel coordinates (plus uniforms like time) to a colour, which makes every frame embarrassingly parallel. Frame time ≈ ⌈pixels / lanes⌉ × instructions per pixel ÷ clock rate, and at 60 fps it must stay under 16.7 ms. Every idea in this course — gates, adders, registers, pipelines, caches, interrupts, buses — lives inside that chip.",
          pt: "Uma GPU é uma máquina de vazão: muitos núcleos, cada um enviando instruções SIMD para warps largos (32 pistas) ou wavefronts (64), com milhares de threads em andamento para esconder a latência da memória trocando de warp em vez de usar caches enormes. Um fragment shader é uma função pura das coordenadas do pixel (mais uniformes como o tempo) para uma cor, o que torna cada quadro trivialmente paralelo. Tempo de quadro ≈ ⌈pixels / pistas⌉ × instruções por pixel ÷ frequência, e a 60 fps ele precisa ficar abaixo de 16,7 ms. Cada ideia deste curso — portas, somadores, registradores, pipelines, caches, interrupções, barramentos — vive dentro desse chip.",
        },
        widget: "par-gpu",
      },
    ],
  },
];
