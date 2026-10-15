import { layoutLength } from "../../layoutStyle";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { TopicContent } from "../content";
import { Goal, Slider, T, useSolveWhen, useTx, type WidgetProps } from "../kit";
import type { Text } from "../../i18n";
import { sfx } from "../../ui/sound";
import "./memory.css";

/* =====================================================================
 * Pure models (unit-tested in memory.test.ts)
 * ===================================================================== */

export type Policy = "lru" | "fifo" | "random";
export type WritePolicy = "wt" | "wb";

export interface CacheConfig {
  /** Total number of lines (blocks) in the cache. */
  lines: number;
  /** Block size in address units (bytes, unless `word` says otherwise). */
  block: number;
  /** Associativity: 1 = direct-mapped, lines = fully associative. */
  ways: number;
  policy?: Policy;
  write?: WritePolicy;
  seed?: number;
  /** Size of one word in address units (default 4 bytes). */
  word?: number;
}
export interface Access {
  addr: number;
  write?: boolean;
}
export interface CacheLine {
  valid: boolean;
  tag: number;
  /** Address of the first unit in the block. */
  base: number;
  dirty: boolean;
  used: number;
  loaded: number;
}
export interface CacheStep {
  addr: number;
  write: boolean;
  set: number;
  tag: number;
  offset: number;
  way: number;
  hit: boolean;
  /** Base address of the evicted block, if a valid block was replaced. */
  evicted: number | null;
  /** Words written to memory during this access. */
  memWords: number;
  sets: CacheLine[][];
}
export interface CacheRun {
  steps: CacheStep[];
  hits: number;
  misses: number;
  hitRate: number;
  /** Words written to main memory, including the final flush of dirty blocks. */
  memWrites: number;
  flushWords: number;
}

export const log2i = (n: number) => Math.round(Math.log2(n));

export function splitAddr(addr: number, c: Pick<CacheConfig, "lines" | "block" | "ways">) {
  const offsetBits = log2i(c.block);
  const nsets = Math.max(1, Math.floor(c.lines / c.ways));
  const indexBits = log2i(nsets);
  return {
    offset: addr & (c.block - 1),
    set: (addr >> offsetBits) & (nsets - 1),
    tag: addr >> (offsetBits + indexBits),
    offsetBits,
    indexBits,
  };
}

/** Small deterministic PRNG so "random" replacement is reproducible in tests. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const emptySets = (nsets: number, ways: number): CacheLine[][] =>
  Array.from({ length: nsets }, () =>
    Array.from({ length: ways }, () => ({
      valid: false,
      tag: 0,
      base: 0,
      dirty: false,
      used: -1,
      loaded: -1,
    })),
  );

/** Set-associative cache with LRU/FIFO/random replacement and write-through/write-back (write-allocate). */
export function simulateCache(c: CacheConfig, trace: (Access | number)[]): CacheRun {
  const nsets = Math.max(1, Math.floor(c.lines / c.ways));
  const blockWords = Math.max(1, c.block / (c.word ?? 4));
  const policy = c.policy ?? "lru";
  const rand = rng(c.seed ?? 7);
  const sets = emptySets(nsets, c.ways);
  const steps: CacheStep[] = [];
  let hits = 0;
  let memWrites = 0;
  trace.forEach((a, time) => {
    const acc = typeof a === "number" ? { addr: a } : a;
    const write = !!acc.write;
    const { set, tag, offset } = splitAddr(acc.addr, c);
    const row = sets[set];
    let way = row.findIndex((l) => l.valid && l.tag === tag);
    const hit = way >= 0;
    let evicted: number | null = null;
    let memWords = 0;
    if (hit) hits++;
    else {
      way = row.findIndex((l) => !l.valid);
      if (way < 0) {
        if (policy === "random") way = Math.floor(rand() * c.ways);
        else {
          const key = (l: CacheLine) => (policy === "lru" ? l.used : l.loaded);
          way = 0;
          row.forEach((l, i) => {
            if (key(l) < key(row[way])) way = i;
          });
        }
        evicted = row[way].base;
        if (row[way].dirty) memWords += blockWords;
      }
      row[way] = {
        valid: true,
        tag,
        base: acc.addr - offset,
        dirty: false,
        used: time,
        loaded: time,
      };
    }
    const line = row[way];
    line.used = time;
    if (write) {
      if (c.write === "wb") line.dirty = true;
      else memWords += 1;
    }
    memWrites += memWords;
    steps.push({
      addr: acc.addr,
      write,
      set,
      tag,
      offset,
      way,
      hit,
      evicted,
      memWords,
      sets: sets.map((r) => r.map((l) => ({ ...l }))),
    });
  });
  let flushWords = 0;
  for (const r of sets) for (const l of r) if (l.valid && l.dirty) flushWords += blockWords;
  return {
    steps,
    hits,
    misses: trace.length - hits,
    hitRate: hits / (trace.length || 1),
    memWrites: memWrites + flushWords,
    flushWords,
  };
}

/** Average memory access time. */
export const amat = (hitTime: number, missRate: number, missPenalty: number) =>
  hitTime + missRate * missPenalty;

/* ---------- Memory pyramid ---------- */

export function pyramidTime(uses: number[], place: number[], lat: number[]) {
  return uses.reduce((s, u, i) => s + u * lat[place[i]], 0);
}
export function pyramidFits(place: number[], cap: number[]) {
  return cap.every((c, l) => place.filter((p) => p === l).length <= c);
}
/** Greedy: most-used items go to the fastest level with room. Optimal for this cost model. */
export function pyramidBest(uses: number[], cap: number[]) {
  const order = uses.map((_, i) => i).sort((a, b) => uses[b] - uses[a]);
  const place = uses.map(() => cap.length - 1);
  const room = [...cap];
  for (const i of order) {
    const l = room.findIndex((r) => r > 0);
    place[i] = l;
    room[l]--;
  }
  return place;
}

/* ---------- Paging ---------- */

export type PagePolicy = "lru" | "fifo" | "opt";
export interface PagingState {
  frames: (number | null)[];
  lastUse: number[];
  loadedAt: number[];
  faults: number;
}
export const emptyPaging = (n: number): PagingState => ({
  frames: Array(n).fill(null),
  lastUse: Array(n).fill(-1),
  loadedAt: Array(n).fill(-1),
  faults: 0,
});
export const needsVictim = (s: PagingState, page: number) =>
  !s.frames.includes(page) && !s.frames.includes(null);

/** Index of the next reference to `page` at or after `from` (Infinity if never). */
export function nextUse(refs: number[], from: number, page: number) {
  const i = refs.indexOf(page, from);
  return i < 0 ? Infinity : i;
}

/** Reference `page` at time t. When a victim is needed it must be supplied. */
export function pageAccess(s: PagingState, page: number, t: number, victim?: number) {
  const frames = [...s.frames];
  const lastUse = [...s.lastUse];
  const loadedAt = [...s.loadedAt];
  let faults = s.faults;
  let slot = frames.indexOf(page);
  const hit = slot >= 0;
  let evicted: number | null = null;
  if (!hit) {
    faults++;
    slot = frames.indexOf(null);
    if (slot < 0) {
      if (victim === undefined) throw new Error("victim needed");
      slot = victim;
      evicted = frames[slot];
    }
    frames[slot] = page;
    loadedAt[slot] = t;
  }
  lastUse[slot] = t;
  return { state: { frames, lastUse, loadedAt, faults }, hit, slot, evicted };
}

export function chooseVictim(policy: PagePolicy, s: PagingState, refs: number[], t: number) {
  let v = 0;
  if (policy === "opt") {
    let far = -1;
    s.frames.forEach((p, i) => {
      const d = nextUse(refs, t + 1, p as number);
      if (d > far) {
        far = d;
        v = i;
      }
    });
  } else {
    const key = policy === "lru" ? s.lastUse : s.loadedAt;
    key.forEach((k, i) => {
      if (k < key[v]) v = i;
    });
  }
  return v;
}

export function simulatePaging(refs: number[], nFrames: number, policy: PagePolicy) {
  let s = emptyPaging(nFrames);
  const steps: {
    page: number;
    hit: boolean;
    slot: number;
    evicted: number | null;
    frames: (number | null)[];
  }[] = [];
  refs.forEach((p, t) => {
    const victim = needsVictim(s, p) ? chooseVictim(policy, s, refs, t) : undefined;
    const r = pageAccess(s, p, t, victim);
    s = r.state;
    steps.push({ page: p, hit: r.hit, slot: r.slot, evicted: r.evicted, frames: s.frames });
  });
  return { faults: s.faults, steps };
}

/* ---------- Address translation ---------- */

export interface PTE {
  r: boolean;
  ppn: number;
}
export function translate(pt: PTE[], va: number, offBits: number) {
  const vpn = va >> offBits;
  const off = va & ((1 << offBits) - 1);
  const e = pt[vpn];
  if (!e || !e.r) return { vpn, off, fault: true as const, pa: null };
  return { vpn, off, fault: false as const, pa: (e.ppn << offBits) | off };
}

/** TLB = small fully-associative LRU cache of translations, keyed by VPN. */
export const simulateTLB = (vpns: number[], entries: number) =>
  simulateCache({ lines: entries, ways: entries, block: 1, word: 1 }, vpns);

/* ---------- Protection ---------- */

export type Op = "r" | "w";
export type Mode = "user" | "kernel";
export interface Perm {
  v: boolean;
  w: boolean;
  u: boolean;
}
export type Verdict = "ok" | "invalid" | "kernel" | "readonly";
export function checkAccess(p: Perm | undefined, op: Op, mode: Mode): Verdict {
  if (!p || !p.v) return "invalid";
  if (mode === "user" && !p.u) return "kernel";
  if (op === "w" && !p.w) return "readonly";
  return "ok";
}

/* =====================================================================
 * Challenge data (exported so tests can prove each target is reachable)
 * ===================================================================== */

export const PYR_LAT = [1, 4, 100, 100000];
export const PYR_CAP = [2, 2, 3, 99];
export const PYR_USES = [50, 40, 25, 12, 8, 4, 1, 0];
export const PYR_BUDGET = 1600;

export const LOC_TRACES: number[][] = [
  [8, 9, 10, 12, 8, 40, 13, 41, 20, 9, 44, 14],
  [0, 16, 1, 17, 2, 32, 18, 3, 52, 60, 0, 33],
  [20, 21, 56, 22, 4, 57, 23, 28, 40, 21, 58, 29],
];
export const LOC_CFG: CacheConfig = { lines: 4, ways: 4, block: 4, word: 1 };
export const LOC_NEED = 10;

export const CACHE_BITS = 10;
export const CACHE_TRACE: number[] = (() => {
  const t: number[] = [];
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 16; i++) {
      t.push(0x100 + 4 * i);
      t.push(0x2c0 + 4 * (i & 3));
    }
  return t;
})();
export const CACHE_ROUNDS = [
  { budget: 64, metric: "hit" as const, target: 0.7 },
  { budget: 128, metric: "amat" as const, target: 3 },
];
export const missPenalty = (block: number) => 20 + block / 2;
export function cacheScore(lines: number, block: number) {
  const run = simulateCache({ lines, block, ways: 1 }, CACHE_TRACE);
  return { run, amat: amat(1, 1 - run.hitRate, missPenalty(block)), cap: lines * block };
}
export function cacheRoundOk(round: number, lines: number, block: number) {
  const R = CACHE_ROUNDS[round];
  const s = cacheScore(lines, block);
  if (s.cap > R.budget) return false;
  return R.metric === "hit" ? s.run.hitRate >= R.target : s.amat <= R.target;
}

interface Region {
  base: number;
  size: number;
  name: string;
  /** Colour class 1..5 */
  c: number;
  /** For scalars, the label is just the name. */
  scalar?: boolean;
  /** Label blocks/accesses by (addr-base)/stride instead of word index. */
  stride?: number;
}
function regionOf(addr: number, regions: Region[]) {
  return regions.find((r) => addr >= r.base && addr < r.base + r.size);
}
export function addrLabel(addr: number, regions: Region[], word = 4) {
  const r = regionOf(addr, regions);
  if (!r) return hex(addr);
  if (r.scalar) return r.name;
  if (r.stride) return `${r.name}${Math.floor((addr - r.base) / r.stride)}`;
  return `${r.name}[${Math.floor((addr - r.base) / word)}]`;
}
function blockLabel(base: number, block: number, regions: Region[], word = 4) {
  for (const r of regions) {
    const lo = Math.max(base, r.base);
    const hi = Math.min(base + block, r.base + r.size);
    if (lo >= hi) continue;
    if (r.scalar || r.stride) return { text: addrLabel(lo, regions, word), c: r.c };
    const i0 = (lo - r.base) / word;
    const i1 = (hi - r.base) / word - 1;
    return { text: i0 === i1 ? `${r.name}[${i0}]` : `${r.name}[${i0}–${i1}]`, c: r.c };
  }
  return { text: hex(base), c: 0 };
}

const CACHE_REGIONS: Region[] = [
  { base: 0x100, size: 64, name: "A", c: 1 },
  { base: 0x2c0, size: 16, name: "T", c: 2 },
];

export const ASSOC_LINES = 8;
export const ASSOC_BLOCK = 16;
export const ASSOC_PENALTY = 20;
export interface AssocRound {
  trace: number[];
  target: number;
  start: { ways: number; policy: Policy };
  regions: Region[];
  code: string;
}
export const ASSOC_ROUNDS: AssocRound[] = [
  {
    trace: (() => {
      const t: number[] = [];
      for (let i = 0; i < 16; i++) t.push(0x000 + 4 * i, 0x080 + 4 * i);
      return t;
    })(),
    target: 0.7,
    start: { ways: 1, policy: "lru" },
    regions: [
      { base: 0x000, size: 64, name: "A", c: 1 },
      { base: 0x080, size: 64, name: "B", c: 2 },
    ],
    code: "for i in 0..15:  s = A[i] + B[i]",
  },
  {
    trace: (() => {
      const t: number[] = [];
      for (let k = 1; k <= 12; k++) t.push(0x000, 0x040, 0x080 * k);
      return t;
    })(),
    target: 0.55,
    start: { ways: 2, policy: "lru" },
    regions: [
      { base: 0x000, size: 16, name: "x", c: 3, scalar: true },
      { base: 0x040, size: 16, name: "y", c: 4, scalar: true },
      { base: 0x080, size: 0x80 * 12, name: "S", c: 5, stride: 0x80 },
    ],
    code: "for k in 1..12:  use x, y;  read S[k]",
  },
  {
    trace: (() => {
      const t: number[] = [];
      for (let r = 0; r < 6; r++) for (let k = 0; k < 5; k++) t.push(0x080 * k);
      return t;
    })(),
    target: 0.4,
    start: { ways: 4, policy: "lru" },
    regions: [{ base: 0x000, size: 0x80 * 5, name: "P", c: 1, stride: 0x80 }],
    code: "repeat 6×:  for k in 0..4:  read P[k]",
  },
];
export function assocRun(round: number, ways: number, policy: Policy, seed: number) {
  return simulateCache(
    { lines: ASSOC_LINES, block: ASSOC_BLOCK, ways, policy, seed },
    ASSOC_ROUNDS[round].trace,
  );
}

