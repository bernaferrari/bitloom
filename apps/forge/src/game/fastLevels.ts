import type { Level } from "./levels";
import { mealy, moore, type Ins } from "./seq";

/**
 * Chapter 8 — Making it fast (6.004 L07, L14, L15). Your CPU works; now make it quick.
 * The adder and pipeline levels are scored on delay (the critical path), not gates:
 *   carry lookahead  → beat the ripple adder's carry chain
 *   pipelining       → registers cut a long path, so the clock can tick faster
 *   a cache          → hits vs misses in a tiny direct-mapped cache
 *   a branch predictor → a 2-bit saturating counter (a state machine)
 */

/* ---------- Carry lookahead ---------- */

/** Carry out of A + B + C0, 4 bits. */
const carryOut = (a: number, b: number, c0: number) => ((a + b + c0) >> 4) & 1;

/* ---------- Pipelines ---------- */

const PIPE_TICKS: Ins[] = [
  { A: 3, B: 4, C: 1 },
  { A: 9, B: 2, C: 7 },
  { A: 15, B: 15, C: 15 },
  { A: 1, B: 0, C: 2 },
  { A: 6, B: 6, C: 6 },
  { A: 12, B: 5, C: 9 },
  { A: 0, B: 0, C: 0 },
  { A: 7, B: 1, C: 4 },
];
const sum3 = (s: Ins) => (s.A! + s.B! + s.C!) & 15;

const PIPE2_TICKS: Ins[] = [
  { A: 1, B: 2, C: 3, D: 4 },
  { A: 9, B: 9, C: 1, D: 0 },
  { A: 15, B: 1, C: 15, D: 1 },
  { A: 4, B: 4, C: 4, D: 4 },
  { A: 0, B: 7, C: 2, D: 11 },
  { A: 8, B: 0, C: 8, D: 3 },
  { A: 5, B: 6, C: 7, D: 8 },
  { A: 2, B: 2, C: 2, D: 1 },
  { A: 0, B: 0, C: 0, D: 0 },
];
const ZERO4: Ins = { A: 0, B: 0, C: 0, D: 0 };
const sum4 = (s: Ins) => (s.A! + s.B! + s.C! + s.D!) & 15;

/* ---------- Cache ---------- */

/** A loop over four words, a conflict between 0 and 8 (same line, different tag), then a few strays. */
export const CACHE_TRACE = [0, 1, 2, 3, 0, 1, 2, 3, 8, 0, 8, 9, 1, 13, 14, 15, 12, 13, 2, 3];

interface Line {
  v: number;
  tag: number;
}
const lineOf = (a: number) => a & 3;
const tagOf = (a: number) => a >> 2;
const hits = (lines: Line[], a: number) => (lines[lineOf(a)]!.v && lines[lineOf(a)]!.tag === tagOf(a) ? 1 : 0);

/** How many accesses of the trace hit, for the story. */
export const CACHE_HITS = (() => {
  const lines: Line[] = Array.from({ length: 4 }, () => ({ v: 0, tag: 0 }));
  let n = 0;
  for (const a of CACHE_TRACE) {
    n += hits(lines, a);
    lines[lineOf(a)] = { v: 1, tag: tagOf(a) };
  }
  return n;
})();

/* ---------- Branch prediction ---------- */

/** A loop branch (taken, taken, taken, then falls through) run three times, then a branch that flips. */
export const BRANCH_TRACE = [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 0, 1, 1];

/** The 2-bit saturating counter: 0–1 predict "not taken", 2–3 predict "taken". */
export const nextCounter = (c: number, taken: number) => (taken ? Math.min(3, c + 1) : Math.max(0, c - 1));