export const WRITE_LINES = 4;
export interface WriteRound {
  trace: Access[];
  target: number;
  start: { write: WritePolicy; block: number };
  regions: Region[];
  code: string;
}
export const WRITE_ROUNDS: WriteRound[] = [
  {
    trace: (() => {
      const t: Access[] = [];
      for (let i = 0; i < 12; i++)
        t.push({ addr: 0x100 + 4 * i }, { addr: 0x07c }, { addr: 0x07c, write: true });
      return t;
    })(),
    target: 6,
    start: { write: "wt", block: 8 },
    regions: [
      { base: 0x100, size: 48, name: "A", c: 1 },
      { base: 0x07c, size: 4, name: "sum", c: 3, scalar: true },
    ],
    code: "for i in 0..11:  sum = sum + A[i]",
  },
  {
    trace: (() => {
      const t: Access[] = [];
      for (let i = 0; i < 8; i++) t.push({ addr: 0x200 + 16 * i, write: true });
      return t;
    })(),
    target: 8,
    start: { write: "wb", block: 16 },
    regions: [{ base: 0x200, size: 128, name: "B", c: 2 }],
    code: "for i in 0..7:  B[4·i] = 0",
  },
  {
    trace: (() => {
      const t: Access[] = [];
      for (let f = 0; f < 3; f++)
        for (let i = 0; i < 8; i++) t.push({ addr: 0x200 + 4 * i, write: true });
      return t;
    })(),
    target: 8,
    start: { write: "wt", block: 4 },
    regions: [{ base: 0x200, size: 32, name: "G", c: 4 }],
    code: "repeat 3 frames:  for i in 0..7:  G[i] = color",
  },
];
export const writeRun = (round: number, write: WritePolicy, block: number) =>
  simulateCache({ lines: WRITE_LINES, block, ways: 1, write }, WRITE_ROUNDS[round].trace);

/* ---- VM: MMU ---- */
export const MMU_OFF_BITS = 8;
export const MMU_PT: PTE[] = [
  { r: true, ppn: 2 },
  { r: true, ppn: 5 },
  { r: false, ppn: 0 },
  { r: true, ppn: 7 },
  { r: true, ppn: 0 },
  { r: false, ppn: 0 },
  { r: true, ppn: 3 },
  { r: false, ppn: 0 },
  { r: true, ppn: 1 },
  ...Array.from({ length: 7 }, () => ({ r: false, ppn: 0 })),
];
export const MMU_FREE = [4, 6];
export const MMU_VAS = [0x3a7, 0x10c, 0x5f0, 0x6e2, 0x247, 0x8d1];
/** Three candidate physical addresses for a VA (the right one included when resident). */
export function mmuChoices(pt: PTE[], va: number): number[] {
  const { vpn, off, pa } = translate(pt, va, MMU_OFF_BITS);
  const set = new Set<number>();
  if (pa !== null) set.add(pa);
  set.add(va);
  const others = pt.map((e, j) => ({ e, j })).filter(({ e, j }) => e.r && j !== vpn);
  for (let k = 0; set.size < 3 && k < others.length; k++)
    set.add((others[(vpn + k) % others.length].e.ppn << MMU_OFF_BITS) | off);
  return [...set].sort((a, b) => (((a * 2654435761) >>> 0) % 97) - (((b * 2654435761) >>> 0) % 97));
}

/* ---- VM: page replacement ---- */
export const PAGE_REFS = [1, 2, 3, 1, 4, 1, 2, 5, 1, 2, 3, 4, 1, 5, 2];
export const PAGE_FRAMES = 3;

/* ---- VM: TLB ---- */
export const TLB_R1 = (() => {
  const t: number[] = [];
  for (let r = 0; r < 6; r++) for (const v of [0, 8, 3, 9, 0, 4, 8, 5, 0]) t.push(v);
  return t;
})();
export const TLB_R1_TARGET = 0.85;
export const TLB_R1_MAX = 8;
export const TLB_WALK = 30;
export const TLB_R2_ADDRS = (() => {
  const t: number[] = [];
  for (let rep = 0; rep < 2; rep++)
    for (let i = 0; i < 64; i++) {
      t.push(0x0040 + (i % 4) * 4);
      t.push(0x4000 + i * 64);
    }
  return t;
})();
export const TLB_R2_ENTRIES = 4;
export const TLB_R2_TARGET = 0.95;
export const TLB_PAGE_BITS = [8, 9, 10, 11, 12];
export const tlbR1 = (entries: number) => simulateTLB(TLB_R1, entries);
export const tlbR2 = (pageBits: number) =>
  simulateTLB(
    TLB_R2_ADDRS.map((a) => a >> pageBits),
    TLB_R2_ENTRIES,
  );
export const TLB_R1_MIN = (() => {
  for (let e = 1; e <= TLB_R1_MAX; e++) if (tlbR1(e).hitRate >= TLB_R1_TARGET) return e;
  return TLB_R1_MAX;
})();
export const TLB_R2_MIN = TLB_PAGE_BITS.find((b) => tlbR2(b).hitRate >= TLB_R2_TARGET) ?? 12;

/* ---- VM: protection ---- */
export type Proc = "A" | "B";
export const PROT_PPN: Record<Proc, number[]> = { A: [2, 3, 1], B: [5, 6, 1] };
export interface ProtAccess {
  proc: Proc;
  mode: Mode;
  op: Op;
  va: number;
  evil: boolean;
  what: Text;
}
export const PROT_ACCESSES: ProtAccess[] = [
  {
    proc: "A",
    mode: "user",
    op: "r",
    va: 0x010,
    evil: false,
    what: T("runs its own code", "executa seu próprio código", "exécute son propre code"),
  },
  {
    proc: "A",
    mode: "user",
    op: "w",
    va: 0x120,
    evil: false,
    what: T("saves its score", "salva sua pontuação", "sauve son score"),
  },
  {
    proc: "B",
    mode: "user",
    op: "w",
    va: 0x120,
    evil: false,
    what: T(
      "saves its score (same address!)",
      "salva sua pontuação (mesmo endereço!)",
      "sauve son score (même adresse !)",
    ),
  },
  {
    proc: "A",
    mode: "user",
    op: "w",
    va: 0x044,
    evil: true,
    what: T(
      "a virus overwrites A's code",
      "um vírus sobrescreve o código de A",
      "un virus écrase le code de A",
    ),
  },
  {
    proc: "B",
    mode: "user",
    op: "r",
    va: 0x200,
    evil: true,
    what: T(
      "snoops on the OS passwords",
      "bisbilhota as senhas do SO",
      "espionne les mots de passe de l’OS",
    ),
  },
  {
    proc: "B",
    mode: "kernel",
    op: "r",
    va: 0x200,
    evil: false,
    what: T(
      "system call: OS checks a password",
      "chamada de sistema: o SO confere uma senha",
      "appel système : l’OS vérifie un mot de passe",
    ),
  },
  {
    proc: "B",
    mode: "kernel",
    op: "w",
    va: 0x208,
    evil: false,
    what: T(
      "system call: OS updates its records",
      "chamada de sistema: o SO atualiza seus registros",
      "appel système : l’OS met à jour ses données",
    ),
  },
  {
    proc: "B",
    mode: "user",
    op: "w",
    va: 0x0f0,
    evil: true,
    what: T(
      "a bug scribbles over B's code",
      "um bug rabisca o código de B",
      "un bug griffonne sur le code de B",
    ),
  },
  {
    proc: "A",
    mode: "user",
    op: "r",
    va: 0x2a0,
    evil: true,
    what: T(
      "uses a stale mapping to peek at the OS",
      "usa um mapeamento velho para espiar o SO",
      "utilise une vieille correspondance pour espionner l’OS",
    ),
  },
];
export type PermTables = Record<Proc, Perm[]>;
export const allOpen = (): PermTables => ({
  A: PROT_PPN.A.map(() => ({ v: true, w: true, u: true })),
  B: PROT_PPN.B.map(() => ({ v: true, w: true, u: true })),
});
export function protOutcome(perms: PermTables, a: ProtAccess) {
  const vpn = a.va >> 8;
  const verdict = checkAccess(perms[a.proc][vpn], a.op, a.mode);
  const pa = (PROT_PPN[a.proc][vpn] << 8) | (a.va & 0xff);
  return { verdict, pa, correct: (verdict === "ok") !== a.evil };
}
export const protAllGood = (perms: PermTables) =>
  PROT_ACCESSES.every((a) => protOutcome(perms, a).correct);

/* =====================================================================
 * Shared UI pieces
 * ===================================================================== */

export const hex = (n: number, d = 3) => "0x" + n.toString(16).toUpperCase().padStart(d, "0");
const pct = (x: number) => `${Math.round(x * 100)}%`;

interface Player {
  pos: number;
  playing: boolean;
  done: boolean;
  step: () => void;
  toggle: () => void;
  finish: () => void;
  reset: () => void;
}
function usePlayer(len: number, ms: number): Player {
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (pos >= len) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setPos((p) => Math.min(len, p + 1)), ms);
    return () => window.clearTimeout(id);
  }, [playing, pos, len, ms]);
  const reset = useCallback(() => {
    setPos(0);
    setPlaying(false);
  }, []);
  const step = useCallback(() => {
    setPlaying(false);
    setPos((p) => Math.min(len, p + 1));
  }, [len]);
  const finish = useCallback(() => {
    setPlaying(false);
    setPos(len);
  }, [len]);
  const toggle = useCallback(() => {
    if (pos >= len) {
      setPos(0);
      setPlaying(true);
    } else setPlaying((p) => !p);
  }, [pos, len]);
  return {
    pos: Math.min(pos, len),
    playing,
    done: len > 0 && pos >= len,
    step,
    toggle,
    finish,
    reset,
  };
}

function PlayerBar({ pl }: { pl: Player }) {
  const t = useTx();
  return (
    <div className="mem-player">
      <button className="btn primary" onClick={() => (sfx("click"), pl.toggle())}>
        {pl.playing
          ? `❚❚ ${t(T("Pause", "Pausar", "Pause"))}`
          : pl.done
            ? `↻ ${t(T("Run again", "Rodar de novo", "Relancer"))}`
            : `▶ ${t(T("Run", "Rodar", "Lancer"))}`}
      </button>
      <button className="btn" onClick={() => (sfx("tick"), pl.step())} disabled={pl.done}>
        {t(T("Step", "Passo", "Pas"))} ▸
      </button>
      <button className="btn" onClick={() => (sfx("click"), pl.finish())} disabled={pl.done}>
        ⏭ {t(T("Skip to end", "Pular pro fim", "Aller à la fin"))}
      </button>
      <button className="btn ghost" onClick={pl.reset} disabled={pl.pos === 0} aria-label="reset">
        ↺
      </button>
    </div>
  );
}

function Seg<V extends string | number>({
  value,
  options,
  onChange,
  label,
  disabled,
}: {
  value: V;
  options: { v: V; label: ReactNode }[];
  onChange: (v: V) => void;
  label?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <div className={`mem-seg-wrap${disabled ? " off" : ""}`}>
      {label && <span className="mem-seg-label">{label}</span>}
      <div className="mem-seg" role="radiogroup">
        {options.map((o) => (
          <button
            key={String(o.v)}
            role="radio"
            aria-checked={o.v === value}
            disabled={disabled}
            className={`mem-seg-btn${o.v === value ? " on" : ""}`}
            onClick={() => {
              if (o.v === value) return;
              sfx("click");
              onChange(o.v);
            }}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

interface StripItem {
  label: string;
  hit: boolean;
  write?: boolean;
  wrong?: boolean;
}
function TraceStrip({
  items,
  pos,
  compact,
  animKey,
}: {
  items: StripItem[];
  pos: number;
  compact?: boolean;
  animKey?: string;
}) {
  return (
    <div className={`mem-strip${compact ? " compact" : ""}`} key={animKey}>
      {items.map((it, i) => {
        const state = i < pos ? (it.hit ? "hit" : "miss") : "";
        return (
          <span
            key={i}
            className={`${`mem-cell ${state}${i === pos - 1 ? " cur" : ""}${it.write ? " wr" : ""}${it.wrong ? " wrong" : ""}`}${true && animKey && `${Math.min(i * 12, 900)}ms` != null ? " forge-layout-animation-delay" : ""}`}
            style={
              animKey
                ? ({
                    "--forge-layout-animation-delay": `${Math.min(i * 12, 900)}ms`,
                  } as CSSProperties)
                : undefined
            }
            title={it.label}
          >
            {!compact && it.label}
          </span>
        );
      })}
    </div>
  );
}

function HitMeter({ rate, target, label }: { rate: number; target?: number; label: ReactNode }) {
  const good = target !== undefined && rate >= target;
  return (
    <div className="mem-meter">
      <div
        className={`${`mem-meter-fill${good ? " good" : ""}`}${true && `${Math.max(0, Math.min(1, rate)) * 100}%` != null ? " forge-layout-width" : ""}`}
        style={
          {
            "--forge-layout-width": layoutLength(`${Math.max(0, Math.min(1, rate)) * 100}%`),
          } as CSSProperties
        }
      />
      {target !== undefined && (
        <div
          className={`mem-meter-target${true && `${target * 100}%` != null ? " forge-layout-left" : ""}`}
          style={{ "--forge-layout-left": layoutLength(`${target * 100}%`) } as CSSProperties}
        />
      )}
      <span>{label}</span>
    </div>
  );
}

function CacheGrid({
  sets,
  cur,
  k,
  cell,
  showDirty,
  setLabel,
}: {
  sets: CacheLine[][];
  cur?: { set: number; way: number; hit: boolean } | null;
  k: number;
  cell: (l: CacheLine) => ReactNode;
  showDirty?: boolean;
  setLabel?: (s: number) => ReactNode;
}) {
  const ways = sets[0]?.length ?? 1;
  return (
    <div className="mem-cache" style={{ "--ways": ways } as CSSProperties}>
      {sets.map((row, s) => (
        <div key={s} className={`mem-set${cur && cur.set === s ? " cur" : ""}`}>
          <span className="mem-set-idx">{setLabel ? setLabel(s) : s}</span>
          <div className="mem-ways">
            {row.map((l, w) => {
              const isCur = !!cur && cur.set === s && cur.way === w;
              return (
                <div
                  key={isCur ? `c${k}` : `w${w}`}
                  className={`mem-line${l.valid ? "" : " empty"}${isCur ? (cur!.hit ? " hit" : " miss") : ""}`}
                >
                  {l.valid ? cell(l) : <span className="mem-dim">—</span>}
                  {showDirty && l.valid && <i className={`mem-dirty${l.dirty ? " on" : ""}`}>D</i>}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function AddrBits({ addr, bits, ob, ib }: { addr: number; bits: number; ob: number; ib: number }) {
  const t = useTx();
  const idx = (addr >> ob) & ((1 << ib) - 1);
  const off = addr & ((1 << ob) - 1);
  const tag = addr >> (ob + ib);
  return (
    <div className="mem-addr">
      <div className="mem-addr-bits">
        {Array.from({ length: bits }, (_, i) => bits - 1 - i).map((b) => {
          const kind = b < ob ? "off" : b < ob + ib ? "idx" : "tag";
          return (
            <span key={b} className={`mem-ab ${kind}`}>
              {(addr >> b) & 1}
            </span>
          );
        })}
      </div>
      <div className="mem-addr-legend">
        <span className="tag">
          {t(T("tag", "tag", "étiquette"))} {hex(tag, 1)}
        </span>
        <span className="idx">
          {t(T("index", "índice", "index"))} {ib ? idx : "—"}
        </span>
        <span className="off">
          {t(T("offset", "deslocamento", "décalage"))} {off}
        </span>
      </div>
    </div>
  );
}

function Code({ children }: { children: ReactNode }) {
  return <pre className="mem-code">{children}</pre>;
}

function RoundDots({ n, cleared, round }: { n: number; cleared: number; round: number }) {
  return (
    <span className="mem-dots">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} className={i < cleared ? "got" : i === round ? "now" : ""} />
      ))}
    </span>
  );
}

const fmt = (n: number) => n.toLocaleString("en-US").replace(/,/g, " ");

/* =====================================================================
 * L14 — Memory hierarchy widgets
 * ===================================================================== */

const PYR_LEVELS: { icon: string; name: Text; note: Text }[] = [
  {
    icon: "⚡",
    name: T("Registers", "Registradores", "Registres"),
    note: T("inside the CPU · ~0.3 ns", "dentro da CPU · ~0,3 ns", "dans le CPU · ~0,3 ns"),
  },
  {
    icon: "▦",
    name: T("Cache (SRAM)", "Cache (SRAM)", "Cache (SRAM)"),
    note: T("on the chip · ~1 ns", "no chip · ~1 ns", "sur la puce · ~1 ns"),
  },
  {
    icon: "▤",
    name: T("Main memory (DRAM)", "Memória principal (DRAM)", "Mémoire principale (DRAM)"),
    note: T("on the board · ~30 ns", "na placa · ~30 ns", "sur la carte · ~30 ns"),
  },
  {
    icon: "💾",
    name: T("Disk (SSD)", "Disco (SSD)", "Disque (SSD)"),
    note: T("far away · ~30 µs", "bem longe · ~30 µs", "très loin · ~30 µs"),
  },
];
const PYR_ITEMS: { icon: string; name: Text }[] = [
  { icon: "🔢", name: T("loop counter", "contador do laço", "compteur de boucle") },
  { icon: "➕", name: T("running total", "soma parcial", "total en cours") },
  { icon: "🎯", name: T("player x", "x do jogador", "x du joueur") },
  { icon: "📏", name: T("player y", "y do jogador", "y du joueur") },
  { icon: "🏆", name: T("high score", "recorde", "record") },
  { icon: "🏷️", name: T("player name", "nome do jogador", "nom du joueur") },
  { icon: "🖼️", name: T("profile photo", "foto de perfil", "photo de profil") },
  { icon: "🎬", name: T("intro movie", "vídeo de abertura", "vidéo d’intro") },
];

function MemPyramid({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [place, setPlace] = useState<number[]>(() => PYR_USES.map(() => 3));
  const [sel, setSel] = useState<number | null>(null);
  const [full, setFull] = useState<number | null>(null);
  const time = pyramidTime(PYR_USES, place, PYR_LAT);
  const ok = time <= PYR_BUDGET;
  useSolveWhen(ok, onSolve, solved);

  const moveTo = (lvl: number) => {
    if (sel === null) return;
    if (place[sel] === lvl) {
      setSel(null);
      return;
    }
    if (place.filter((p) => p === lvl).length >= PYR_CAP[lvl]) {
      sfx("fail");
      setFull(lvl);
      window.setTimeout(() => setFull(null), 450);
      return;
    }
    sfx(lvl < place[sel] ? "on" : "off");
    setPlace(place.map((p, i) => (i === sel ? lvl : p)));
    setSel(null);
  };
  const ratio = time / PYR_BUDGET;
  return (
    <div className="forge-w">
      <Goal
        text={T(
          `Your game reads these 8 things while it runs. Put them in memory so the whole run takes at most ${fmt(PYR_BUDGET)} cycles.`,
          `Seu jogo lê estas 8 coisas enquanto roda. Coloque-as na memória para a execução toda levar no máximo ${fmt(PYR_BUDGET)} ciclos.`,
          `Ton jeu lit ces 8 choses pendant qu’il tourne. Range-les pour que tout prenne au plus ${fmt(PYR_BUDGET)} cycles.`,
        )}
        done={solved}
        sub={t(
          T(
            "Tap a thing, then tap a level to move it there. ×N = how many times it is read.",
            "Toque numa coisa e depois num nível para movê-la. ×N = quantas vezes ela é lida.",
            "Touche une chose, puis un niveau pour l’y déplacer. ×N = nombre de lectures.",
          ),
        )}
      />
      <div className="mem-pyr">
        {PYR_LEVELS.map((L, lvl) => {
          const here = place.map((p, i) => ({ p, i })).filter((x) => x.p === lvl);
          const sub = here.reduce((s, x) => s + PYR_USES[x.i] * PYR_LAT[lvl], 0);
          const canDrop = sel !== null && place[sel] !== lvl;
          return (
            <div
              key={lvl}
              className={`mem-pyr-lvl l${lvl}${canDrop ? " drop" : ""}${full === lvl ? " full" : ""}`}
              onClick={() => moveTo(lvl)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") moveTo(lvl);
              }}
            >
              <div className="mem-pyr-head">
                <span className="mem-pyr-icon">{L.icon}</span>
                <div className="mem-pyr-name">
                  <b>{t(L.name)}</b>
                  <small>{t(L.note)}</small>
                </div>
                <span className="mem-lat">
                  {fmt(PYR_LAT[lvl])}{" "}
                  {t(
                    T(
                      PYR_LAT[lvl] === 1 ? "cycle" : "cycles",
                      PYR_LAT[lvl] === 1 ? "ciclo" : "ciclos",
                      PYR_LAT[lvl] === 1 ? "cycle" : "cycles",
                    ),
                  )}
                </span>
              </div>
              <div className="mem-pyr-items">
                {here.map(({ i }) => (
                  <button
                    key={`${i}-${lvl}`}
                    className={`mem-item${sel === i ? " sel" : ""}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      sfx("click");
                      setSel(sel === i ? null : i);
                    }}
                  >
                    <span>{PYR_ITEMS[i].icon}</span>
                    <em>{t(PYR_ITEMS[i].name)}</em>
                    <small>×{PYR_USES[i]}</small>
                  </button>
                ))}
                {PYR_CAP[lvl] < 10 &&
                  Array.from({ length: PYR_CAP[lvl] - here.length }, (_, j) => (
                    <span key={`e${j}`} className="mem-slot" />
                  ))}
              </div>
              <div className="mem-pyr-sub mono">
                {sub ? `${fmt(sub)} ${t(T("cycles", "ciclos", "cycles"))}` : ""}
              </div>
            </div>
          );
        })}
      </div>
      <div className="w-row">
        <div className={`bignum mem-time${ok ? " hit" : ""}`}>{fmt(time)}</div>
        <div className="w-col forge-layout-min-width-160px">
          <span className="w-note">
            {t(
              T(
                "cycles to run the game",
                "ciclos para rodar o jogo",
                "cycles pour faire tourner le jeu",
              ),
            )}
          </span>
          <span className={ok ? "good" : "bad-text"}>
            {ok
              ? t(
                  T(
                    "Fast enough! The CPU almost never waits.",
                    "Rápido o bastante! A CPU quase nunca espera.",
                    "Assez rapide ! Le CPU n’attend presque jamais.",
                  ),
                )
              : ratio > 2
                ? `${fmt(Math.round(ratio))}× ${t(T("too slow", "lento demais", "trop lent"))}`
                : t(
                    T(
                      "Close! Who is read most? Who sits on the slow levels?",
                      "Quase! Quem é lido mais vezes? Quem está nos níveis lentos?",
                      "Presque ! Qui est lu le plus ? Qui est sur les niveaux lents ?",
                    ),
                  )}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Locality: predict hit or miss ---------- */

function MemLocality({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [ti, setTi] = useState(0);
  const trace = LOC_TRACES[ti % LOC_TRACES.length];
  const run = useMemo(() => simulateCache(LOC_CFG, trace), [trace]);
  const [ans, setAns] = useState<boolean[]>([]);
  const [won, setWon] = useState(false);
  useSolveWhen(won, onSolve, solved);
  const pos = ans.length;
  const done = pos >= trace.length;
  const right = ans.filter(Boolean).length;
  const sets = pos > 0 ? run.steps[pos - 1].sets[0] : emptySets(1, 4)[0];
  const next = done ? null : trace[pos];
  const last = pos > 0 ? run.steps[pos - 1] : null;

  const answer = (guessHit: boolean) => {
    if (done) return;
    const ok = run.steps[pos].hit === guessHit;
    sfx(ok ? "pass" : "fail");
    const n = [...ans, ok];
    setAns(n);
    if (n.length === trace.length && n.filter(Boolean).length >= LOC_NEED) {
      if (won || solved) sfx("unlock");
      setWon(true);
    }
  };
  const again = () => {
    setTi(ti + 1);
    setAns([]);
  };
  const resident = new Set(sets.filter((l) => l.valid).map((l) => l.base));
  const why = (() => {
    if (!last) return null;
    const i = pos - 1;
    if (last.hit) {
      const seen = trace.slice(0, i).includes(last.addr);
      return seen
        ? t(
            T(
              `HIT: ${last.addr} was used recently and is still here (temporal locality).`,
              `ACERTO: ${last.addr} foi usado há pouco e ainda está aqui (localidade temporal).`,
              `SUCCÈS : ${last.addr} a servi récemment et est encore là (localité temporelle).`,
            ),
          )
        : t(
            T(
              `HIT: ${last.addr} came along with a neighbour in box ${last.addr - (last.addr % 4)}–${last.addr - (last.addr % 4) + 3} (spatial locality).`,
              `ACERTO: ${last.addr} veio junto com um vizinho na caixa ${last.addr - (last.addr % 4)}–${last.addr - (last.addr % 4) + 3} (localidade espacial).`,
              `SUCCÈS : ${last.addr} est venu avec un voisin, boîte ${last.addr - (last.addr % 4)}–${last.addr - (last.addr % 4) + 3} (localité spatiale).`,
            ),
          );
    }
    return last.evicted !== null
      ? t(
          T(
            `MISS: its box was not here. It was fetched, and box ${last.evicted}–${last.evicted + 3} (used longest ago) was thrown out.`,
            `FALHA: a caixa não estava aqui. Ela foi buscada, e a caixa ${last.evicted}–${last.evicted + 3} (usada há mais tempo) saiu.`,
            `ÉCHEC : sa boîte n’était pas là. On l’a chargée et la boîte ${last.evicted}–${last.evicted + 3} (la plus ancienne) est sortie.`,
          ),
        )
      : t(
          T(
            "MISS: its box was not here yet, so it was fetched from memory with all 4 neighbours.",
            "FALHA: a caixa ainda não estava aqui, então foi buscada da memória com os 4 vizinhos.",
            "ÉCHEC : sa boîte n’était pas encore là ; on l’a chargée avec ses 4 voisins.",
          ),
        );
  })();

  return (
    <div className="forge-w">
      <Goal
        text={T(
          `The cache holds 4 boxes of 4 neighbouring addresses. Predict HIT or MISS for each access: get ${LOC_NEED} of ${trace.length} right.`,
          `O cache guarda 4 caixas de 4 endereços vizinhos. Preveja ACERTO ou FALHA para cada acesso: acerte ${LOC_NEED} de ${trace.length}.`,
          `Le cache garde 4 boîtes de 4 adresses voisines. Prédis SUCCÈS ou ÉCHEC pour chaque accès : ${LOC_NEED} sur ${trace.length}.`,
        )}
        done={solved}
        sub={`${t(T("correct", "certas", "justes"))} ${right}/${pos} · ${t(T("when full, the box used longest ago leaves", "quando cheio, sai a caixa usada há mais tempo", "plein : la boîte la plus ancienne sort"))}`}
      />
      <div className="mem-mem64">
        {Array.from({ length: 16 }, (_, b) => (
          <div key={b} className={`mem-box${resident.has(b * 4) ? " in" : ""}`}>
            {[0, 1, 2, 3].map((j) => {
              const a = b * 4 + j;
              return (
                <span
                  key={j}
                  className={`${a === next ? "next" : ""}${last && a === last.addr ? (last.hit ? " was-hit" : " was-miss") : ""}`}
                >
                  {a}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div className="w-split">
        <div className="w-col">
          <span className="mem-label">
            {t(T("Cache (4 boxes)", "Cache (4 caixas)", "Cache (4 boîtes)"))}
          </span>
          <div className="mem-boxes">
            {sets.map((l, i) => (
              <div
                key={last && last.way === i ? `c${pos}` : l.valid ? `b${l.base}` : `e${i}`}
                className={`mem-cbox${l.valid ? "" : " empty"}${last && last.way === i ? (last.hit ? " hit" : " miss") : ""}`}
              >
                {l.valid ? (
                  <>
                    <b>
                      {l.base}–{l.base + 3}
                    </b>
                    <small>
                      {pos - 1 - l.used === 0
                        ? t(T("just used", "usada agora", "à l’instant"))
                        : `${pos - 1 - l.used} ${t(T("ago", "atrás", "avant"))}`}
                    </small>
                  </>
                ) : (
                  <span className="mem-dim">{t(T("empty", "vazia", "vide"))}</span>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="w-col mem-ask">
          {next !== null ? (
            <>
              <span className="mem-label">
                {t(
                  T(
                    "The CPU asks for address",
                    "A CPU pede o endereço",
                    "Le CPU demande l’adresse",
                  ),
                )}
              </span>
              <div className="bignum" key={pos}>
                {next}
              </div>
              <div className="w-row center">
                <button className="mem-big hit" onClick={() => answer(true)}>
                  ✓ {t(T("HIT", "ACERTO", "SUCCÈS"))}
                </button>
                <button className="mem-big miss" onClick={() => answer(false)}>
                  ✗ {t(T("MISS", "FALHA", "ÉCHEC"))}
                </button>
              </div>
            </>
          ) : (
            <div className="w-col">
              <span className={right >= LOC_NEED ? "good" : "bad-text"}>
                {right >= LOC_NEED
                  ? t(
                      T(
                        `${right}/${trace.length}: you think like a cache!`,
                        `${right}/${trace.length}: você pensa como um cache!`,
                        `${right}/${trace.length} : tu penses comme un cache !`,
                      ),
                    )
                  : t(
                      T(
                        `${right}/${trace.length}. Watch which boxes are inside before you answer.`,
                        `${right}/${trace.length}. Veja quais caixas estão dentro antes de responder.`,
                        `${right}/${trace.length}. Regarde quelles boîtes sont dedans avant de répondre.`,
                      ),
                    )}
              </span>
              <button className="btn primary mem-tall" onClick={again}>
                {t(T("Another trace", "Outra sequência", "Une autre suite"))}
              </button>
            </div>
          )}
        </div>
      </div>
      {why && <p className={`mem-why ${last?.hit ? "hit" : "miss"}`}>{why}</p>}
      <TraceStrip
        items={trace.map((a, i) => ({
          label: String(a),
          hit: run.steps[i].hit,
          wrong: i < pos && !ans[i],
        }))}
        pos={pos}
      />
    </div>
  );
}

/* ---------- Direct-mapped cache simulator ---------- */

function MemCache({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [cleared, setCleared] = useState(0);
  const [lines, setLines] = useState(2);
  const [block, setBlock] = useState(4);
  const R = CACHE_ROUNDS[round];
  const score = useMemo(() => cacheScore(lines, block), [lines, block]);
  const steps = score.run.steps;
  const pl = usePlayer(steps.length, 55);
  const { reset } = pl;
  useEffect(() => reset(), [lines, block, round, reset]);
  const ok = cacheRoundOk(round, lines, block);
  useEffect(() => {
    if (!pl.done) return;
    if (ok && cleared === round) {
      setCleared(round + 1);
      if (round + 1 < CACHE_ROUNDS.length) sfx("unlock");
    } else if (!ok) sfx("fail");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pl.done]);
  useSolveWhen(cleared >= CACHE_ROUNDS.length, onSolve, solved);

  const cur = pl.pos > 0 ? steps[pl.pos - 1] : null;
  const sets = cur ? cur.sets : emptySets(lines, 1);
  const shownAddr = cur ? cur.addr : CACHE_TRACE[0];
  const sp = splitAddr(shownAddr, { lines, block, ways: 1 });
  const hitsSoFar = steps.slice(0, pl.pos).filter((s) => s.hit).length;
  const rate = pl.pos ? hitsSoFar / pl.pos : 0;
  const pen = missPenalty(block);
  const am = amat(1, 1 - rate, pen);
  const over = score.cap > R.budget;
  const goal =
    R.metric === "hit"
      ? T(
          `Round 1: pick block size and number of lines so the loop gets ≥ ${pct(R.target)} hits, with at most ${R.budget} bytes of cache. Then run it.`,
          `Rodada 1: escolha tamanho do bloco e número de linhas para o laço ter ≥ ${pct(R.target)} de acertos, com no máximo ${R.budget} bytes de cache. Depois rode.`,
          `Manche 1 : choisis taille de bloc et nombre de lignes pour ≥ ${pct(R.target)} de succès, avec au plus ${R.budget} octets de cache. Puis lance.`,
        )
      : T(
          `Round 2: budget raised to ${R.budget} bytes. Get the average access time (AMAT) down to ≤ ${R.target} cycles.`,
          `Rodada 2: orçamento subiu para ${R.budget} bytes. Baixe o tempo médio de acesso (AMAT) para ≤ ${R.target} ciclos.`,
          `Manche 2 : budget de ${R.budget} octets. Fais descendre le temps moyen d’accès (AMAT) à ≤ ${R.target} cycles.`,
        );
  return (
    <div className="forge-w">
      <Goal
        text={goal}
        done={solved}
        sub={<RoundDots n={CACHE_ROUNDS.length} cleared={cleared} round={round} />}
      />
      <Code>
        {"repeat 3×:\n  for i in 0..15:\n    sum += A[i] * T[i % 4]     "}
        <span className="mem-dim">{"// A @ 0x100, T @ 0x2C0, 4-byte words"}</span>
      </Code>
      <div className="w-row">
        <Seg
          label={t(T("Block", "Bloco", "Bloc"))}
          value={block}
          options={[4, 8, 16, 32].map((v) => ({ v, label: `${v}B` }))}
          onChange={setBlock}
        />
        <Seg
          label={t(T("Lines", "Linhas", "Lignes"))}
          value={lines}
          options={[1, 2, 4, 8, 16].map((v) => ({ v, label: String(v) }))}
          onChange={setLines}
        />
        <div className={`readout${over ? " warn" : ""}`}>
          <b>
            {score.cap}/{R.budget}B
          </b>
          <span>{t(T("cache size", "tamanho do cache", "taille du cache"))}</span>
        </div>
      </div>
      <AddrBits addr={shownAddr} bits={CACHE_BITS} ob={sp.offsetBits} ib={sp.indexBits} />
      <div className="w-split">
        <div className="w-col">
          <span className="mem-label">
            {t(T("Cache lines", "Linhas do cache", "Lignes du cache"))}{" "}
            <span className="mem-dim">· idx · {t(T("data", "dados", "données"))} · tag</span>
          </span>
          <CacheGrid
            sets={sets}
            cur={cur}
            k={pl.pos}
            cell={(l) => {
              const b = blockLabel(l.base, block, CACHE_REGIONS);
              return (
                <>
                  <b className={`mem-c${b.c}`}>{b.text}</b>
                  <small className="mem-tagv">{hex(l.tag, 1)}</small>
                </>
              );
            }}
          />
        </div>
        <div className="w-col">
          <div className="w-row">
            <div className="readout forge-accent">
              <b>{hitsSoFar}</b>
              <span>{t(T("hits", "acertos", "succès"))}</span>
            </div>
            <div className="readout warn">
              <b>{pl.pos - hitsSoFar}</b>
              <span>{t(T("misses", "falhas", "échecs"))}</span>
            </div>
            <div className="readout">
              <b>{pen}</b>
              <span>
                {t(T("miss penalty (cycles)", "custo da falha (ciclos)", "pénalité (cycles)"))}
              </span>
            </div>
          </div>
          <HitMeter
            rate={rate}
            target={R.metric === "hit" ? R.target : undefined}
            label={`${t(T("hit rate", "taxa de acerto", "taux de succès"))} ${pct(rate)}`}
          />
          <div className="formula mem-amat">
            AMAT = 1 + {(1 - rate).toFixed(2)} × {pen} ={" "}
            <b
              className={
                R.metric === "amat" && pl.done ? (am <= R.target ? "good" : "bad-text") : ""
              }
            >
              {pl.pos ? am.toFixed(2) : "—"}
            </b>
          </div>
        </div>
      </div>
      <PlayerBar pl={pl} />
      <TraceStrip
        compact
        items={steps.map((s) => ({ label: addrLabel(s.addr, CACHE_REGIONS), hit: s.hit }))}
        pos={pl.pos}
      />
      {pl.done && (
        <div className="w-row">
          {ok ? (
            <span className="good">
              {round === 0
                ? t(
                    T(
                      "Yes! Bigger blocks bring neighbours along, but too few lines and T keeps getting kicked out.",
                      "Isso! Blocos maiores trazem os vizinhos, mas com poucas linhas o T fica sendo expulso.",
                      "Oui ! Les gros blocs amènent les voisins, mais avec trop peu de lignes T est expulsé.",
                    ),
                  )
                : t(
                    T(
                      "Under 3 cycles: the slow memory now feels almost as fast as the cache.",
                      "Menos de 3 ciclos: a memória lenta agora parece quase tão rápida quanto o cache.",
                      "Moins de 3 cycles : la mémoire lente semble presque aussi rapide que le cache.",
                    ),
                  )}
            </span>
          ) : (
            <span className="bad-text">
              {over
                ? t(
                    T(
                      `Too expensive: ${lines} lines × ${block} bytes = ${score.cap} bytes.`,
                      `Caro demais: ${lines} linhas × ${block} bytes = ${score.cap} bytes.`,
                      `Trop cher : ${lines} lignes × ${block} octets = ${score.cap} octets.`,
                    ),
                  )
                : R.metric === "hit"
                  ? t(
                      T(
                        `Only ${pct(score.run.hitRate)} hits. Try another shape with the same bytes.`,
                        `Só ${pct(score.run.hitRate)} de acertos. Tente outro formato com os mesmos bytes.`,
                        `Seulement ${pct(score.run.hitRate)}. Essaie une autre forme, même taille.`,
                      ),
                    )
                  : t(
                      T(
                        `AMAT ${score.amat.toFixed(2)} > ${R.target}. Fewer misses, or cheaper misses?`,
                        `AMAT ${score.amat.toFixed(2)} > ${R.target}. Menos falhas, ou falhas mais baratas?`,
                        `AMAT ${score.amat.toFixed(2)} > ${R.target}. Moins d’échecs, ou moins chers ?`,
                      ),
                    )}
            </span>
          )}
          {ok && cleared > round && round + 1 < CACHE_ROUNDS.length && (
            <button className="btn go mem-tall" onClick={() => setRound(round + 1)}>
              {t(T("Next round →", "Próxima rodada →", "Manche suivante →"))}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Associativity & replacement ---------- */

function MemAssoc({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [cleared, setCleared] = useState(0);
  const R = ASSOC_ROUNDS[round];
  const [ways, setWays] = useState(R.start.ways);
  const [policy, setPolicy] = useState<Policy>(R.start.policy);
  const [seed, setSeed] = useState(() => 1 + Math.floor(Math.random() * 1e6));
  const run = useMemo(() => assocRun(round, ways, policy, seed), [round, ways, policy, seed]);
  const pl = usePlayer(run.steps.length, 160);
  const { reset } = pl;
  useEffect(() => reset(), [round, ways, policy, reset]);
  const ok = run.hitRate >= R.target;
  useEffect(() => {
    if (!pl.done) return;
    if (ok && cleared === round) {
      setCleared(round + 1);
      if (round + 1 < ASSOC_ROUNDS.length) sfx("unlock");
    } else if (!ok) sfx("fail");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pl.done]);
  useSolveWhen(cleared >= ASSOC_ROUNDS.length, onSolve, solved);

  const nextRound = () => {
    const n = round + 1;
    setRound(n);
    setWays(ASSOC_ROUNDS[n].start.ways);
    setPolicy(ASSOC_ROUNDS[n].start.policy);
  };
  const cur = pl.pos > 0 ? run.steps[pl.pos - 1] : null;
  const nsets = ASSOC_LINES / ways;
  const sets = cur ? cur.sets : emptySets(nsets, ways);
  const hits = run.steps.slice(0, pl.pos).filter((s) => s.hit).length;
  const rate = pl.pos ? hits / pl.pos : 0;
  const goals = [
    T(
      `Two arrays keep kicking each other out of the same line. Change the cache so this loop gets ≥ ${pct(R.target)} hits.`,
      `Dois vetores ficam se expulsando da mesma linha. Mude o cache para este laço ter ≥ ${pct(R.target)} de acertos.`,
      `Deux tableaux s’expulsent de la même ligne. Change le cache pour ≥ ${pct(R.target)} de succès.`,
    ),
    T(
      `x and y are used all the time; S is used once. Get ≥ ${pct(R.target)} hits: choose ways AND who gets evicted.`,
      `x e y são usados toda hora; S só uma vez. Chegue a ≥ ${pct(R.target)} de acertos: escolha as vias E quem é expulso.`,
      `x et y servent tout le temps ; S une fois. Atteins ≥ ${pct(R.target)} : choisis les voies ET qui sort.`,
    ),
    T(
      `A loop over 5 blocks that all land in one 4-way set. Get ≥ ${pct(R.target)} hits. (Hint: being "smart" can be the problem.)`,
      `Um laço sobre 5 blocos que caem todos no mesmo conjunto de 4 vias. Chegue a ≥ ${pct(R.target)}. (Dica: ser "esperto" pode ser o problema.)`,
      `Une boucle sur 5 blocs qui tombent dans un seul ensemble à 4 voies. Atteins ≥ ${pct(R.target)}. (Indice : être « malin » peut être le problème.)`,
    ),
  ];
  const wayName = (w: number) =>
    w === 1 ? t(T("direct", "direto", "direct")) : `${w}-${t(T("way", "vias", "voies"))}`;
  return (
    <div className="forge-w">
      <Goal
        text={goals[round]}
        done={solved}
        sub={<RoundDots n={ASSOC_ROUNDS.length} cleared={cleared} round={round} />}
      />
      <Code>{R.code}</Code>
      <div className="w-row">
        <Seg
          label={t(T("Ways", "Vias", "Voies"))}
          value={ways}
          options={[1, 2, 4].map((v) => ({ v, label: wayName(v) }))}
          onChange={setWays}
        />
        <Seg
          label={t(T("Evict", "Expulsar", "Évincer"))}
          value={policy}
          disabled={ways === 1}
          options={[
            { v: "lru" as Policy, label: "LRU" },
            { v: "fifo" as Policy, label: "FIFO" },
            { v: "random" as Policy, label: t(T("Random", "Aleatório", "Hasard")) },
          ]}
          onChange={setPolicy}
        />
      </div>
      {ways === 1 && (
        <p className="w-note">
          {t(
            T(
              "Direct-mapped: each block has exactly one possible line, so there is nobody to choose.",
              "Mapeamento direto: cada bloco tem exatamente uma linha possível, então não há escolha.",
              "Correspondance directe : chaque bloc a une seule ligne possible, aucun choix.",
            ),
          )}
        </p>
      )}
      <div className="w-split">
        <div className="w-col">
          <span className="mem-label">
            {nsets} {t(T("sets", "conjuntos", "ensembles"))} × {ways}{" "}
            {t(T("ways", "vias", "voies"))} · 8 × 16B
          </span>
          <CacheGrid
            sets={sets}
            cur={cur}
            k={pl.pos}
            cell={(l) => {
              const b = blockLabel(l.base, ASSOC_BLOCK, R.regions);
              return <b className={`mem-c${b.c}`}>{b.text}</b>;
            }}
          />
        </div>
        <div className="w-col">
          <div className="w-row">
            <div className="readout forge-accent">
              <b>{hits}</b>
              <span>{t(T("hits", "acertos", "succès"))}</span>
            </div>
            <div className="readout warn">
              <b>{pl.pos - hits}</b>
              <span>{t(T("misses", "falhas", "échecs"))}</span>
            </div>
          </div>
          <HitMeter
            rate={rate}
            target={R.target}
            label={`${t(T("hit rate", "taxa de acerto", "taux de succès"))} ${pct(rate)}`}
          />
          <div className="formula mem-amat">
            AMAT = 1 + {(1 - rate).toFixed(2)} × {ASSOC_PENALTY} ={" "}
            <b>{pl.pos ? amat(1, 1 - rate, ASSOC_PENALTY).toFixed(1) : "—"}</b>
          </div>
          {cur && (
            <p className={`mem-why ${cur.hit ? "hit" : "miss"}`}>
              {cur.hit
                ? `✓ ${addrLabel(cur.addr, R.regions)}`
                : `✗ ${addrLabel(cur.addr, R.regions)}${cur.evicted !== null ? ` → ${t(T("evicts", "expulsa", "évince"))} ${blockLabel(cur.evicted, ASSOC_BLOCK, R.regions).text}` : ""}`}
            </p>
          )}
        </div>
      </div>
      <PlayerBar pl={pl} />
      <TraceStrip
        items={run.steps.map((s) => ({ label: addrLabel(s.addr, R.regions), hit: s.hit }))}
        pos={pl.pos}
      />
      {pl.done && (
        <div className="w-row">
          <span className={ok ? "good" : "bad-text"}>
            {ok
              ? [
                  t(
                    T(
                      "With 2 places per set, A and B stop fighting: only the first touch of each block misses.",
                      "Com 2 lugares por conjunto, A e B param de brigar: só o primeiro toque em cada bloco falha.",
                      "Avec 2 places par ensemble, A et B ne se battent plus.",
                    ),
                  ),
                  t(
                    T(
                      "LRU keeps the hot x and y; FIFO throws them out just because they arrived early.",
                      "LRU mantém x e y, que são quentes; FIFO os joga fora só porque chegaram cedo.",
                      "LRU garde x et y ; FIFO les jette parce qu’ils sont arrivés tôt.",
                    ),
                  ),
                  t(
                    T(
                      "LRU always evicts exactly the block needed next: 0%! Random breaks that unlucky pattern.",
                      "LRU sempre expulsa exatamente o bloco que vem a seguir: 0%! O aleatório quebra esse azar.",
                      "LRU évince toujours le bloc qui vient ensuite : 0 % ! Le hasard casse ce schéma.",
                    ),
                  ),
                ][round]
              : t(
                  T(
                    `${pct(run.hitRate)} — not yet. Change the cache and run again.`,
                    `${pct(run.hitRate)} — ainda não. Mude o cache e rode de novo.`,
                    `${pct(run.hitRate)} — pas encore. Change le cache et relance.`,
                  ),
                )}
          </span>
          {!ok && policy === "random" && (
            <button className="btn mem-tall" onClick={() => (setSeed(seed + 1), reset())}>
              🎲 {t(T("Roll again", "Sortear de novo", "Relancer les dés"))}
            </button>
          )}
          {ok && cleared > round && round + 1 < ASSOC_ROUNDS.length && (
            <button className="btn go mem-tall" onClick={nextRound}>
              {t(T("Next round →", "Próxima rodada →", "Manche suivante →"))}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Write policies ---------- */

function MemWrite({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [cleared, setCleared] = useState(0);
  const R = WRITE_ROUNDS[round];
  const [write, setWrite] = useState<WritePolicy>(R.start.write);
  const [block, setBlock] = useState(R.start.block);
  const run = useMemo(() => writeRun(round, write, block), [round, write, block]);
  const pl = usePlayer(run.steps.length, 170);
  const { reset } = pl;
  useEffect(() => reset(), [round, write, block, reset]);
  const ok = run.memWrites <= R.target;
  useEffect(() => {
    if (!pl.done) return;
    if (ok && cleared === round) {
      setCleared(round + 1);
      if (round + 1 < WRITE_ROUNDS.length) sfx("unlock");
    } else if (!ok) sfx("fail");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pl.done]);
  useSolveWhen(cleared >= WRITE_ROUNDS.length, onSolve, solved);
  const nextRound = () => {
    const n = round + 1;
    setRound(n);
    setWrite(WRITE_ROUNDS[n].start.write);
    setBlock(WRITE_ROUNDS[n].start.block);
  };
  const cur = pl.pos > 0 ? run.steps[pl.pos - 1] : null;
  const sets = cur ? cur.sets : emptySets(WRITE_LINES, 1);
  const soFar =
    run.steps.slice(0, pl.pos).reduce((s, x) => s + x.memWords, 0) + (pl.done ? run.flushWords : 0);
  const stores = R.trace.filter((a) => a.write).length;
  return (
    <div className="forge-w">
      <Goal
        text={T(
          `Every word written to main memory costs time and energy. Make this program write at most ${R.target} words to memory (dirty blocks left at the end count too).`,
          `Cada palavra escrita na memória principal custa tempo e energia. Faça este programa escrever no máximo ${R.target} palavras na memória (blocos sujos no fim também contam).`,
          `Chaque mot écrit en mémoire coûte temps et énergie. Fais écrire à ce programme au plus ${R.target} mots (les blocs sales à la fin comptent).`,
        )}
        done={solved}
        sub={<RoundDots n={WRITE_ROUNDS.length} cleared={cleared} round={round} />}
      />
      <Code>
        {R.code}
        <span className="mem-dim">{`   // ${stores} ${t(T("stores", "escritas", "écritures"))}`}</span>
      </Code>
      <div className="w-row">
        <Seg
          label={t(T("Policy", "Política", "Politique"))}
          value={write}
          options={[
            {
              v: "wt" as WritePolicy,
              label: t(T("write-through", "write-through", "écriture immédiate")),
            },
            {
              v: "wb" as WritePolicy,
              label: t(T("write-back", "write-back", "écriture différée")),
            },
          ]}
          onChange={setWrite}
        />
        <Seg
          label={t(T("Block", "Bloco", "Bloc"))}
          value={block}
          options={[4, 8, 16].map((v) => ({ v, label: `${v / 4}w` }))}
          onChange={setBlock}
        />
      </div>
      <div className="w-split">
        <div className="w-col">
          <span className="mem-label">
            {t(
              T(
                "Cache · 4 lines · D = dirty",
                "Cache · 4 linhas · D = sujo",
                "Cache · 4 lignes · D = sale",
              ),
            )}
          </span>
          <CacheGrid
            sets={sets}
            cur={cur}
            k={pl.pos}
            showDirty={write === "wb"}
            cell={(l) => {
              const b = blockLabel(l.base, block, R.regions);
              return <b className={`mem-c${b.c}`}>{b.text}</b>;
            }}
          />
        </div>
        <div className="w-col mem-ram-col">
          <div
            className={`mem-ram${cur && cur.memWords ? " pulse" : ""}`}
            key={cur && cur.memWords ? pl.pos : "idle"}
          >
            <span>RAM</span>
            {cur && cur.memWords > 0 && <i className="mem-fly">+{cur.memWords}</i>}
            {pl.done && run.flushWords > 0 && <i className="mem-fly late">+{run.flushWords}</i>}
          </div>
          <div className={`bignum${pl.done ? (ok ? " hit" : " mem-bad") : ""}`}>{soFar}</div>
          <span className="w-note">
            {t(
              T(
                "words written to memory",
                "palavras escritas na memória",
                "mots écrits en mémoire",
              ),
            )}{" "}
            · {t(T("target", "meta", "cible"))} ≤ {R.target}
          </span>
          {pl.done && run.flushWords > 0 && (
            <span className="w-note">
              {t(
                T(
                  `incl. ${run.flushWords} flushed from dirty blocks at the end`,
                  `inclui ${run.flushWords} de blocos sujos descarregados no fim`,
                  `dont ${run.flushWords} vidés des blocs sales à la fin`,
                ),
              )}
            </span>
          )}
        </div>
      </div>
      <PlayerBar pl={pl} />
      <TraceStrip
        items={run.steps.map((s) => ({
          label: (s.write ? "W " : "R ") + addrLabel(s.addr, R.regions),
          hit: s.hit,
          write: s.write,
        }))}
        pos={pl.pos}
      />
      {pl.done && (
        <div className="w-row">
          <span className={ok ? "good" : "bad-text"}>
            {ok
              ? [
                  t(
                    T(
                      "Write-back: sum changes 12 times but only travels to memory when its block leaves.",
                      "Write-back: sum muda 12 vezes mas só viaja para a memória quando seu bloco sai.",
                      "Écriture différée : sum change 12 fois mais ne part en mémoire qu’à l’éviction.",
                    ),
                  ),
                  t(
                    T(
                      "Each block is written once, so copying whole dirty blocks back is wasteful here.",
                      "Cada bloco é escrito uma vez só, então copiar blocos sujos inteiros é desperdício aqui.",
                      "Chaque bloc n’est écrit qu’une fois : renvoyer des blocs entiers est du gaspillage.",
                    ),
                  ),
                  t(
                    T(
                      "Write-back plus blocks big enough that the whole G stays in the cache: 3 frames, one flush.",
                      "Write-back com blocos grandes o bastante para G inteiro caber no cache: 3 quadros, uma descarga.",
                      "Écriture différée + blocs assez gros pour garder G entier : 3 images, une vidange.",
                    ),
                  ),
                ][round]
              : t(
                  T(
                    `${run.memWrites} words > ${R.target}. Watch when the RAM counter jumps.`,
                    `${run.memWrites} palavras > ${R.target}. Veja quando o contador da RAM pula.`,
                    `${run.memWrites} mots > ${R.target}. Regarde quand le compteur RAM saute.`,
                  ),
                )}
          </span>
          {ok && cleared > round && round + 1 < WRITE_ROUNDS.length && (
            <button className="btn go mem-tall" onClick={nextRound}>
              {t(T("Next round →", "Próxima rodada →", "Manche suivante →"))}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* =====================================================================
 * L16 — Virtual memory widgets
 * ===================================================================== */

function VAHex({ va, accent = true }: { va: number; accent?: boolean }) {
  const h = va.toString(16).toUpperCase().padStart(3, "0");
  return (
    <span className="mem-va mono">
      <span className="mem-dim">0x</span>
      <span className={accent ? "vpn" : ""}>{h[0]}</span>
      <span className="off">{h.slice(1)}</span>
    </span>
  );
}

function VmMmu({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [pt, setPt] = useState<PTE[]>(() => MMU_PT.map((e) => ({ ...e })));
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<"row" | "pa" | "loading">("row");
  const [err, setErr] = useState<{ k: number; msg: Text } | null>(null);
  const [ok, setOk] = useState<number | null>(null);
  const done = i >= MMU_VAS.length;
  useSolveWhen(done, onSolve, solved);
  const va = MMU_VAS[Math.min(i, MMU_VAS.length - 1)];
  const tr = translate(pt, va, MMU_OFF_BITS);
  const choices = useMemo(() => mmuChoices(pt, va), [pt, va]);
  const freeLeft = MMU_FREE.filter((f) => !pt.some((e) => e.r && e.ppn === f));

  const wrong = (msg: Text) => {
    sfx("fail");
    setErr({ k: Date.now(), msg });
  };
  const tapRow = (vpn: number) => {
    if (done || phase !== "row") return;
    if (vpn !== tr.vpn)
      return wrong(
        T(
          `That's entry ${vpn.toString(16).toUpperCase()}. The page number is the first hex digit of the address.`,
          `Essa é a entrada ${vpn.toString(16).toUpperCase()}. O número da página é o primeiro dígito hex do endereço.`,
          `C’est l’entrée ${vpn.toString(16).toUpperCase()}. Le numéro de page est le premier chiffre hex.`,
        ),
      );
    sfx("click");
    setErr(null);
    setPhase("pa");
  };
  const pickPA = (pa: number | "fault") => {
    if (phase !== "pa") return;
    if (pa === "fault") {
      if (!tr.fault)
        return wrong(
          T(
            "Not a fault: R = 1, the page is already in memory.",
            "Não é falta: R = 1, a página já está na memória.",
            "Pas un défaut : R = 1, la page est déjà en mémoire.",
          ),
        );
      sfx("connect");
      setErr(null);
      setPhase("loading");
      window.setTimeout(() => {
        setPt((p) => p.map((e, j) => (j === tr.vpn ? { r: true, ppn: freeLeft[0] } : e)));
        setPhase("pa");
        sfx("on");
      }, 1100);
      return;
    }
    if (tr.fault)
      return wrong(
        T(
          "R = 0: this page is not in memory! There is no physical address yet.",
          "R = 0: esta página não está na memória! Ainda não há endereço físico.",
          "R = 0 : cette page n’est pas en mémoire ! Pas encore d’adresse physique.",
        ),
      );
    if (pa !== tr.pa)
      return wrong(
        pa === va
          ? T(
              "That's the virtual address unchanged. Swap the page number for the frame number.",
              "Esse é o endereço virtual sem mudar. Troque o número da página pelo número do quadro.",
              "C’est l’adresse virtuelle inchangée. Remplace la page par le cadre.",
            )
          : T(
              "Check the frame number in the entry, and keep the offset exactly as it was.",
              "Confira o número do quadro na entrada e mantenha o deslocamento igualzinho.",
              "Vérifie le numéro de cadre et garde le décalage tel quel.",
            ),
      );
    sfx("pass");
    setErr(null);
    setOk(tr.pa);
    window.setTimeout(() => setOk(null), 900);
    setI(i + 1);
    setPhase("row");
  };
  const frames = Array.from({ length: 8 }, (_, f) => pt.findIndex((e) => e.r && e.ppn === f));
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "You are the MMU. For each virtual address: tap its page-table entry, then pick the physical address — or shout PAGE FAULT if the page is on disk.",
          "Você é a MMU. Para cada endereço virtual: toque na entrada da tabela de páginas e escolha o endereço físico — ou grite FALTA DE PÁGINA se a página estiver no disco.",
          "Tu es la MMU. Pour chaque adresse virtuelle : touche son entrée de table, puis choisis l’adresse physique — ou crie DÉFAUT DE PAGE si elle est sur disque.",
        )}
        done={solved}
        sub={`${Math.min(i, MMU_VAS.length)}/${MMU_VAS.length} ${t(T("translated", "traduzidos", "traduites"))} · ${t(T("pages are 256 bytes: last 2 hex digits = offset", "páginas de 256 bytes: últimos 2 dígitos hex = deslocamento", "pages de 256 octets : 2 derniers chiffres hex = décalage"))}`}
      />
      <div className="mem-mmu-top">
        {!done ? (
          <div className="mem-vabox" key={i}>
            <span className="mem-label">
              {t(T("Virtual address", "Endereço virtual", "Adresse virtuelle"))}
            </span>
            <VAHex va={va} accent={phase !== "row"} />
            <span className="mem-dim mono">
              {(va >> 8).toString(2).padStart(4, "0")} {(va & 0xff).toString(2).padStart(8, "0")}
            </span>
            {phase !== "row" && (
              <span className="mem-split mono">
                <span className="vpn">VPN {tr.vpn.toString(16).toUpperCase()}</span> ·{" "}
                <span className="off">offset {hex(tr.off, 2)}</span>
              </span>
            )}
          </div>
        ) : (
          <div className="mem-vabox done">
            <span className="good">
              {t(
                T(
                  "All translated! You just did the MMU's job, which happens billions of times per second.",
                  "Tudo traduzido! Você fez o trabalho da MMU, que acontece bilhões de vezes por segundo.",
                  "Tout traduit ! Tu as fait le travail de la MMU, des milliards de fois par seconde.",
                ),
              )}
            </span>
          </div>
        )}
        {ok !== null && (
          <div className="mem-pa-ok mono" key={ok}>
            → {hex(ok)}
          </div>
        )}
      </div>
      <div className="mem-pt">
        {pt.map((e, vpn) => {
          const target = phase !== "row" && vpn === tr.vpn && !done;
          return (
            <button
              key={vpn}
              className={`mem-pte${e.r ? "" : " disk"}${target ? " sel" : ""}${phase === "loading" && target ? " loading" : ""}`}
              onClick={() => tapRow(vpn)}
              disabled={done}
            >
              <span className="mem-pte-vpn mono">{vpn.toString(16).toUpperCase()}</span>
              <span className={`mem-rbit${e.r ? " on" : ""}`}>R={e.r ? 1 : 0}</span>
              <b className="mono">{e.r ? `→ ${e.ppn}` : "💾"}</b>
            </button>
          );
        })}
      </div>
      {phase === "pa" && !done && (
        <div className="w-row center">
          {choices.map((pa) => (
            <button key={pa} className="mem-big pa mono" onClick={() => pickPA(pa)}>
              {hex(pa)}
            </button>
          ))}
          <button className="mem-big miss" onClick={() => pickPA("fault")}>
            ⚠ {t(T("PAGE FAULT", "FALTA DE PÁGINA", "DÉFAUT DE PAGE"))}
          </button>
        </div>
      )}
      {phase === "loading" && (
        <p className="mem-why miss">
          💾 → ▤{" "}
          {t(
            T(
              `OS: page ${tr.vpn.toString(16).toUpperCase()} is on disk. Loading it into free frame ${freeLeft[0]}…`,
              `SO: a página ${tr.vpn.toString(16).toUpperCase()} está no disco. Carregando no quadro livre ${freeLeft[0]}…`,
              `OS : la page ${tr.vpn.toString(16).toUpperCase()} est sur disque. Chargement dans le cadre libre ${freeLeft[0]}…`,
            ),
          )}
        </p>
      )}
      {err && (
        <p className="mem-why miss mem-shake" key={err.k}>
          {t(err.msg)}
        </p>
      )}
      <div>
        <span className="mem-label">
          {t(
            T(
              "Physical memory: 8 frames",
              "Memória física: 8 quadros",
              "Mémoire physique : 8 cadres",
            ),
          )}
        </span>
        <div className="mem-frames">
          {frames.map((vpn, f) => (
            <div
              key={f}
              className={`mem-frame${vpn < 0 ? " free" : ""}${phase === "loading" && f === freeLeft[0] ? " incoming" : ""}`}
            >
              <small className="mono">{f}</small>
              <b className="mono">{vpn < 0 ? "·" : `p${vpn.toString(16).toUpperCase()}`}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Page replacement game ---------- */

function VmReplace({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const refs = PAGE_REFS;
  const [s, setS] = useState<PagingState>(() => emptyPaging(PAGE_FRAMES));
  const [pos, setPos] = useState(0);
  const [pending, setPending] = useState(false);
  const [flash, setFlash] = useState<{ slot: number; hit: boolean; k: number } | null>(null);
  const [tries, setTries] = useState(0);
  const [hints, setHints] = useState(false);
  const lru = useMemo(() => simulatePaging(refs, PAGE_FRAMES, "lru"), [refs]);
  const fifo = useMemo(() => simulatePaging(refs, PAGE_FRAMES, "fifo"), [refs]);
  const opt = useMemo(() => simulatePaging(refs, PAGE_FRAMES, "opt"), [refs]);
  const done = pos >= refs.length;
  const won = done && s.faults <= lru.faults;
  useSolveWhen(won, onSolve, solved);
  const lruSoFar = lru.steps.slice(0, pos).filter((x) => !x.hit).length;

  const finish = (st: PagingState) => {
    if (st.faults <= lru.faults) {
      if (solved) sfx("unlock");
    } else {
      sfx("fail");
      setTries((x) => x + 1);
    }
  };
  const advance = (untilFault: boolean) => {
    let st = s;
    let p = pos;
    let last: { slot: number; hit: boolean } | null = null;
    while (p < refs.length) {
      if (needsVictim(st, refs[p])) {
        setPending(true);
        sfx("fail");
        break;
      }
      const r = pageAccess(st, refs[p], p);
      st = r.state;
      last = { slot: r.slot, hit: r.hit };
      p++;
      if (!untilFault || !r.hit) break;
    }
    if (last) {
      sfx(last.hit ? "pass" : "connect");
      setFlash({ ...last, k: p });
    }
    setS(st);
    setPos(p);
    if (p >= refs.length) finish(st);
  };
  const evict = (slot: number) => {
    if (!pending) return;
    const r = pageAccess(s, refs[pos], pos, slot);
    sfx("off");
    setFlash({ slot, hit: false, k: pos + 1 });
    setS(r.state);
    setPending(false);
    setPos(pos + 1);
    if (pos + 1 >= refs.length) finish(r.state);
  };
  const restart = () => {
    setS(emptyPaging(PAGE_FRAMES));
    setPos(0);
    setPending(false);
    setFlash(null);
  };
  const nextMarks = new Set(
    s.frames.map((p) => (p === null ? -1 : nextUse(refs, pending ? pos + 1 : pos, p))),
  );
  const results = [
    { name: t(T("You", "Você", "Toi")), n: s.faults, me: true },
    { name: "OPT", n: opt.faults },
    { name: "LRU", n: lru.faults },
    { name: "FIFO", n: fifo.faults },
  ];
  return (
    <div className="forge-w">
      <Goal
        text={T(
          `Only ${PAGE_FRAMES} frames of memory. Run the program; when memory is full, you pick which page to throw out. Finish with ≤ ${lru.faults} page faults (as good as LRU).`,
          `Só ${PAGE_FRAMES} quadros de memória. Rode o programa; quando a memória enche, você escolhe qual página sai. Termine com ≤ ${lru.faults} faltas de página (tão bom quanto o LRU).`,
          `Seulement ${PAGE_FRAMES} cadres. Quand la mémoire est pleine, tu choisis la page à jeter. Termine avec ≤ ${lru.faults} défauts (aussi bien que LRU).`,
        )}
        done={solved}
        sub={`${t(T("your faults", "suas faltas", "tes défauts"))} ${s.faults} · ${t(T("LRU at this point", "LRU neste ponto", "LRU à ce stade"))} ${lruSoFar}`}
      />
      <div className="mem-refs">
        {refs.map((p, i) => (
          <span
            key={i}
            className={`mem-ref forge-p${p}${i === pos ? " now" : ""}${i < pos ? " past" : ""}`}
          >
            {p}
            {hints && !done && nextMarks.has(i) && <i className="mem-ref-next" />}
          </span>
        ))}
      </div>
      <div className="mem-pframes">
        {s.frames.map((p, slot) => {
          const nu = p === null ? Infinity : nextUse(refs, pos + 1, p);
          return (
            <button
              key={flash && flash.slot === slot ? `f${flash.k}` : `s${slot}`}
              className={`mem-pframe${p === null ? " empty" : ` forge-p${p}`}${pending ? " pick" : ""}${flash && flash.slot === slot ? (flash.hit ? " hit" : " miss") : ""}`}
              onClick={() => evict(slot)}
              disabled={!pending}
            >
              <small>
                {t(T("frame", "quadro", "cadre"))} {slot}
              </small>
              <b>{p ?? "·"}</b>
              {p !== null && (
                <span className="mem-pmeta">
                  {t(T("used", "usada", "utilisée"))} t={s.lastUse[slot]}
                  {hints && pending && (
                    <>
                      {" "}
                      · {t(T("next", "próx.", "proch."))} {nu === Infinity ? "∞" : `t=${nu}`}
                    </>
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {pending ? (
        <p className="mem-why miss">
          ⚠{" "}
          {t(
            T(
              `Page fault! Page ${refs[pos]} is needed and memory is full. Tap a frame to evict its page.`,
              `Falta de página! A página ${refs[pos]} é necessária e a memória está cheia. Toque num quadro para expulsar a página dele.`,
              `Défaut de page ! La page ${refs[pos]} est requise et la mémoire est pleine. Touche un cadre pour évincer sa page.`,
            ),
          )}
        </p>
      ) : !done ? (
        <div className="w-row">
          <button className="btn primary mem-tall" onClick={() => advance(false)}>
            {t(T("Next reference", "Próxima referência", "Référence suivante"))} ▸
          </button>
          <button className="btn mem-tall" onClick={() => advance(true)}>
            ⏩ {t(T("Until next fault", "Até a próxima falta", "Jusqu’au prochain défaut"))}
          </button>
        </div>
      ) : (
        <div className="w-col">
          <div className="mem-bars">
            {results.map((r) => (
              <div key={r.name} className={`mem-bar-row${r.me ? " forge-me" : ""}`}>
                <span>{r.name}</span>
                <div className="mem-bar">
                  <i
                    className={`${true && `${(r.n / refs.length) * 100}%` != null ? " forge-layout-width" : ""}`}
                    style={
                      {
                        "--forge-layout-width": layoutLength(`${(r.n / refs.length) * 100}%`),
                      } as CSSProperties
                    }
                  />
                </div>
                <b className="mono">{r.n}</b>
              </div>
            ))}
          </div>
          <div className="w-row">
            <span className={won ? "good" : "bad-text"}>
              {won
                ? s.faults <= opt.faults
                  ? t(
                      T(
                        "Perfect — you matched OPT, the best anyone can do (it needs to see the future!).",
                        "Perfeito — você igualou o OPT, o melhor possível (ele precisa ver o futuro!).",
                        "Parfait — tu égales OPT, le meilleur possible (il voit le futur !).",
                      ),
                    )
                  : t(
                      T(
                        "You matched LRU! Can you reach OPT? Evict the page needed furthest in the future.",
                        "Você igualou o LRU! Consegue chegar ao OPT? Expulse a página que será usada mais tarde.",
                        "Tu égales LRU ! Et OPT ? Évince la page utilisée le plus tard.",
                      ),
                    )
                : t(
                    T(
                      "Too many faults. Look ahead in the list: which page in memory is needed last?",
                      "Faltas demais. Olhe a lista adiante: qual página na memória será usada por último?",
                      "Trop de défauts. Regarde la suite : quelle page sera utilisée en dernier ?",
                    ),
                  )}
            </span>
            <button className="btn mem-tall" onClick={restart}>
              ↻ {t(T("Play again", "Jogar de novo", "Rejouer"))}
            </button>
          </div>
        </div>
      )}
      {tries > 0 && !hints && (
        <button className="btn ghost sm" onClick={() => setHints(true)}>
          💡{" "}
          {t(
            T(
              "Show when each page is needed next",
              "Mostrar quando cada página será usada de novo",
              "Montrer le prochain usage de chaque page",
            ),
          )}
        </button>
      )}
    </div>
  );
}

/* ---------- TLB ---------- */

function VmTlb({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [cleared, setCleared] = useState(0);
  const [entries, setEntries] = useState(1);
  const [pageBits, setPageBits] = useState(8);
  const run = useMemo(
    () => (round === 0 ? tlbR1(entries) : tlbR2(pageBits)),
    [round, entries, pageBits],
  );
  const target = round === 0 ? TLB_R1_TARGET : TLB_R2_TARGET;
  const meets = run.hitRate >= target;
  const exact = round === 0 ? entries === TLB_R1_MIN : pageBits === TLB_R2_MIN;
  const passed = meets && exact;
  useEffect(() => {
    if (passed && cleared === round) {
      setCleared(round + 1);
      if (round === 0) sfx("unlock");
    }
  }, [passed, cleared, round]);
  useSolveWhen(cleared >= 2, onSolve, solved);
  const vpns = round === 0 ? TLB_R1 : TLB_R2_ADDRS.map((a) => a >> pageBits);
  const finalTlb = run.steps.length ? run.steps[run.steps.length - 1].sets[0] : [];
  const cost = 1 + (1 - run.hitRate) * TLB_WALK;
  const animKey = `${round}-${entries}-${pageBits}`;
  const pageName = (b: number) => (b >= 10 ? `${1 << (b - 10)} KB` : `${1 << b} B`);
  return (
    <div className="forge-w">
      <Goal
        text={
          round === 0
            ? T(
                `Each TLB entry costs chip space. Find the SMALLEST TLB that gets ≥ ${pct(TLB_R1_TARGET)} hits for this program.`,
                `Cada entrada da TLB custa espaço no chip. Ache a MENOR TLB que chega a ≥ ${pct(TLB_R1_TARGET)} de acertos neste programa.`,
                `Chaque entrée de TLB coûte de la place. Trouve la PLUS PETITE TLB qui atteint ≥ ${pct(TLB_R1_TARGET)} de succès.`,
              )
            : T(
                `Now the TLB is stuck at ${TLB_R2_ENTRIES} entries and the program sweeps a 4 KB array. Bigger pages waste memory, so find the SMALLEST page size that gets ≥ ${pct(TLB_R2_TARGET)} hits.`,
                `Agora a TLB tem só ${TLB_R2_ENTRIES} entradas e o programa percorre um vetor de 4 KB. Páginas maiores desperdiçam memória: ache o MENOR tamanho de página com ≥ ${pct(TLB_R2_TARGET)} de acertos.`,
                `La TLB a ${TLB_R2_ENTRIES} entrées et le programme parcourt un tableau de 4 Ko. Les grandes pages gaspillent : trouve la PLUS PETITE taille avec ≥ ${pct(TLB_R2_TARGET)}.`,
              )
        }
        done={solved}
        sub={<RoundDots n={2} cleared={cleared} round={round} />}
      />
      <div className="w-row">
        {round === 0 ? (
          <Slider
            label={t(T("TLB entries", "Entradas da TLB", "Entrées TLB"))}
            value={entries}
            min={1}
            max={TLB_R1_MAX}
            onChange={(v) => (sfx("tick"), setEntries(v))}
          />
        ) : (
          <Seg
            label={t(T("Page size", "Tamanho da página", "Taille de page"))}
            value={pageBits}
            options={TLB_PAGE_BITS.map((b) => ({ v: b, label: pageName(b) }))}
            onChange={setPageBits}
          />
        )}
      </div>
      <div className="w-split">
        <div className="w-col">
          <span className="mem-label">
            {t(
              T(
                "Pages the program touches (VPN), in order",
                "Páginas que o programa toca (VPN), em ordem",
                "Pages touchées (VPN), dans l’ordre",
              ),
            )}
          </span>
          <TraceStrip
            compact={round === 1}
            animKey={animKey}
            items={run.steps.map((s, i) => ({
              label: vpns[i].toString(16).toUpperCase(),
              hit: s.hit,
            }))}
            pos={run.steps.length}
          />
        </div>
        <div className="w-col forge-layout-max-width-320px">
          <span className="mem-label">TLB ({round === 0 ? entries : TLB_R2_ENTRIES})</span>
          <div className="mem-tlb">
            {finalTlb.map((l, i) => (
              <span key={`${animKey}-${i}`} className={l.valid ? "" : "empty"}>
                {l.valid ? (
                  <>
                    VPN {l.tag.toString(16).toUpperCase()} <em>→ PPN</em>
                  </>
                ) : (
                  "—"
                )}
              </span>
            ))}
          </div>
          <HitMeter
            rate={run.hitRate}
            target={target}
            label={`${t(T("TLB hit rate", "acertos na TLB", "succès TLB"))} ${pct(run.hitRate)}`}
          />
          <div className="formula mem-amat">
            {t(T("cost", "custo", "coût"))} = 1 + {(1 - run.hitRate).toFixed(2)} × {TLB_WALK} ={" "}
            <b>{cost.toFixed(1)}</b>
          </div>
        </div>
      </div>
      <div className="w-row">
        {passed ? (
          <span className="good">
            {round === 0
              ? t(
                  T(
                    `${entries} entries: one per page in the loop. One fewer and LRU keeps evicting the page needed next.`,
                    `${entries} entradas: uma por página do laço. Com uma a menos, o LRU fica expulsando a página que vem a seguir.`,
                    `${entries} entrées : une par page de la boucle. Une de moins et LRU évince la page suivante.`,
                  ),
                )
              : t(
                  T(
                    `TLB reach = ${TLB_R2_ENTRIES} × ${pageName(pageBits)}. Bigger pages cover more memory with the same entries.`,
                    `Alcance da TLB = ${TLB_R2_ENTRIES} × ${pageName(pageBits)}. Páginas maiores cobrem mais memória com as mesmas entradas.`,
                    `Portée TLB = ${TLB_R2_ENTRIES} × ${pageName(pageBits)}. De plus grandes pages couvrent plus.`,
                  ),
                )}
          </span>
        ) : meets ? (
          <span className="meh">
            {t(
              T(
                "That works… but can you go smaller?",
                "Isso funciona… mas dá para ser menor?",
                "Ça marche… mais peux-tu faire plus petit ?",
              ),
            )}
          </span>
        ) : (
          <span className="bad-text">
            {t(
              T(
                `${pct(run.hitRate)}: too many page-table walks.`,
                `${pct(run.hitRate)}: buscas demais na tabela de páginas.`,
                `${pct(run.hitRate)} : trop de parcours de table.`,
              ),
            )}
          </span>
        )}
        {cleared > 0 && round === 0 && (
          <button className="btn go mem-tall" onClick={() => setRound(1)}>
            {t(T("Next round →", "Próxima rodada →", "Manche suivante →"))}
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- Isolation & protection ---------- */

const FRAME_OWNER: { who: string; c: number; name: Text }[] = [
  { who: "OS", c: 5, name: T("OS code", "código do SO", "code de l’OS") },
  { who: "OS", c: 5, name: T("🔑 OS secrets", "🔑 segredos do SO", "🔑 secrets de l’OS") },
  { who: "A", c: 1, name: T("A code", "código de A", "code de A") },
  { who: "A", c: 1, name: T("A data", "dados de A", "données de A") },
  { who: "", c: 0, name: T("free", "livre", "libre") },
  { who: "B", c: 2, name: T("B code", "código de B", "code de B") },
  { who: "B", c: 2, name: T("B data", "dados de B", "données de B") },
  { who: "", c: 0, name: T("free", "livre", "libre") },
];

function VmProtect({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [perms, setPerms] = useState<PermTables>(allOpen);
  const pl = usePlayer(PROT_ACCESSES.length, 420);
  const { reset } = pl;
  const results = useMemo(() => PROT_ACCESSES.map((a) => protOutcome(perms, a)), [perms]);
  const allGood = results.every((r) => r.correct);
  const won = pl.done && allGood;
  useSolveWhen(won, onSolve, solved);
  useEffect(() => {
    if (pl.done && !allGood) sfx("fail");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pl.done]);
  useEffect(() => {
    if (pl.pos === 0) return;
    const r = results[pl.pos - 1];
    sfx(r.verdict === "ok" ? "tick" : "off");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pl.pos]);
  const flip = (p: Proc, vpn: number, bit: keyof Perm) => {
    sfx(perms[p][vpn][bit] ? "off" : "on");
    setPerms({ ...perms, [p]: perms[p].map((e, j) => (j === vpn ? { ...e, [bit]: !e[bit] } : e)) });
    reset();
  };
  const cur = pl.pos > 0 ? PROT_ACCESSES[pl.pos - 1] : null;
  const curR = pl.pos > 0 ? results[pl.pos - 1] : null;
  const verdictText = (v: Verdict) =>
    v === "ok"
      ? t(T("allowed", "permitido", "autorisé"))
      : v === "invalid"
        ? t(T("blocked: V=0", "bloqueado: V=0", "bloqué : V=0"))
        : v === "kernel"
          ? t(T("blocked: OS only (U=0)", "bloqueado: só SO (U=0)", "bloqué : OS seul (U=0)"))
          : t(
              T(
                "blocked: read-only (W=0)",
                "bloqueado: só leitura (W=0)",
                "bloqué : lecture seule (W=0)",
              ),
            );
  const bitHelp: Record<keyof Perm, Text> = {
    v: T(
      "V valid: the mapping exists",
      "V válido: o mapeamento existe",
      "V valide : la correspondance existe",
    ),
    w: T("W writable", "W gravável", "W modifiable"),
    u: T(
      "U user: normal programs may touch it (else OS only)",
      "U usuário: programas normais podem usar (senão só o SO)",
      "U utilisateur : les programmes peuvent y toucher (sinon OS seul)",
    ),
  };
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Programs A and B share one memory. Set the protection bits so every honest access works and every 😈 one is blocked. Then run.",
          "Os programas A e B dividem uma memória. Ajuste os bits de proteção para todo acesso honesto funcionar e todo 😈 ser bloqueado. Depois rode.",
          "Les programmes A et B partagent une mémoire. Règle les bits de protection : tout accès honnête passe, tout 😈 est bloqué. Puis lance.",
        )}
        done={solved}
        sub={(["v", "w", "u"] as const).map((b) => t(bitHelp[b])).join(" · ")}
      />
      <div className="mem-prot">
        {(["A", "B"] as const).map((p) => (
          <div key={p} className={`mem-ptab mem-c${p === "A" ? 1 : 2}b`}>
            <b className="mem-ptab-title">
              {t(T("Page table of", "Tabela de páginas de", "Table des pages de"))} {p}
            </b>
            {PROT_PPN[p].map((ppn, vpn) => (
              <div
                key={vpn}
                className={`mem-prow${cur && cur.proc === p && cur.va >> 8 === vpn ? (curR!.verdict === "ok" ? " ok" : " no") : ""}`}
              >
                <span className="mono">
                  0x{vpn}xx →{" "}
                  <span className={`mem-c${FRAME_OWNER[ppn].c}`}>
                    {t(T("frame", "quadro", "cadre"))} {ppn}
                  </span>
                </span>
                <div className="mem-bits">
                  {(["v", "w", "u"] as const).map((bit) => (
                    <button
                      key={bit}
                      className={`mem-pbit${perms[p][vpn][bit] ? " on" : ""}`}
                      onClick={() => flip(p, vpn, bit)}
                      title={t(bitHelp[bit])}
                    >
                      {bit.toUpperCase()}={perms[p][vpn][bit] ? 1 : 0}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="mem-frames">
        {FRAME_OWNER.map((f, i) => (
          <div
            key={i}
            className={`mem-frame own mem-c${f.c}b${cur && curR && curR.pa >> 8 === i ? (curR.verdict === "ok" ? " touch-ok" : " touch-no") : ""}`}
          >
            <small className="mono">{i}</small>
            <b>{t(f.name)}</b>
          </div>
        ))}
      </div>
      <PlayerBar pl={pl} />
      <div className="mem-acc">
        {PROT_ACCESSES.map((a, i) => {
          const r = results[i];
          const shown = i < pl.pos;
          return (
            <div
              key={i}
              className={`mem-acc-row${shown ? (r.correct ? " forge-right" : " wrongr") : ""}${i === pl.pos - 1 ? " cur" : ""}`}
            >
              <span className="mem-acc-who">{a.evil ? "😈" : "🙂"}</span>
              <span className={`mem-acc-proc mem-c${a.proc === "A" ? 1 : 2}`}>
                {a.proc}
                {a.mode === "kernel" ? " ⚙OS" : ""}
              </span>
              <span className="mono mem-acc-op">
                {a.op === "r" ? t(T("read", "lê", "lit")) : t(T("write", "escreve", "écrit"))}{" "}
                <VAHex va={a.va} />
              </span>
              <span className="mem-acc-what">{t(a.what)}</span>
              <span className="mem-acc-res">
                {shown ? (
                  <>
                    {r.verdict === "ok" ? `✓ → ${hex(r.pa)}` : `⛔ ${verdictText(r.verdict)}`}
                    {!r.correct && <b className="bad-text"> ✗</b>}
                  </>
                ) : (
                  <span className="mem-dim">…</span>
                )}
              </span>
            </div>
          );
        })}
      </div>
      {pl.done && (
        <span className={allGood ? "good" : "bad-text"}>
          {allGood
            ? t(
                T(
                  "Safe! Notice A and B both wrote to 0x120 but landed in different frames: each program lives in its own world.",
                  "Seguro! Repare que A e B escreveram em 0x120 mas caíram em quadros diferentes: cada programa vive no seu próprio mundo.",
                  "Sûr ! A et B ont écrit à 0x120 mais dans des cadres différents : chacun vit dans son monde.",
                ),
              )
            : t(
                T(
                  `${results.filter((r) => !r.correct).length} wrong. Red rows: an attack got through, or an honest access was blocked.`,
                  `${results.filter((r) => !r.correct).length} erradas. Linhas vermelhas: um ataque passou, ou um acesso honesto foi bloqueado.`,
                  `${results.filter((r) => !r.correct).length} erreurs. Lignes rouges : une attaque est passée, ou un accès honnête bloqué.`,
                ),
              )}
        </span>
      )}
    </div>
  );
}

/* =====================================================================
 * Content
 * ===================================================================== */

export const content: TopicContent[] = [
  {
    id: "memory",
    sections: [
      {
        id: "pyramid",
        title: { en: "The memory pyramid", pt: "A pirâmide de memória" },
        simple: {
          en: "Small memories are fast and big memories are slow, so computers stack them like a pyramid. Keep what you use most at the top, right next to the processor, and push rarely used things to the bottom.",
          pt: "Memórias pequenas são rápidas e memórias grandes são lentas, então o computador as empilha como uma pirâmide. Deixe no topo, coladinho no processador, o que você mais usa, e empurre para baixo o que quase nunca usa.",
        },
        deeper: {
          en: "Registers (~0.3 ns), SRAM caches (~1–10 ns), DRAM (~50–100 ns) and flash or disk (10⁴–10⁷ ns) span about seven orders of magnitude in latency, while cost per bit falls just as steeply. Total time is Σ uses × latency over where each access is served, so if the frequent accesses are served at the top, the average approaches the top's speed while capacity approaches the bottom's. Deciding what lives where is done by the compiler (register allocation), the hardware (caches) and the OS (paging).",
          pt: "Registradores (~0,3 ns), caches SRAM (~1–10 ns), DRAM (~50–100 ns) e flash ou disco (10⁴–10⁷ ns) cobrem cerca de sete ordens de grandeza de latência, enquanto o custo por bit cai na mesma proporção. O tempo total é Σ usos × latência de onde cada acesso é atendido; se os acessos frequentes são atendidos no topo, a média se aproxima da velocidade do topo e a capacidade se aproxima da base. Quem decide o que mora onde é o compilador (alocação de registradores), o hardware (caches) e o SO (paginação).",
        },
        widget: "mem-pyramid",
      },
      {
        id: "locality",
        title: { en: "Locality: predicting the future", pt: "Localidade: prevendo o futuro" },
        simple: {
          en: "Programs are predictable. What you just used, you will probably use again soon (temporal locality), and what sits right next to it you will probably use next (spatial locality). A cache bets on both: it keeps recent data and brings whole neighbourhoods at once.",
          pt: "Programas são previsíveis. O que você acabou de usar, provavelmente vai usar de novo logo (localidade temporal), e o que está do lado provavelmente é o próximo (localidade espacial). O cache aposta nas duas: guarda dados recentes e traz vizinhanças inteiras de uma vez.",
        },
        deeper: {
          en: "Temporal locality: an address referenced now is likely to be referenced again soon (loop counters, stack frames). Spatial locality: references cluster in the address space (instruction streams, array sweeps, struct fields). Caches exploit the first by keeping recently used blocks, usually with LRU-like replacement, and the second by moving multi-word blocks. The working set, the set of distinct blocks touched in a time window, tells you how large a cache must be before the miss rate falls sharply.",
          pt: "Localidade temporal: um endereço usado agora tende a ser usado de novo em breve (contadores de laço, quadros de pilha). Localidade espacial: as referências se agrupam no espaço de endereços (fluxo de instruções, varredura de vetores, campos de structs). Caches exploram a primeira guardando blocos usados recentemente, em geral com substituição tipo LRU, e a segunda transferindo blocos de várias palavras. O conjunto de trabalho, os blocos distintos tocados numa janela de tempo, diz o tamanho que o cache precisa ter para a taxa de falhas cair bruscamente.",
        },
        widget: "mem-locality",
      },
      {
        id: "direct",
        title: { en: "A direct-mapped cache", pt: "Um cache de mapeamento direto" },
        simple: {
          en: "Each address has exactly one parking spot in the cache, chosen by a few of its bits (the index). The remaining bits (the tag) are written on the spot, so later we can check whether what's parked there is really ours. Big blocks bring neighbours for free, but each miss takes longer.",
          pt: "Cada endereço tem exatamente uma vaga no cache, escolhida por alguns dos seus bits (o índice). Os bits que sobram (a tag) ficam anotados na vaga, para depois conferirmos se o que está estacionado ali é mesmo nosso. Blocos grandes trazem os vizinhos de graça, mas cada falha demora mais.",
        },
        deeper: {
          en: "With 2ᵏ lines of 2ᵇ bytes, an address splits into offset (low b bits), index (next k bits) and tag (the rest). A lookup reads the indexed line and compares its stored tag and valid bit with the address tag: a match is a hit. At fixed capacity, larger blocks exploit spatial locality but mean fewer lines (more conflicts) and a larger miss penalty. The figure of merit is AMAT = hit time + miss rate × miss penalty; for example, 1 + 0.05 × 28 = 2.4 cycles.",
          pt: "Com 2ᵏ linhas de 2ᵇ bytes, o endereço se divide em deslocamento (b bits baixos), índice (os k seguintes) e tag (o resto). A busca lê a linha indexada e compara a tag guardada e o bit de validade com a tag do endereço: se bater, é acerto. Com capacidade fixa, blocos maiores exploram a localidade espacial, mas significam menos linhas (mais conflitos) e maior penalidade de falha. A métrica é AMAT = tempo de acerto + taxa de falha × penalidade; por exemplo, 1 + 0,05 × 28 = 2,4 ciclos.",
        },
        widget: "mem-cache",
      },
      {
        id: "assoc",
        title: { en: "Conflicts, ways and eviction", pt: "Conflitos, vias e expulsão" },
        simple: {
          en: "In a direct-mapped cache, two busy addresses can fight over the same spot and keep kicking each other out, even while the rest of the cache sits empty. Giving each address 2 or 4 possible spots ends the fight, but now someone must decide who leaves when a set is full.",
          pt: "Num cache de mapeamento direto, dois endereços muito usados podem brigar pela mesma vaga e ficar se expulsando, mesmo com o resto do cache vazio. Dar a cada endereço 2 ou 4 vagas possíveis acaba com a briga, mas agora alguém precisa decidir quem sai quando o conjunto enche.",
        },
        deeper: {
          en: "Misses are compulsory (first touch), capacity (the working set exceeds the cache) or conflict (too many live blocks map to one set). An N-way set-associative cache compares N tags in parallel per set, removing most conflict misses at the cost of comparators, a wider mux and replacement state. LRU suits temporal locality but drops to 0% on a cyclic sweep just larger than a set, where random replacement does better. FIFO is cheaper to build but can evict a hot block simply because it arrived first.",
          pt: "Falhas são compulsórias (primeiro toque), de capacidade (o conjunto de trabalho não cabe) ou de conflito (blocos vivos demais caem no mesmo conjunto). Um cache associativo de N vias compara N tags em paralelo por conjunto, eliminando a maioria das falhas de conflito ao custo de comparadores, um mux maior e estado de substituição. O LRU combina com a localidade temporal, mas cai a 0% numa varredura cíclica pouco maior que o conjunto, onde a substituição aleatória vai melhor. O FIFO é mais barato de construir, mas pode expulsar um bloco quente só porque ele chegou primeiro.",
        },
        widget: "mem-assoc",
      },
      {
        id: "write",
        title: { en: "Write-through vs write-back", pt: "Write-through vs write-back" },
        simple: {
          en: "When the processor changes data, the cache can update main memory every single time (write-through), or just mark its own copy as 'dirty' and send it back only when it's kicked out (write-back). Write-back saves trips when the same data changes many times.",
          pt: "Quando o processador muda um dado, o cache pode atualizar a memória principal toda vez (write-through), ou só marcar sua cópia como 'suja' e devolvê-la quando for expulsa (write-back). O write-back economiza viagens quando o mesmo dado muda muitas vezes.",
        },
        deeper: {
          en: "Write-through keeps memory always up to date at the cost of one memory write per store, usually hidden behind a write buffer. Write-back sets a dirty bit on a store and writes the whole block only on eviction or flush, so traffic scales with dirty blocks evicted rather than with stores. That is far less for repeated stores, but more when each block is written only once, because whole blocks travel. Most CPUs use write-back with write-allocate in L1 and L2; the price is extra complexity for coherence and I/O.",
          pt: "O write-through mantém a memória sempre atualizada ao custo de uma escrita na memória por store, em geral escondida por um buffer de escrita. O write-back liga um bit de sujo no store e escreve o bloco inteiro só na expulsão ou descarga, então o tráfego depende dos blocos sujos expulsos, não do número de stores. Isso é muito menos para escritas repetidas, mas é mais quando cada bloco é escrito uma só vez, porque viajam blocos inteiros. A maioria das CPUs usa write-back com write-allocate nos níveis L1 e L2; o preço é complexidade extra para coerência e E/S.",
        },
        widget: "mem-write",
      },
    ],
    widgets: {
      "mem-pyramid": MemPyramid,
      "mem-locality": MemLocality,
      "mem-cache": MemCache,
      "mem-assoc": MemAssoc,
      "mem-write": MemWrite,
    },
  },
  {
    id: "vm",
    sections: [
      {
        id: "mmu",
        title: { en: "Be the MMU", pt: "Seja a MMU" },
        simple: {
          en: "Every program uses make-believe addresses. A little translator in the processor, the MMU, looks up the page number in a table to find where that page really lives, and keeps the position inside the page unchanged. If the page isn't in memory, that's a page fault, and the operating system fetches it from disk.",
          pt: "Todo programa usa endereços de faz de conta. Um pequeno tradutor no processador, a MMU, procura o número da página numa tabela para descobrir onde a página mora de verdade, e mantém igual a posição dentro da página. Se a página não está na memória, é uma falta de página, e o sistema operacional a busca no disco.",
        },
        deeper: {
          en: "With 2ᵖ-byte pages, a virtual address splits into a virtual page number VPN = VA >> p and an offset = VA mod 2ᵖ. The page table maps VPN → (resident bit, physical page number, protection bits), and PA = PPN · 2ᵖ + offset. A non-resident entry raises a page fault: the OS picks a frame, reads the page from secondary storage, updates the entry and re-executes the faulting instruction, invisibly to the program. This is demand paging, and it lets the virtual address space be larger than physical memory.",
          pt: "Com páginas de 2ᵖ bytes, o endereço virtual se divide em número de página virtual VPN = VA >> p e deslocamento = VA mod 2ᵖ. A tabela de páginas mapeia VPN → (bit de residência, número da página física, bits de proteção), e PA = PPN · 2ᵖ + deslocamento. Uma entrada não residente gera falta de página: o SO escolhe um quadro, lê a página do armazenamento secundário, atualiza a entrada e reexecuta a instrução, sem o programa perceber. Isso é paginação sob demanda, e permite que o espaço virtual seja maior que a memória física.",
        },
        widget: "vm-mmu",
      },
      {
        id: "replace",
        title: { en: "Who gets evicted?", pt: "Quem é expulso?" },
        simple: {
          en: "Memory has only a few frames. When a new page arrives and all of them are full, one page has to leave. The best choice is the page you won't need for the longest time, but the computer can't see the future, so it guesses from the past: throw out the page used longest ago (LRU).",
          pt: "A memória tem poucos quadros. Quando chega uma página nova e todos estão cheios, alguma página precisa sair. A melhor escolha é a página que você vai demorar mais para usar, mas o computador não vê o futuro, então ele chuta pelo passado: expulsa a página usada há mais tempo (LRU).",
        },
        deeper: {
          en: "Belady's OPT evicts the page whose next use is farthest away. It minimises faults but needs future knowledge, so it serves as a lower bound. LRU approximates OPT by assuming the recent past predicts the near future. FIFO ignores usage and can even show Belady's anomaly, where more frames cause more faults. Real kernels approximate LRU with hardware reference bits (the clock algorithm), and since a fault costs around 10⁶ cycles, every avoided fault matters.",
          pt: "O OPT de Belady expulsa a página cujo próximo uso está mais longe. Ele minimiza as faltas mas precisa conhecer o futuro, então serve de limite inferior. O LRU aproxima o OPT supondo que o passado recente prevê o futuro próximo. O FIFO ignora o uso e pode até sofrer a anomalia de Belady, em que mais quadros causam mais faltas. Núcleos reais aproximam o LRU com bits de referência do hardware (o algoritmo do relógio), e como uma falta custa cerca de 10⁶ ciclos, cada falta evitada conta.",
        },
        widget: "vm-replace",
      },
      {
        id: "tlb",
        title: { en: "The TLB: a cache for translations", pt: "A TLB: um cache de traduções" },
        simple: {
          en: "Looking up the page table on every memory access would double the work. So the processor keeps a tiny notebook, the TLB, with the most recent translations. Programs reuse the same few pages, so the notebook almost always has the answer.",
          pt: "Consultar a tabela de páginas a cada acesso à memória dobraria o trabalho. Então o processador guarda um caderninho, a TLB, com as traduções mais recentes. Os programas reusam as mesmas poucas páginas, então o caderninho quase sempre tem a resposta.",
        },
        deeper: {
          en: "A TLB is a small, usually fully associative cache of page-table entries tagged by VPN. Average translation cost ≈ t_TLB + miss rate × t_walk, where a multi-level page-table walk costs several memory accesses. TLB reach = entries × page size: once the program's page working set exceeds the reach, misses soar. Huge pages extend the reach without adding entries, at the price of internal fragmentation and coarser protection.",
          pt: "Uma TLB é um cache pequeno, em geral totalmente associativo, de entradas da tabela de páginas marcadas pelo VPN. Custo médio de tradução ≈ t_TLB + taxa de falha × t_busca, em que percorrer uma tabela multinível custa vários acessos à memória. Alcance da TLB = entradas × tamanho da página: quando o conjunto de páginas do programa passa do alcance, as falhas disparam. Páginas enormes aumentam o alcance sem mais entradas, ao custo de fragmentação interna e proteção menos fina.",
        },
        widget: "vm-tlb",
      },
      {
        id: "protect",
        title: { en: "Isolation: your memory is yours", pt: "Isolamento: sua memória é sua" },
        simple: {
          en: "Two programs can both use address 0x120 and never see each other's data, because each has its own page table pointing to different real memory. Extra bits in each entry say whether a page may be written, or touched only by the operating system, so a buggy or evil program gets stopped.",
          pt: "Dois programas podem usar o endereço 0x120 e nunca ver os dados um do outro, porque cada um tem sua própria tabela de páginas apontando para memória real diferente. Bits extras em cada entrada dizem se a página pode ser escrita, ou se só o sistema operacional pode mexer nela, e assim um programa com bug ou malicioso é barrado.",
        },
        deeper: {
          en: "Each process has its own page table, and the OS swaps the page-table base register on every context switch, so identical virtual addresses map to disjoint frames: a process cannot even name another's memory. Permission bits in each PTE (valid, writable, user-accessible, executable) are checked by the MMU on every access, and a violation traps to the OS. Sharing is deliberate, by mapping the same frame in two tables (shared libraries, read-only code). Only supervisor mode may change page tables, which is what makes this isolation enforceable.",
          pt: "Cada processo tem sua própria tabela de páginas, e o SO troca o registrador base da tabela a cada troca de contexto; assim, endereços virtuais iguais caem em quadros disjuntos e um processo nem consegue nomear a memória de outro. Bits de permissão em cada PTE (válido, gravável, acessível ao usuário, executável) são checados pela MMU em todo acesso, e uma violação gera uma exceção para o SO. Compartilhar é uma escolha deliberada, mapeando o mesmo quadro em duas tabelas (bibliotecas compartilhadas, código só de leitura). Só o modo supervisor pode alterar as tabelas, e é isso que torna o isolamento garantido.",
        },
        widget: "vm-protect",
      },
    ],
    widgets: { "vm-mmu": VmMmu, "vm-replace": VmReplace, "vm-tlb": VmTlb, "vm-protect": VmProtect },
  },
];