export const FAST_LEVELS: Record<string, Omit<Level, "id">> = {
  carry4: {
    chapter: 6,
    title: { en: "Skip the line" },
    story: {
      en: "Your ripple adder is slow: each column waits for the carry from the one before. Output only C4, the carry out of A + B + C0, as FAST as you can. A column Generates a carry when both bits are 1 and Propagates one when either is 1. This level is scored on delay, not gates.",
    },
    inputs: [{ label: "A", bits: 4 }, { label: "B", bits: 4 }, { label: "C0" }],
    outputs: [{ label: "C4" }],
    allowed: ["and", "or", "xor", "not", "nand", "split", "merge", "const"],
    chips: ["full", "majority", "addc4"],
    fn: ([a, b, c0]) => [carryOut(a!, b!, c0!)],
    score: "delay",
    par: 3,
    unlock: { name: "Lookahead carry", glyph: "LAC", color: "#fef08a" },
  },
  cla4: {
    chapter: 6,
    title: { en: "Carry lookahead" },
    story: {
      en: "Now the whole sum. S = A + B, with the carry out on C. Work out every carry straight from the G and P signals, so no column waits for its neighbour. Your ripple adder from Full Adder chips takes about 12 gate delays; lookahead gets it down to 4.",
    },
    inputs: [{ label: "A", bits: 4 }, { label: "B", bits: 4 }],
    outputs: [{ label: "S", bits: 4 }, { label: "C" }],
    allowed: ["and", "or", "xor", "not", "nand", "split", "merge", "const"],
    chips: ["full", "addc4", "carry4"],
    fn: ([a, b]) => [(a! + b!) & 15, (a! + b!) >> 4],
    score: "delay",
    par: 4,
    unlock: { name: "Fast adder", glyph: "CLA", color: "#fde047" },
  },
  pipe: {
    chapter: 6,
    title: { en: "Cut the path" },
    story: {
      en: "Y = A + B + C takes two adders in a row, so the clock must wait for both. Add registers so each tick has only one adder to wait for. The answer may come out one tick later: right after each rising edge, Y shows the sum of the numbers that were there at that edge. Scored on the clock period.",
    },
    inputs: [{ label: "A", bits: 4 }, { label: "B", bits: 4 }, { label: "C", bits: 4 }, { label: "CLK" }],
    outputs: [{ label: "Y", bits: 4 }],
    allowed: ["add", "reg", "split", "merge", "const"],
    chips: [],
    steps: moore<Ins>({ A: 0, B: 0, C: 0 }, PIPE_TICKS, (_s, i) => ({ ...i }), (s) => ({ Y: sum3(s) })),
    score: "delay",
    par: 2,
  },
  pipe2: {
    chapter: 6,
    title: { en: "A deeper pipeline" },
    story: {
      en: "Y = A + B + C + D, three adders deep. Now the answer comes out two ticks late, so you get two rows of registers. Every path from an input to Y must pass the same number of registers, or numbers from different ticks get mixed up. Scored on the clock period.",
    },
    inputs: [{ label: "A", bits: 4 }, { label: "B", bits: 4 }, { label: "C", bits: 4 }, { label: "D", bits: 4 }, { label: "CLK" }],
    outputs: [{ label: "Y", bits: 4 }],
    allowed: ["add", "reg", "split", "merge", "const"],
    chips: [],
    steps: moore<[Ins, Ins]>([ZERO4, ZERO4], PIPE2_TICKS, ([s1], i) => [{ ...i }, s1], ([, s2]) => ({ Y: sum4(s2) })),
    score: "delay",
    par: 2,
  },
  cache: {
    chapter: 6,
    title: { en: "A tiny cache" },
    story: {
      en: `Main memory is slow, so the CPU keeps recent addresses in a cache. Each tick the CPU asks for ADDR (4 bits). Its low 2 bits pick one of 4 lines; the high 2 bits are the tag. HIT = 1 when that line is filled and holds the same tag. At the rising edge the line keeps this address's tag. This trace hits ${CACHE_HITS} times out of ${CACHE_TRACE.length}.`,
    },
    inputs: [{ label: "ADDR", bits: 4 }, { label: "CLK" }],
    outputs: [{ label: "HIT" }],
    allowed: ["ram", "reg", "cmp", "and", "or", "not", "xor", "mux", "decoder", "split", "merge", "const"],
    chips: [],
    steps: mealy<Line[]>(
      Array.from({ length: 4 }, () => ({ v: 0, tag: 0 })),
      CACHE_TRACE.map((ADDR) => ({ ADDR })),
      (lines, { ADDR }) => lines.map((l, i) => (i === lineOf(ADDR!) ? { v: 1, tag: tagOf(ADDR!) } : l)),
      (lines, { ADDR }) => ({ HIT: hits(lines, ADDR!) }),
    ),
    par: 1,
    unlock: { name: "Cache", glyph: "$", color: "#a78bfa" },
  },
  predict: {
    chapter: 6,
    title: { en: "Guess the branch" },
    story: {
      en: "A fast CPU guesses which way a branch goes before it knows. Keep a 2-bit counter from 0 to 3: each tick, T = 1 (the branch was taken) counts up and T = 0 counts down, but never past 3 or below 0. Predict P = 1 when the counter is 2 or 3. One surprise can't change its mind; two can. It starts at 0.",
    },
    inputs: [{ label: "T" }, { label: "CLK" }],
    outputs: [{ label: "P" }],
    allowed: ["dff", "nand"],
    chips: ["not", "and", "or", "xor", "majority"],
    steps: moore(
      0,
      BRANCH_TRACE.map((T) => ({ T })),
      (c, { T }) => nextCounter(c, T!),
      (c) => ({ P: c >= 2 ? 1 : 0 }),
    ),
    par: 12,
    unlock: { name: "Predictor", glyph: "BP", color: "#fb7185" },
  },
};
