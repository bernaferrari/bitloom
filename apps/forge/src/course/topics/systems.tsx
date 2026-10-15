import { layoutLength } from "../../layoutStyle";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Goal, Slider, T, useSolveWhen, useTx, type WidgetProps } from "../kit";
import type { TopicContent } from "../content";
import type { Text } from "../../i18n";
import { sfx } from "../../ui/sound";
import "./systems.css";

/* =====================================================================
 * PURE LOGIC — Turing machines
 * ===================================================================== */

export type Move = "L" | "S" | "R";
export interface Rule {
  /** symbol to write */
  w: string;
  /** head move */
  m: Move;
  /** next state */
  n: string;
}
export type Table = Record<string, Rule>;
export const BLANK = "_";
export const rk = (state: string, sym: string) => `${state}|${sym}`;

/** Parse a compact rule list: "A,0:1RA A,_:_SH" (state,read:write move next). */
export function rules(spec: string): Table {
  const t: Table = {};
  for (const item of spec.trim().split(/\s+/)) {
    const [lhs, rhs] = item.split(":") as [string, string];
    const [s, c] = lhs.split(",") as [string, string];
    t[rk(s, c)] = { w: rhs[0]!, m: rhs[1] as Move, n: rhs.slice(2) };
  }
  return t;
}

export interface TMConfig {
  tape: Record<number, string>;
  head: number;
  state: string;
  steps: number;
  /** cell written by the last step (for the flash animation) */
  wrote?: number;
}
export type TMStatus = "running" | "halt" | "accept" | "reject" | "stuck";

export function tmInit(input: string, state = "A"): TMConfig {
  const tape: Record<number, string> = {};
  [...input].forEach((c, i) => {
    if (c !== BLANK) tape[i] = c;
  });
  return { tape, head: 0, state, steps: 0 };
}
export const tmRead = (c: TMConfig, i = c.head) => c.tape[i] ?? BLANK;

export function tmStatus(c: TMConfig): TMStatus {
  switch (c.state) {
    case "H":
      return "halt";
    case "Y":
      return "accept";
    case "N":
      return "reject";
    case "!":
      return "stuck";
    default:
      return "running";
  }
}

export function tmStep(table: Table, c: TMConfig): TMConfig {
  if (tmStatus(c) !== "running") return c;
  const r = table[rk(c.state, tmRead(c))];
  if (!r) return { ...c, state: "!" };
  const tape = { ...c.tape };
  if (r.w === BLANK) delete tape[c.head];
  else tape[c.head] = r.w;
  return {
    tape,
    head: c.head + (r.m === "L" ? -1 : r.m === "R" ? 1 : 0),
    state: r.n,
    steps: c.steps + 1,
    wrote: c.head,
  };
}

export function tmRun(table: Table, input: string, start = "A", max = 2000): TMConfig {
  let c = tmInit(input, start);
  while (tmStatus(c) === "running" && c.steps < max) c = tmStep(table, c);
  return c;
}

/** The non-blank stretch of tape, blanks inside shown as "_". */
export function tmOutput(c: TMConfig): string {
  const ks = Object.keys(c.tape).map(Number);
  if (!ks.length) return "";
  const lo = Math.min(...ks);
  const hi = Math.max(...ks);
  let s = "";
  for (let i = lo; i <= hi; i++) s += c.tape[i] ?? BLANK;
  return s;
}

export interface TMTest {
  input: string;
  /** expected tape after halting in H */
  out?: string;
  /** expected verdict (Y = accept, N = reject) */
  accept?: boolean;
}
export interface TMChallenge {
  goal: Text;
  hint: Text;
  start?: string;
  states: string[];
  symbols: string[];
  halts: string[];
  init: Table;
  tests: TMTest[];
}
export interface TMResult {
  pass: boolean;
  got: string;
}
export const TM_LIMIT = 300;

export function tmJudge(test: TMTest, c: TMConfig): TMResult {
  const st = tmStatus(c);
  if (st === "running") return { pass: false, got: "∞" };
  if (test.accept !== undefined)
    return {
      pass: st === (test.accept ? "accept" : "reject"),
      got: st === "accept" ? "YES" : st === "reject" ? "NO" : st.toUpperCase(),
    };
  const out = tmOutput(c);
  return {
    pass: st === "halt" && out === test.out,
    got: st === "halt" ? out || "␣" : st.toUpperCase(),
  };
}
export const tmCheck = (ch: TMChallenge, table: Table, test: TMTest) =>
  tmJudge(test, tmRun(table, test.input, ch.start, TM_LIMIT));

export const TM_FLIP: TMChallenge = {
  goal: T(
    "Program the machine: flip every bit (0↔1), then HALT.",
    "Programe a máquina: inverta todos os bits (0↔1) e depois PARE.",
    "Programme la machine : inverse chaque bit (0↔1), puis ARRÊT.",
  ),
  hint: T(
    "Tap a rule to change what the machine writes, where it moves, and which state it goes to.",
    "Toque numa regra para mudar o que a máquina escreve, para onde anda e para qual estado vai.",
    "Touche une règle pour changer ce que la machine écrit, où elle va et son état suivant.",
  ),
  states: ["A"],
  symbols: ["0", "1", BLANK],
  halts: ["H"],
  init: rules("A,0:0RA A,1:1RA A,_:_SH"),
  tests: [
    { input: "1011", out: "0100" },
    { input: "000", out: "111" },
    { input: "1", out: "0" },
    { input: "110010", out: "001101" },
  ],
};
export const TM_FLIP_SOLUTION = rules("A,0:1RA A,1:0RA A,_:_SH");

export const TM_INC: TMChallenge = {
  goal: T(
    "Make the machine add 1 to a binary number. State A already walks to the end — teach state B to carry.",
    "Faça a máquina somar 1 a um número binário. O estado A já anda até o fim — ensine o estado B a fazer o 'vai-um'.",
    "Fais ajouter 1 à un nombre binaire. L’état A va déjà au bout — apprends la retenue à l’état B.",
  ),
  hint: T(
    "Adding 1 by hand: from the right, every 1 becomes 0 and you keep going left; the first 0 (or blank) becomes 1 and you stop.",
    "Somando 1 à mão: da direita, cada 1 vira 0 e você continua à esquerda; o primeiro 0 (ou vazio) vira 1 e você para.",
    "À la main : depuis la droite, chaque 1 devient 0 et on continue à gauche ; le premier 0 (ou vide) devient 1 et on s’arrête.",
  ),
  states: ["A", "B"],
  symbols: ["0", "1", BLANK],
  halts: ["H"],
  init: rules("A,0:0RA A,1:1RA A,_:_LB B,0:0SH B,1:1SH B,_:_SH"),
  tests: [
    { input: "1011", out: "1100" },
    { input: "100", out: "101" },
    { input: "111", out: "1000" },
    { input: "0", out: "1" },
  ],
};
export const TM_INC_SOLUTION = rules("A,0:0RA A,1:1RA A,_:_LB B,0:1SH B,1:0LB B,_:1SH");

export const TM_PARITY: TMChallenge = {
  goal: T(
    "Build a judge: answer YES if the tape has an even number of 1s, NO if odd.",
    "Monte um juiz: responda SIM se a fita tem uma quantidade par de 1s, NÃO se ímpar.",
    "Construis un juge : OUI si la bande a un nombre pair de 1, NON sinon.",
  ),
  hint: T(
    "Let state A mean “even so far” and state B mean “odd so far”. Which symbol should make you switch?",
    "Deixe o estado A significar “par até aqui” e o B “ímpar até aqui”. Qual símbolo deve fazer você trocar?",
    "Que A veuille dire « pair jusqu’ici » et B « impair jusqu’ici ». Quel symbole doit te faire changer ?",
  ),
  states: ["A", "B"],
  symbols: ["0", "1", BLANK],
  halts: ["Y", "N"],
  init: rules("A,0:0RA A,1:1RA A,_:_SY B,0:0RA B,1:1RA B,_:_SY"),
  tests: [
    { input: "11", accept: true },
    { input: "1", accept: false },
    { input: "101", accept: true },
    { input: "111", accept: false },
    { input: "0110", accept: true },
    { input: "1000", accept: false },
  ],
};
export const TM_PARITY_SOLUTION = rules("A,0:0RA A,1:1RB A,_:_SY B,0:0RB B,1:1RA B,_:_SN");

/* ---- FSM vs TM: aⁿbⁿ ---- */

/** An 8-state FSM doing its best at aⁿbⁿ: it can count a's only up to 3. */
export const FSM_STATES = ["a0", "a1", "a2", "a3", "b2", "b1", "b0", "x"];
export function fsmNext(s: string, c: string): string {
  if (s === "x") return "x";
  const k = Number(s[1]);
  if (s[0] === "a") return c === "a" ? `a${Math.min(k + 1, 3)}` : k === 0 ? "x" : `b${k - 1}`;
  return c === "b" && k > 0 ? `b${k - 1}` : "x";
}
export const fsmRun = (str: string) => [...str].reduce(fsmNext, "a0");
export const fsmAccepts = (str: string) => {
  const s = fsmRun(str);
  return s === "a0" || s === "b0";
};
export const isAnBn = (str: string) => {
  const n = str.length / 2;
  return str.length % 2 === 0 && str === "a".repeat(n) + "b".repeat(n);
};
/** Cross off one a (X) and one b (Y) per pass; accept when only Ys remain. */
export const ANBN_TM = rules(
  "S,a:XRP S,b:bSN S,X:XSN S,Y:YRC S,_:_SY " +
    "P,a:aRP P,b:YLQ P,X:XSN P,Y:YRP P,_:_SN " +
    "Q,a:aLQ Q,b:bSN Q,X:XRS Q,Y:YLQ Q,_:_SN " +
    "C,a:aSN C,b:bSN C,X:XSN C,Y:YRC C,_:_SY",
);

/* ---- Halting ---- */

export interface HaltMachine {
  table: Table;
  states: string[];
  halts: boolean;
}
export const HALT_MACHINES: HaltMachine[] = [
  { table: rules("A,_:1RB A,1:1LB B,_:1LA B,1:1RH"), states: ["A", "B"], halts: true },
  { table: rules("A,_:1RB A,1:1RB B,_:_LA B,1:1LA"), states: ["A", "B"], halts: false },
  {
    table: rules("A,_:1RB A,1:1LB B,_:1LA B,1:_LC C,_:1RH C,1:1LD D,_:1RD D,1:_RA"),
    states: ["A", "B", "C", "D"],
    halts: true,
  },
  { table: rules("A,_:1RA A,1:1RA"), states: ["A"], halts: false },
];

/* =====================================================================
 * PURE LOGIC — operating system
 * ===================================================================== */

/** Timer quantum trade-off: q = slice, n = processes, s = switch cost (ms). */
export function quantumStats(q: number, n: number, s: number) {
  return { overhead: s / (q + s), wait: (n - 1) * (q + s) };
}

export const REGS = ["PC", "SP", "R1", "R2"] as const;
export type Reg = (typeof REGS)[number];
export type Regs = Record<Reg, number>;
export type Proc = "A" | "B";
export interface CtxState {
  cpu: Regs;
  pcb: Record<Proc, Partial<Regs>>;
}
export function ctxSave(s: CtxState, who: Proc, r: Reg): CtxState {
  const pcb = { ...s.pcb };
  pcb[who] = { ...s.pcb[who], [r]: s.cpu[r] };
  return { ...s, pcb };
}
export function ctxLoad(s: CtxState, who: Proc, r: Reg): CtxState {
  const v = s.pcb[who][r];
  if (v === undefined) return s;
  return { ...s, cpu: { ...s.cpu, [r]: v } };
}
export const ctxDone = (s: CtxState, from: Proc, to: Proc, fromVals: Regs, toVals: Regs) =>
  REGS.every((r) => s.pcb[from][r] === fromVals[r] && s.cpu[r] === toVals[r]);
/** Registers of the outgoing process whose value now exists nowhere. */
export const ctxLost = (s: CtxState, from: Proc, fromVals: Regs) =>
  REGS.filter((r) => s.cpu[r] !== fromVals[r] && s.pcb[from][r] !== fromVals[r]);

export const CTX_A: Regs = { PC: 0x1a4, SP: 0x7f0, R1: 42, R2: 7 };
export const CTX_B_OLD: Regs = { PC: 0x388, SP: 0xbf0, R1: 5, R2: 300 };
export const CTX_B_NEW: Regs = { PC: 0x3a0, SP: 0xbe8, R1: 6, R2: 301 };
export const CTX_ROUNDS: { from: Proc; to: Proc; fromVals: Regs; toVals: Regs; start: CtxState }[] =
  [
    {
      from: "A",
      to: "B",
      fromVals: CTX_A,
      toVals: CTX_B_OLD,
      start: { cpu: CTX_A, pcb: { A: {}, B: CTX_B_OLD } },
    },
    {
      from: "B",
      to: "A",
      fromVals: CTX_B_NEW,
      toVals: CTX_A,
      start: { cpu: CTX_B_NEW, pcb: { A: CTX_A, B: CTX_B_OLD } },
    },
  ];

/* ---- Scheduler ---- */

export type Pid = "K" | "J" | "B";
export const SCHED_TICKS = 12;
export const SCHED_KEYS = [1, 4, 5, 9];
export const SCHED_JOB = 8;
export interface Sched {
  t: number;
  served: number;
  jobLeft: number;
  timeline: Pid[];
  lat: number[];
}
export const schedInit = (): Sched => ({
  t: 0,
  served: 0,
  jobLeft: SCHED_JOB,
  timeline: [],
  lat: [],
});
export const schedPending = (s: Sched) => SCHED_KEYS.filter((a) => a <= s.t).length - s.served;
export function schedRunnable(s: Sched): Pid[] {
  const r: Pid[] = [];
  if (schedPending(s) > 0) r.push("K");
  if (s.jobLeft > 0) r.push("J");
  r.push("B");
  return r;
}
export function schedStep(s: Sched, p: Pid): Sched {
  if (s.t >= SCHED_TICKS || !schedRunnable(s).includes(p)) return s;
  const n: Sched = { ...s, t: s.t + 1, timeline: [...s.timeline, p] };
  if (p === "K") {
    n.lat = [...s.lat, s.t - SCHED_KEYS[s.served]!];
    n.served = s.served + 1;
  }
  if (p === "J") n.jobLeft = s.jobLeft - 1;
  return n;
}
/** Keypresses answered (or still waiting) more than 1 tick after they arrived. */
export const schedMissed = (s: Sched) =>
  s.lat.filter((l) => l > 1).length + SCHED_KEYS.slice(s.served).filter((a) => s.t >= a + 2).length;
export type Policy = "fifo" | "rr" | "prio";
export function schedPolicy(policy: Policy, s: Sched): Pid {
  const r = schedRunnable(s);
  const order: Pid[] = policy === "fifo" ? ["J", "K", "B"] : ["K", "J", "B"];
  if (policy === "rr") {
    const last = s.timeline[s.timeline.length - 1];
    const start = last ? (order.indexOf(last) + 1) % 3 : 0;
    for (let k = 0; k < 3; k++) {
      const p = order[(start + k) % 3]!;
      if (r.includes(p)) return p;
    }
  }
  return order.find((p) => r.includes(p))!;
}
export function schedRun(policy: Policy): Sched {
  let s = schedInit();
  while (s.t < SCHED_TICKS) s = schedStep(s, schedPolicy(policy, s));
  return s;
}
export const schedOk = (s: Sched) => ({ echo: schedMissed(s) === 0, job: s.jobLeft === 0 });

/* ---- User / kernel gate ---- */

export interface GateCard {
  op: string;
  what: Text;
  why: Text;
  mode: "user" | "kernel";
  kind: "normal" | "privileged" | "svc";
}
export const gateVerdict = (c: GateCard): "run" | "trap" =>
  c.kind === "svc" || (c.kind === "privileged" && c.mode === "user") ? "trap" : "run";

/* =====================================================================
 * PURE LOGIC — threads, interleavings, semaphores
 * ===================================================================== */

export type Op =
  | { k: "LD"; v: string }
  | { k: "ADD"; n: number }
  | { k: "ST"; v: string }
  | { k: "WAIT"; s: string }
  | { k: "SIGNAL"; s: string }
  | { k: "WORK"; label: string }
  | { k: "PUT1" }
  | { k: "PUT2" }
  | { k: "GET1" }
  | { k: "GET2" };
export interface Thread {
  name: string;
  ops: Op[];
}
export interface World {
  pc: number[];
  reg: number[];
  mem: Record<string, number>;
  sem: Record<string, number>;
  buf: number[];
  error?: string;
}
export const makeWorld = (
  n: number,
  mem: Record<string, number>,
  sem: Record<string, number> = {},
  bufSize = 0,
): World => ({
  pc: Array(n).fill(0),
  reg: Array(n).fill(0),
  mem: { ...mem },
  sem: { ...sem },
  buf: Array(bufSize).fill(0),
});
export function canStep(th: Thread[], w: World, i: number): boolean {
  if (w.error) return false;
  const op = th[i]!.ops[w.pc[i]!];
  if (!op) return false;
  return op.k !== "WAIT" || (w.sem[op.s] ?? 0) > 0;
}
export const enabled = (th: Thread[], w: World) =>
  th.map((_, i) => i).filter((i) => canStep(th, w, i));
export const allDone = (th: Thread[], w: World) => th.every((t, i) => w.pc[i]! >= t.ops.length);
export const deadlocked = (th: Thread[], w: World) =>
  !w.error && !allDone(th, w) && enabled(th, w).length === 0;

export function stepWorld(th: Thread[], w: World, i: number): World {
  if (!canStep(th, w, i)) return w;
  const op = th[i]!.ops[w.pc[i]!]!;
  const n: World = {
    pc: [...w.pc],
    reg: [...w.reg],
    mem: { ...w.mem },
    sem: { ...w.sem },
    buf: [...w.buf],
  };
  n.pc[i] = w.pc[i]! + 1;
  const N = Math.max(1, w.buf.length);
  const r = w.reg[i]!;
  switch (op.k) {
    case "LD":
      n.reg[i] = w.mem[op.v] ?? 0;
      break;
    case "ADD":
      n.reg[i] = r + op.n;
      break;
    case "ST":
      n.mem[op.v] = r;
      break;
    case "WAIT":
      n.sem[op.s] = (w.sem[op.s] ?? 0) - 1;
      break;
    case "SIGNAL":
      n.sem[op.s] = (w.sem[op.s] ?? 0) + 1;
      break;
    case "WORK":
      break;
    case "PUT1":
      n.reg[i] = w.mem.in ?? 0;
      break;
    case "PUT2":
      if (w.buf[r]) n.error = "overwrite";
      n.buf[r] = i + 1;
      n.mem.in = (r + 1) % N;
      break;
    case "GET1":
      n.reg[i] = w.mem.out ?? 0;
      break;
    case "GET2":
      if (!w.buf[r]) n.error = "empty";
      n.buf[r] = 0;
      n.mem.out = (r + 1) % N;
      break;
  }
  return n;
}

const worldKey = (w: World) =>
  `${w.pc.join(",")}|${w.reg.join(",")}|${JSON.stringify(w.mem)}|${JSON.stringify(w.sem)}|${w.buf.join(",")}|${w.error ?? ""}`;

export interface Exploration {
  /** number of complete schedules (orders of steps) */
  paths: number;
  /** outcome → number of schedules leading to it ("deadlock", "!overwrite", …) */
  counts: Record<string, number>;
  /** outcome → one schedule (list of thread indices) producing it */
  examples: Record<string, number[]>;
  maxBuf: number;
  states: number;
}

/** Exhaustively explore every interleaving (memoised on the global state). */
export function explore(
  th: Thread[],
  init: World,
  outcome: (w: World) => string = (w) => JSON.stringify(w.mem),
): Exploration {
  const memo = new Map<string, Record<string, number>>();
  const examples: Record<string, number[]> = {};
  const trace: number[] = [];
  let maxBuf = 0;
  const leaf = (k: string) => {
    examples[k] ??= [...trace];
    return { [k]: 1 };
  };
  const visit = (w: World): Record<string, number> => {
    const key = worldKey(w);
    const hit = memo.get(key);
    if (hit) return hit;
    maxBuf = Math.max(maxBuf, w.buf.filter(Boolean).length);
    let out: Record<string, number>;
    if (w.error) out = leaf(`!${w.error}`);
    else if (allDone(th, w)) out = leaf(outcome(w));
    else {
      const en = enabled(th, w);
      if (!en.length) out = leaf("deadlock");
      else {
        out = {};
        for (const i of en) {
          trace.push(i);
          const sub = visit(stepWorld(th, w, i));
          trace.pop();
          for (const k in sub) out[k] = (out[k] ?? 0) + sub[k]!;
        }
      }
    }
    memo.set(key, out);
    return out;
  };
  const counts = visit(init);
  return {
    counts,
    examples,
    paths: Object.values(counts).reduce((a, b) => a + b, 0),
    maxBuf,
    states: memo.size,
  };
}

/** Replay a schedule; returns the world after each step and the op each step ran. */
export function replay(th: Thread[], init: World, trace: number[]) {
  const worlds = [init];
  const steps: { i: number; op: Op }[] = [];
  let w = init;
  for (const i of trace) {
    const op = th[i]!.ops[w.pc[i]!];
    if (!op || !canStep(th, w, i)) break;
    steps.push({ i, op });
    w = stepWorld(th, w, i);
    worlds.push(w);
  }
  return { worlds, steps };
}

/* ---- The scenarios ---- */

export const raceThreads = (aOps?: Op[], bOps?: Op[]): Thread[] => [
  {
    name: "Ana",
    ops: aOps ?? [
      { k: "LD", v: "bal" },
      { k: "ADD", n: 10 },
      { k: "ST", v: "bal" },
    ],
  },
  {
    name: "Kofi",
    ops: bOps ?? [
      { k: "LD", v: "bal" },
      { k: "ADD", n: 20 },
      { k: "ST", v: "bal" },
    ],
  },
];
export const raceWorld = (m = 0) => makeWorld(2, { bal: 100 }, { m });
export const balOutcome = (w: World) => String(w.mem.bal);

export type Slot = null | "W" | "S";
/** Insert WAIT/SIGNAL(m) into the gaps of a base program (slots.length = ops.length + 1). */
export function withSlots(base: Op[], slots: Slot[]): Op[] {
  const out: Op[] = [];
  slots.forEach((s, k) => {
    if (s === "W") out.push({ k: "WAIT", s: "m" });
    if (s === "S") out.push({ k: "SIGNAL", s: "m" });
    if (k < base.length) out.push(base[k]!);
  });
  return out;
}

export const lockProg = (first: string, second: string, label: string): Op[] => [
  { k: "WAIT", s: first },
  { k: "WAIT", s: second },
  { k: "WORK", label },
  { k: "SIGNAL", s: second },
  { k: "SIGNAL", s: first },
];
export const lockThreads = (swapA: boolean, swapK: boolean): Thread[] => [
  { name: "Ana→Kofi", ops: swapA ? lockProg("k", "a", "move 10") : lockProg("a", "k", "move 10") },
  { name: "Kofi→Ana", ops: swapK ? lockProg("a", "k", "move 5") : lockProg("k", "a", "move 5") },
];
export const lockWorld = () => makeWorld(2, {}, { a: 1, k: 1 });

const PROD_ITEM: Op[] = [
  { k: "WAIT", s: "spaces" },
  { k: "WAIT", s: "mutex" },
  { k: "PUT1" },
  { k: "PUT2" },
  { k: "SIGNAL", s: "mutex" },
  { k: "SIGNAL", s: "items" },
];
const CONS_ITEM: Op[] = [
  { k: "WAIT", s: "items" },
  { k: "WAIT", s: "mutex" },
  { k: "GET1" },
  { k: "GET2" },
  { k: "SIGNAL", s: "mutex" },
  { k: "SIGNAL", s: "spaces" },
];
export const BUF_THREADS: Thread[] = [
  { name: "P1", ops: [...PROD_ITEM, ...PROD_ITEM] },
  { name: "P2", ops: [...PROD_ITEM, ...PROD_ITEM] },
  { name: "C", ops: [...CONS_ITEM, ...CONS_ITEM, ...CONS_ITEM, ...CONS_ITEM] },
];
export const BUF_SIZE = 2;
export const bufWorld = (spaces: number, items: number, mutex: number) =>
  makeWorld(3, { in: 0, out: 0 }, { spaces, items, mutex }, BUF_SIZE);
export function bufCheck(spaces: number, items: number, mutex: number) {
  const ex = explore(BUF_THREADS, bufWorld(spaces, items, mutex), () => "ok");
  return {
    ex,
    overwrite: !ex.counts["!overwrite"],
    empty: !ex.counts["!empty"],
    deadlock: !ex.counts.deadlock,
    full: ex.maxBuf === BUF_SIZE,
  };
}

/* =====================================================================
 * SHARED UI
 * ===================================================================== */

const disp = (s: string) => (s === BLANK ? "␣" : s);
const ARROW: Record<Move, string> = { L: "←", S: "•", R: "→" };
const HALT_TEXT: Record<string, Text> = {
  H: T("HALT", "PARE", "ARRÊT"),
  Y: T("YES", "SIM", "OUI"),
  N: T("NO", "NÃO", "NON"),
  "!": T("STUCK", "TRAVOU", "BLOQUÉ"),
};
const hex = (v: number) => `0x${v.toString(16).toUpperCase()}`;
const fmtBig = (n: number) =>
  n >= 1e9 ? n.toExponential(2).replace("e+", "×10^") : Math.round(n).toLocaleString();

function useStateLabel() {
  const t = useTx();
  return (s: string) => (HALT_TEXT[s] ? t(HALT_TEXT[s]!) : s);
}

/** A sliding tape: the head stays in the middle while the tape glides under it. */
function TapeView({ cfg, small }: { cfg: TMConfig; small?: boolean }) {
  const label = useStateLabel();
  const cw = small ? 30 : 44;
  const span = small ? 7 : 9;
  const cells: ReactNode[] = [];
  for (let i = cfg.head - span; i <= cfg.head + span; i++) {
    const v = tmRead(cfg, i);
    cells.push(
      <div
        key={i}
        className={`${`sys-cell${v === BLANK ? " blank" : ""}${v === "1" ? " one" : ""}${i === cfg.wrote ? " just" : ""}`}${true && i * cw != null ? " forge-layout-left" : ""}`}
        style={{ "--forge-layout-left": layoutLength(i * cw) } as CSSProperties}
      >
        {disp(v)}
      </div>,
    );
  }
  return (
    <div className={`sys-tape${small ? " sm" : ""}`}>
      <div
        className={`sys-strip${true && `translateX(${-(cfg.head * cw + cw / 2)}px)` != null ? " forge-layout-transform" : ""}`}
        style={
          {
            "--forge-layout-transform": `translateX(${-(cfg.head * cw + cw / 2)}px)`,
          } as CSSProperties
        }
      >
        {cells}
      </div>
      <div className="sys-headbox" data-st={cfg.state}>
        <span>{label(cfg.state)}</span>
      </div>
    </div>
  );
}

function TraceChips({
  th,
  init,
  trace,
  upTo,
}: {
  th: Thread[];
  init: World;
  trace: number[];
  upTo?: number;
}) {
  const { steps } = useMemo(() => replay(th, init, trace), [th, init, trace]);
  return (
    <div className="sys-trace">
      {steps.map((s, k) => (
        <span
          key={k}
          className={`sys-tchip t${s.i}${upTo !== undefined && k >= upTo ? " dim" : ""}`}
        >
          <b>{th[s.i]!.name}</b> {opText(s.op)}
        </span>
      ))}
    </div>
  );
}

function opText(op: Op): string {
  switch (op.k) {
    case "LD":
      return `LD ${op.v === "bal" ? "balance" : op.v} → R`;
    case "ADD":
      return `ADD R + ${op.n} → R`;
    case "ST":
      return `ST R → ${op.v === "bal" ? "balance" : op.v}`;
    case "WAIT":
      return `WAIT(${op.s})`;
    case "SIGNAL":
      return `SIGNAL(${op.s})`;
    case "WORK":
      return op.label;
    case "PUT1":
      return "R ← in";
    case "PUT2":
      return "buf[R] ← item";
    case "GET1":
      return "R ← out";
    case "GET2":
      return "take buf[R]";
  }
}

function Stepper({
  label,
  value,
  set,
  min = 0,
  max = 3,
}: {
  label: ReactNode;
  value: number;
  set: (v: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <div className="sys-stepper">
      <span>{label}</span>
      <div>
        <button
          className="sys-stepbtn"
          disabled={value <= min}
          onClick={() => {
            sfx("click");
            set(value - 1);
          }}
        >
          −
        </button>
        <b>{value}</b>
        <button
          className="sys-stepbtn"
          disabled={value >= max}
          onClick={() => {
            sfx("click");
            set(value + 1);
          }}
        >
          +
        </button>
      </div>
    </div>
  );
}

/** Advance a multi-round widget a moment after the current round is met. */
function useRoundAdvance(
  done: boolean,
  round: number,
  total: number,
  next: () => void,
  delay = 900,
) {
  useEffect(() => {
    if (!done || round >= total) return;
    const id = setTimeout(() => {
      sfx("pass");
      next();
    }, delay);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, round]);
}

/* =====================================================================
 * MODELS OF COMPUTATION — widgets
 * ===================================================================== */

function TMGame({ ch, onSolve, solved }: WidgetProps & { ch: TMChallenge }) {
  const t = useTx();
  const label = useStateLabel();
  const [table, setTable] = useState<Table>(() => ({ ...ch.init }));
  const [ix, setIx] = useState(0);
  const [cfg, setCfg] = useState(() => tmInit(ch.tests[0]!.input, ch.start));
  const [running, setRunning] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [res, setRes] = useState<(TMResult | null)[]>(() => ch.tests.map(() => null));
  const judged = useRef(false);
  const passed = res.filter((r) => r?.pass).length;
  useSolveWhen(passed === ch.tests.length, onSolve, solved);
  const status = tmStatus(cfg);
  const over = status === "running" && cfg.steps >= TM_LIMIT;
  const test = ch.tests[ix]!;

  const load = (i: number) => {
    setIx(i);
    setRunning(false);
    setCfg(tmInit(ch.tests[i]!.input, ch.start));
    judged.current = false;
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setCfg((c) => tmStep(table, c)), 260);
    return () => clearInterval(id);
  }, [running, table]);

  useEffect(() => {
    if (status === "running" && !over) return;
    setRunning(false);
    if (judged.current) return;
    judged.current = true;
    const r = tmJudge(test, cfg);
    setRes((prev) => prev.map((x, k) => (k === ix ? r : x)));
    sfx(r.pass ? "pass" : "fail");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, over]);

  const setRule = (patch: Partial<Rule>) => {
    if (!sel) return;
    sfx("click");
    setTable({ ...table, [sel]: { ...table[sel]!, ...patch } });
    setRes(ch.tests.map(() => null));
    load(ix);
  };
  const checkAll = () => {
    const r = ch.tests.map((tt) => tmCheck(ch, table, tt));
    setRes(r);
    sfx(r.every((x) => x.pass) ? "pass" : "fail");
  };
  const expectText = (tt: TMTest) =>
    tt.out !== undefined ? tt.out : t(HALT_TEXT[tt.accept ? "Y" : "N"]!);
  const curKey = status === "running" ? rk(cfg.state, tmRead(cfg)) : null;
  const selRule = sel ? table[sel] : undefined;
  const nexts = [...ch.states, ...ch.halts];
  const r = res[ix];

  return (
    <div className="forge-w">
      <Goal
        text={ch.goal}
        done={solved}
        sub={`${t(T("tests passed", "testes ok", "tests réussis"))}: ${passed}/${ch.tests.length}`}
      />
      <div className="sys-tests">
        {ch.tests.map((tt, i) => (
          <button
            key={i}
            className={`sys-testchip${i === ix ? " now" : ""}${res[i]?.pass ? " ok" : res[i] ? " bad" : ""}`}
            onClick={() => (sfx("click"), load(i))}
          >
            <span className="mono">{tt.input ? tt.input : "␣"}</span>
            <span className="sys-arrow">→</span>
            <span className="mono">{expectText(tt)}</span>
            {res[i] && <span className="sys-mark">{res[i]!.pass ? "✓" : "✗"}</span>}
          </button>
        ))}
      </div>
      <TapeView cfg={cfg} />
      <div className="w-row center">
        <div className="readout">
          <b data-st={cfg.state} className="sys-stname">
            {label(cfg.state)}
          </b>
          <span>{t(T("state", "estado", "état"))}</span>
        </div>
        <div className="readout">
          <b>{cfg.steps}</b>
          <span>{t(T("steps", "passos", "pas"))}</span>
        </div>
        <div className="w-row">
          <button className="sys-big" onClick={() => (sfx("click"), load(ix))} aria-label="reset">
            ⟲
          </button>
          <button
            className="sys-big"
            disabled={status !== "running" || over || running}
            onClick={() => (sfx("tick"), setCfg((c) => tmStep(table, c)))}
          >
            {t(T("Step", "Passo", "Pas"))} ▸
          </button>
          <button
            className={`sys-big ${running ? "" : "go"}`}
            onClick={() => {
              sfx("click");
              if (running) return setRunning(false);
              if (status !== "running" || over) load(ix);
              setRunning(true);
            }}
          >
            {running
              ? `⏸ ${t(T("Pause", "Pausar", "Pause"))}`
              : `▶ ${t(T("Run", "Rodar", "Lancer"))}`}
          </button>
        </div>
      </div>
      {r && (
        <p className={`sys-verdict ${r.pass ? "good" : "bad-text"}`}>
          {r.pass
            ? `✓ ${t(T("Correct for this tape!", "Certo para esta fita!", "Correct pour cette bande !"))}`
            : r.got === "∞"
              ? `✗ ${t(T("Still going after 300 steps — is it stuck in a loop?", "Ainda rodando após 300 passos — está preso num laço?", "Toujours en marche après 300 pas — une boucle ?"))}`
              : `✗ ${t(T("Expected", "Esperado", "Attendu"))} ${expectText(test)}, ${t(T("got", "obteve", "obtenu"))} ${r.got}`}
        </p>
      )}
      <div
        className={`sys-rules${true && `52px repeat(${ch.symbols.length}, minmax(0, 1fr))` != null ? " forge-layout-grid-template-columns" : ""}`}
        style={
          {
            "--forge-layout-grid-template-columns": `52px repeat(${ch.symbols.length}, minmax(0, 1fr))`,
          } as CSSProperties
        }
      >
        <div className="sys-rh corner">
          <small>{t(T("state", "estado", "état"))}</small>
          <small>{t(T("reads →", "lê →", "lit →"))}</small>
        </div>
        {ch.symbols.map((s) => (
          <div key={s} className="sys-rh">
            {disp(s)}
          </div>
        ))}
        {ch.states.map((st) => [
          <div key={st} className="sys-rh row" data-st={st}>
            {st}
          </div>,
          ...ch.symbols.map((sym) => {
            const k = rk(st, sym);
            const rule = table[k]!;
            return (
              <button
                key={k}
                className={`sys-rule${sel === k ? " sel" : ""}${curKey === k ? " live" : ""}`}
                onClick={() => (sfx("click"), setSel(sel === k ? null : k))}
              >
                <span className="sys-rw">{disp(rule.w)}</span>
                <span className="sys-rm">{ARROW[rule.m]}</span>
                <span className="sys-rn" data-st={rule.n}>
                  {label(rule.n)}
                </span>
              </button>
            );
          }),
        ])}
      </div>
      {selRule && sel ? (
        <div className="sys-editor">
          <div className="sys-edhead">
            {t(T("In state", "No estado", "Dans l’état"))}{" "}
            <b data-st={sel.split("|")[0]}>{sel.split("|")[0]}</b>,{" "}
            {t(T("reading", "lendo", "en lisant"))}{" "}
            <b className="mono">{disp(sel.split("|")[1]!)}</b>:
          </div>
          <div className="sys-edgroup">
            <span>{t(T("write", "escreva", "écris"))}</span>
            {ch.symbols.map((s) => (
              <button
                key={s}
                className={`sys-seg${selRule.w === s ? " on" : ""}`}
                onClick={() => setRule({ w: s })}
              >
                {disp(s)}
              </button>
            ))}
          </div>
          <div className="sys-edgroup">
            <span>{t(T("move", "ande", "bouge"))}</span>
            {(["L", "S", "R"] as Move[]).map((m) => (
              <button
                key={m}
                className={`sys-seg${selRule.m === m ? " on" : ""}`}
                onClick={() => setRule({ m })}
              >
                {ARROW[m]}
              </button>
            ))}
          </div>
          <div className="sys-edgroup">
            <span>{t(T("then go to", "depois vá para", "puis va à"))}</span>
            {nexts.map((n) => (
              <button
                key={n}
                className={`sys-seg wide${selRule.n === n ? " on" : ""}`}
                data-st={n}
                onClick={() => setRule({ n })}
              >
                {label(n)}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="w-note">💡 {t(ch.hint)}</p>
      )}
      <div className="w-row center">
        <button className="btn primary sys-wide" onClick={checkAll}>
          ✓ {t(T("Check all tapes", "Testar todas as fitas", "Tester toutes les bandes"))}
        </button>
      </div>
    </div>
  );
}

const TMFlip = (p: WidgetProps) => <TMGame ch={TM_FLIP} {...p} />;
const TMInc = (p: WidgetProps) => <TMGame ch={TM_INC} {...p} />;
const TMParity = (p: WidgetProps) => <TMGame ch={TM_PARITY} {...p} />;

/* ---- FSM vs TM ---- */

const FSM_LABEL: Record<string, string> = {
  a0: "0a",
  a1: "1a",
  a2: "2a",
  a3: "3+a",
  b2: "−2b",
  b1: "−1b",
  b0: "✓",
  x: "✗",
};

function FsmLamps({ state }: { state: string }) {
  return (
    <div className="sys-lamps">
      {FSM_STATES.map((s) => (
        <div
          key={s}
          className={`sys-lamp${s === state ? " on" : ""}${s === "a0" || s === "b0" ? " acc" : ""}${s === "x" ? " dead" : ""}`}
        >
          {FSM_LABEL[s]}
        </div>
      ))}
    </div>
  );
}

function TMAnBn({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const label = useStateLabel();
  const [round, setRound] = useState(0);
  const [str, setStr] = useState("ab");
  const [picks, setPicks] = useState<number[]>([]);
  const [cfg, setCfg] = useState(() => tmInit("ab", "S"));
  const [running, setRunning] = useState(false);
  const fsmWrong = str.length > 0 && fsmAccepts(str) !== isAnBn(str);
  const pigeon =
    picks.length === 2 &&
    picks[0] !== picks[1] &&
    fsmRun("a".repeat(picks[0]!)) === fsmRun("a".repeat(picks[1]!));
  const st = tmStatus(cfg);
  const tmDone = st !== "running";
  const done =
    round === 0 ? fsmWrong : round === 1 ? pigeon : round === 2 ? tmDone && fsmWrong : false;
  useRoundAdvance(done, round, 3, () => setRound((r) => r + 1), round === 1 ? 2200 : 1100);
  useSolveWhen(round >= 3, onSolve, solved);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setCfg((c) => tmStep(ANBN_TM, c)), 110);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (tmDone && running) {
      setRunning(false);
      sfx(st === "accept" ? "on" : "off");
    }
  }, [tmDone, running, st]);

  const edit = (s: string) => {
    sfx("click");
    setStr(s);
    setRunning(false);
    setCfg(tmInit(s, "S"));
  };
  const yes = t(T("YES", "SIM", "OUI"));
  const no = t(T("NO", "NÃO", "NON"));
  const goals = [
    T(
      "This 8-state machine claims to spot words like aaabbb (n a's then n b's). Type a word that fools it.",
      "Esta máquina de 8 estados diz reconhecer palavras como aaabbb (n a's e depois n b's). Digite uma palavra que a engane.",
      "Cette machine à 8 états prétend reconnaître aaabbb (n a puis n b). Tape un mot qui la trompe.",
    ),
    T(
      "Why did it fail? Tap two different numbers of a's that leave the machine in the same state.",
      "Por que falhou? Toque em duas quantidades diferentes de a's que deixam a máquina no mesmo estado.",
      "Pourquoi ? Touche deux nombres de a différents qui laissent la machine dans le même état.",
    ),
    T(
      "Now give your tricky word to a Turing machine and run it. Does it get it right?",
      "Agora dê sua palavra difícil a uma máquina de Turing e rode. Ela acerta?",
      "Donne ton mot piège à une machine de Turing et lance-la. A-t-elle raison ?",
    ),
  ];
  const builder = (
    <div className="w-col">
      <div className="sys-word mono">
        {str ? (
          [...str].map((c, i) => (
            <span key={i} className={c === "a" ? "ca" : "cb"}>
              {c}
            </span>
          ))
        ) : (
          <i>{t(T("(empty)", "(vazia)", "(vide)"))}</i>
        )}
      </div>
      <div className="w-row center">
        <button className="sys-big ka" onClick={() => edit(str + "a")} disabled={str.length >= 14}>
          + a
        </button>
        <button className="sys-big kb" onClick={() => edit(str + "b")} disabled={str.length >= 14}>
          + b
        </button>
        <button className="sys-big" onClick={() => edit(str.slice(0, -1))} disabled={!str}>
          ⌫
        </button>
        <button className="sys-big" onClick={() => edit("")} disabled={!str}>
          ⟲
        </button>
      </div>
    </div>
  );
  const truth = isAnBn(str);
  return (
    <div className="forge-w">
      <Goal text={goals[Math.min(round, 2)]!} done={solved} sub={`${Math.min(round, 3)}/3`} />
      {round === 0 || round >= 3 ? (
        <>
          <FsmLamps state={fsmRun(str)} />
          {builder}
          <div className="w-row center">
            <div className={`readout ${fsmAccepts(str) ? "forge-accent" : "warn"}`}>
              <b>{fsmAccepts(str) ? yes : no}</b>
              <span>
                {t(T("8-state FSM says", "a FSM de 8 estados diz", "l’AFD à 8 états dit"))}
              </span>
            </div>
            <div className={`readout ${truth ? "forge-accent" : "warn"}`}>
              <b>{truth ? yes : no}</b>
              <span>{t(T("correct answer", "resposta certa", "bonne réponse"))}</span>
            </div>
          </div>
          {fsmWrong && (
            <p className="sys-verdict bad-text">
              ⚡{" "}
              {t(
                T(
                  "Fooled it! The FSM is wrong about this word.",
                  "Enganou! A FSM errou nesta palavra.",
                  "Piégée ! L’AFD se trompe sur ce mot.",
                ),
              )}
            </p>
          )}
        </>
      ) : round === 1 ? (
        <>
          <FsmLamps state={picks.length ? fsmRun("a".repeat(picks[picks.length - 1]!)) : "a0"} />
          <div className="sys-picks">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => {
              const on = picks.includes(n);
              return (
                <button
                  key={n}
                  className={`sys-pick${on ? " on" : ""}`}
                  onClick={() => {
                    sfx("click");
                    setPicks(on ? picks.filter((p) => p !== n) : [...picks, n].slice(-2));
                  }}
                >
                  <span className="mono">a×{n}</span>
                  {on && <small>→ {FSM_LABEL[fsmRun("a".repeat(n))]}</small>}
                </button>
              );
            })}
          </div>
          {pigeon && (
            <p className="sys-verdict good">
              ✓{" "}
              {t(
                T(
                  `a×${picks[0]} and a×${picks[1]} land in the same state, so the machine can't tell them apart: whatever it answers after ${Math.min(picks[0]!, picks[1]!)} b's, it is wrong for one of them!`,
                  `a×${picks[0]} e a×${picks[1]} caem no mesmo estado, então a máquina não distingue os dois: o que ela responder depois de ${Math.min(picks[0]!, picks[1]!)} b's estará errado para um deles!`,
                  `a×${picks[0]} et a×${picks[1]} tombent dans le même état : après ${Math.min(picks[0]!, picks[1]!)} b, elle se trompe forcément pour l’un des deux !`,
                ),
              )}
            </p>
          )}
        </>
      ) : (
        <>
          {builder}
          <TapeView cfg={cfg} />
          <div className="w-row center">
            <div className="readout">
              <b data-st={cfg.state} className="sys-stname">
                {label(cfg.state)}
              </b>
              <span>{t(T("state", "estado", "état"))}</span>
            </div>
            <div className="readout">
              <b>{cfg.steps}</b>
              <span>{t(T("steps", "passos", "pas"))}</span>
            </div>
            <button
              className={`sys-big ${running ? "" : "go"}`}
              onClick={() => {
                sfx("click");
                if (running) return setRunning(false);
                if (tmDone) setCfg(tmInit(str, "S"));
                setRunning(true);
              }}
            >
              {running ? "⏸" : `▶ ${t(T("Run TM", "Rodar MT", "Lancer MT"))}`}
            </button>
          </div>
          <p className="w-note">
            {t(
              T(
                "Watch it: it crosses off one a (X) and one b (Y) per trip, using the tape as unlimited memory.",
                "Observe: ela risca um a (X) e um b (Y) a cada viagem, usando a fita como memória ilimitada.",
                "Regarde : elle barre un a (X) et un b (Y) à chaque aller-retour, la bande servant de mémoire illimitée.",
              ),
            )}
          </p>
          {tmDone && (
            <p className={`sys-verdict ${fsmWrong ? "good" : ""}`}>
              {t(T("Turing machine", "Máquina de Turing", "Machine de Turing"))}:{" "}
              <b>{st === "accept" ? yes : no}</b> · FSM: <b>{fsmAccepts(str) ? yes : no}</b>
              {!fsmWrong &&
                ` — ${t(T("both agree here; try a word that fooled the FSM.", "as duas concordam aqui; tente uma palavra que enganou a FSM.", "les deux sont d’accord ; essaie un mot qui piège l’AFD."))}`}
            </p>
          )}
        </>
      )}
    </div>
  );
}

/* ---- Halting ---- */

function TMHalt({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const label = useStateLabel();
  const [cfgs, setCfgs] = useState(() => HALT_MACHINES.map(() => tmInit("")));
  const [verdict, setVerdict] = useState<(boolean | null)[]>(() => HALT_MACHINES.map(() => null));
  const [checked, setChecked] = useState<(boolean | null)[] | null>(null);
  const allRight = !!checked && checked.every(Boolean);
  useSolveWhen(allRight, onSolve, solved);
  const run = (i: number, n: number) => {
    sfx("tick");
    setCfgs((cs) =>
      cs.map((c, k) => {
        if (k !== i) return c;
        let x = c;
        for (let s = 0; s < n && tmStatus(x) === "running" && x.steps < 5000; s++)
          x = tmStep(HALT_MACHINES[k]!.table, x);
        return x;
      }),
    );
  };
  const check = () => {
    const r = HALT_MACHINES.map((m, i) => verdict[i] === m.halts);
    setChecked(r);
    sfx(r.every(Boolean) ? "pass" : "fail");
  };
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Each machine starts on a blank tape. Which ones will eventually HALT, and which run forever?",
          "Cada máquina começa numa fita vazia. Quais vão PARAR um dia, e quais rodam para sempre?",
          "Chaque machine part d’une bande vide. Lesquelles finiront par s’ARRÊTER, et lesquelles tournent pour toujours ?",
        )}
        done={solved}
        sub={checked ? `${checked.filter(Boolean).length}/${HALT_MACHINES.length}` : undefined}
      />
      <div className="sys-machines">
        {HALT_MACHINES.map((m, i) => {
          const c = cfgs[i]!;
          const halted = tmStatus(c) !== "running";
          const ones = Object.values(c.tape).filter((v) => v === "1").length;
          return (
            <div key={i} className={`sys-machine${checked ? (checked[i] ? " ok" : " bad") : ""}`}>
              <div className="sys-mhead">
                <b>
                  {t(T("Machine", "Máquina", "Machine"))} {i + 1}
                </b>
                <span className="mono">
                  {c.steps} {t(T("steps", "passos", "pas"))} · {ones}×1
                </span>
                {halted && <span className="sys-tag good">{label("H")}</span>}
              </div>
              <div className="sys-mini mono">
                {m.states.map((st) => (
                  <div key={st}>
                    <b data-st={st}>{st}</b>
                    {["_", "1"].map((sym) => {
                      const r = m.table[rk(st, sym)];
                      return r ? (
                        <span key={sym}>
                          {disp(sym)}:{disp(r.w)}
                          {ARROW[r.m]}
                          <i data-st={r.n}>{r.n}</i>
                        </span>
                      ) : null;
                    })}
                  </div>
                ))}
              </div>
              <TapeView cfg={c} small />
              <div className="w-row">
                {[1, 10, 100].map((n) => (
                  <button
                    key={n}
                    className="btn sm sys-runbtn"
                    disabled={halted || c.steps >= 5000}
                    onClick={() => run(i, n)}
                  >
                    +{n}
                  </button>
                ))}
              </div>
              <div className="sys-choice">
                {[true, false].map((h) => (
                  <button
                    key={String(h)}
                    className={`sys-seg wide${verdict[i] === h ? " on" : ""}`}
                    onClick={() => {
                      sfx("click");
                      setChecked(null);
                      setVerdict(verdict.map((v, k) => (k === i ? h : v)));
                    }}
                  >
                    {h
                      ? `⏹ ${t(T("halts", "para", "s’arrête"))}`
                      : `∞ ${t(T("never halts", "nunca para", "jamais"))}`}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="w-row center">
        <button
          className="btn primary sys-wide"
          disabled={verdict.some((v) => v === null)}
          onClick={check}
        >
          {t(T("Check my answers", "Conferir respostas", "Vérifier"))}
        </button>
      </div>
      {checked && !allRight && (
        <p className="sys-verdict bad-text">
          {t(
            T(
              "Not all right yet. Running a machine longer can prove it halts — but never that it won't!",
              "Ainda não. Rodar mais pode provar que uma máquina para — mas nunca que ela não para!",
              "Pas encore. Faire tourner plus longtemps peut prouver l’arrêt — jamais le contraire !",
            ),
          )}
        </p>
      )}
      {allRight && (
        <p className="sys-verdict good">
          ✓{" "}
          {t(
            T(
              "Machine 3 is the 4-state 'busy beaver': 107 steps, then it stops. No program can predict this for every machine.",
              "A máquina 3 é o 'castor ocupado' de 4 estados: 107 passos e para. Nenhum programa consegue prever isso para toda máquina.",
              "La machine 3 est le « castor affairé » à 4 états : 107 pas puis arrêt. Aucun programme ne peut prédire ça pour toutes.",
            ),
          )}
        </p>
      )}
    </div>
  );
}

/* =====================================================================
 * OS — widgets
 * ===================================================================== */

const PROC_COLORS = [
  "var(--sig-x)",
  "var(--accent)",
  "var(--sig-bus)",
  "var(--sig-high)",
  "var(--forge-hue-rose)",
  "var(--forge-hue-lilac)",
  "var(--forge-hue-gold)",
  "var(--forge-hue-mint)",
];
const PROC_ICONS = ["🎮", "🎵", "⌨️", "💬", "📷", "📧", "🧮", "🌐"];

function OSTimer({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [timer, setTimer] = useState(false);
  const [q, setQ] = useState(50);
  const S = 2;
  const WINDOW = 240;
  const n = round >= 2 ? 8 : 4;
  const maxOver = round >= 2 ? 0.2 : 0.1;
  const { overhead, wait } = quantumStats(q, n, S);
  const okOver = timer && overhead <= maxOver + 1e-9;
  const okWait = timer && wait <= 100;
  const done = round === 0 ? timer : okOver && okWait;
  useRoundAdvance(done, round, 3, () => setRound((r) => r + 1), round === 0 ? 800 : 1000);
  useSolveWhen(round >= 3, onSolve, solved);

  const segs: { p: number; len: number }[] = [];
  if (!timer) segs.push({ p: 0, len: WINDOW });
  else
    for (let at = 0, i = 0; at < WINDOW; i++) {
      const len = Math.min(q, WINDOW - at);
      segs.push({ p: i % n, len });
      at += len;
      if (at < WINDOW) {
        const sl = Math.min(S, WINDOW - at);
        segs.push({ p: -1, len: sl });
        at += sl;
      }
    }
  const goals = [
    T(
      "The game 🎮 is stuck in an endless loop and nobody else gets a turn. Make the CPU take control back.",
      "O jogo 🎮 está preso num laço infinito e ninguém mais tem vez. Faça a CPU retomar o controle.",
      "Le jeu 🎮 tourne en boucle et personne d’autre n’a son tour. Fais reprendre la main au CPU.",
    ),
    T(
      "4 programs share the CPU; each switch costs 2 ms. Pick a time slice so switching wastes ≤ 10% AND nobody waits more than 100 ms.",
      "4 programas dividem a CPU; cada troca custa 2 ms. Escolha a fatia de tempo para que as trocas gastem ≤ 10% E ninguém espere mais de 100 ms.",
      "4 programmes partagent le CPU ; chaque bascule coûte 2 ms. Choisis la tranche : ≤ 10 % perdu ET attente ≤ 100 ms.",
    ),
    T(
      "Now 8 programs! Allow up to 20% waste — still nobody may wait more than 100 ms.",
      "Agora 8 programas! Pode gastar até 20% — mas ninguém espera mais de 100 ms.",
      "Maintenant 8 programmes ! Jusqu’à 20 % de perte — attente toujours ≤ 100 ms.",
    ),
  ];
  return (
    <div className="forge-w">
      <Goal text={goals[Math.min(round, 2)]!} done={solved} sub={`${Math.min(round, 3)}/3`} />
      <div className="sys-cpuline">
        {segs.map((s, i) => (
          <div
            key={i}
            className={`${`sys-seg-t${s.p < 0 ? " sw" : ""}`}${true && s.len != null ? " forge-layout-flex-grow" : ""}${true && (s.p < 0 ? undefined : PROC_COLORS[s.p]) != null ? " forge-layout-background" : ""}`}
            style={
              {
                "--forge-layout-flex-grow": s.len,
                "--forge-layout-background": s.p < 0 ? undefined : PROC_COLORS[s.p],
              } as CSSProperties
            }
            title={s.p < 0 ? "switch" : PROC_ICONS[s.p]}
          >
            {s.p >= 0 && s.len >= 12 ? PROC_ICONS[s.p] : ""}
          </div>
        ))}
      </div>
      <div className="sys-axis mono">
        <span>0 ms</span>
        <span>{WINDOW / 2}</span>
        <span>{WINDOW} ms</span>
      </div>
      <div className="w-row">
        {Array.from({ length: n }, (_, i) => (
          <span
            key={i}
            className={`sys-proc${true && PROC_COLORS[i] != null ? " forge-layout-border-color" : ""}`}
            style={{ "--forge-layout-border-color": PROC_COLORS[i] } as CSSProperties}
          >
            {PROC_ICONS[i]} {!timer && i > 0 ? "💤" : ""}
          </span>
        ))}
      </div>
      <div className="w-row">
        <button
          className={`toggle-big${timer ? " on" : ""}`}
          onClick={() => {
            sfx(timer ? "off" : "on");
            setTimer(!timer);
          }}
        >
          ⏰ {t(T("Timer interrupt", "Interrupção do timer", "Interruption timer"))}:{" "}
          {timer ? "ON" : "OFF"}
        </button>
      </div>
      {round >= 1 && (
        <>
          <Slider
            value={q}
            min={1}
            max={60}
            onChange={setQ}
            label={t(T("time slice", "fatia de tempo", "tranche"))}
            format={(v) => `${v} ms`}
          />
          <div className="w-row">
            <div className={`readout ${okOver ? "forge-accent" : "warn"}`}>
              <b>{timer ? `${(overhead * 100).toFixed(1)}%` : "—"}</b>
              <span>
                {t(T("time wasted switching", "tempo gasto trocando", "temps perdu"))} (≤{" "}
                {maxOver * 100}%)
              </span>
            </div>
            <div className={`readout ${okWait ? "forge-accent" : "warn"}`}>
              <b>{timer ? `${wait} ms` : "∞"}</b>
              <span>
                {t(
                  T("longest wait (≤ 100 ms)", "maior espera (≤ 100 ms)", "attente max (≤ 100 ms)"),
                )}
              </span>
            </div>
          </div>
          <p className="w-note">
            {t(
              T(
                "Gray slivers are context switches: the OS saving one program and loading the next.",
                "As faixas cinzas são trocas de contexto: o SO salvando um programa e carregando o próximo.",
                "Les fines bandes grises sont les commutations de contexte.",
              ),
            )}
          </p>
        </>
      )}
      {round === 0 && !timer && (
        <p className="w-note">
          {t(
            T(
              "Without a timer, the CPU only listens to the running program — and this one never gives up.",
              "Sem timer, a CPU só obedece o programa rodando — e este nunca desiste.",
              "Sans timer, le CPU n’écoute que le programme en cours — qui ne lâche jamais.",
            ),
          )}
        </p>
      )}
    </div>
  );
}

/* ---- Context switch ---- */

function OSCtx({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const R = CTX_ROUNDS[Math.min(round, 1)]!;
  const [s, setS] = useState<CtxState>(R.start);
  const [flash, setFlash] = useState<string | null>(null);
  const done = round < 2 && ctxDone(s, R.from, R.to, R.fromVals, R.toVals);
  const lost = round < 2 ? ctxLost(s, R.from, R.fromVals) : [];
  useRoundAdvance(
    done,
    round,
    2,
    () => {
      const nr = round + 1;
      setRound(nr);
      if (nr < 2) setS(CTX_ROUNDS[nr]!.start);
    },
    1500,
  );
  useSolveWhen(round >= 2, onSolve, solved);
  const owner = (r: Reg, v: number | undefined): Proc | null =>
    v === undefined
      ? null
      : v === CTX_A[r]
        ? "A"
        : v === CTX_B_OLD[r] || v === CTX_B_NEW[r]
          ? "B"
          : null;
  const fmt = (r: Reg, v: number | undefined) =>
    v === undefined ? "—" : r === "PC" || r === "SP" ? hex(v) : String(v);
  const tap = (who: Proc, r: Reg) => {
    if (round >= 2) return;
    if (who === R.from) {
      setS(ctxSave(s, who, r));
      sfx("connect");
      setFlash(`${who}${r}`);
    } else {
      if (s.pcb[who][r] === undefined) return;
      const willLose = s.cpu[r] === R.fromVals[r] && s.pcb[R.from][r] !== R.fromVals[r];
      setS(ctxLoad(s, who, r));
      sfx(willLose ? "fail" : "click");
      setFlash(`cpu${r}`);
    }
  };
  useEffect(() => {
    if (!flash) return;
    const id = setTimeout(() => setFlash(null), 450);
    return () => clearTimeout(id);
  }, [flash]);
  const col = (who: Proc) => {
    const saving = who === R.from;
    return (
      <div className="sys-pcb">
        <div className="sys-pcbhead" data-own={who}>
          PCB {who}
          <small>
            {round < 2
              ? saving
                ? t(T("tap = save here", "toque = salvar aqui", "touche = sauver ici"))
                : t(T("tap = load to CPU", "toque = carregar na CPU", "touche = charger"))
              : ""}
          </small>
        </div>
        {REGS.map((r) => {
          const v = s.pcb[who][r];
          const own = owner(r, v);
          const corrupt = saving && v !== undefined && v !== R.fromVals[r];
          const stale = who === "B" && round === 1 && v === CTX_B_OLD[r];
          return (
            <button
              key={r}
              className={`sys-regcell${corrupt ? " corrupt" : ""}${stale ? " stale" : ""}${flash === `${who}${r}` ? " flash" : ""}`}
              data-own={corrupt ? undefined : (own ?? undefined)}
              onClick={() => tap(who, r)}
              disabled={round >= 2}
            >
              <small>{r}</small>
              <b>{fmt(r, v)}</b>
              {stale && <em>{t(T("old", "velho", "ancien"))}</em>}
              {corrupt && <em>✗</em>}
            </button>
          );
        })}
      </div>
    );
  };
  const goals = [
    T(
      "Timer interrupt! Switch the CPU from program A to program B without losing anything of A.",
      "Interrupção do timer! Troque a CPU do programa A para o B sem perder nada do A.",
      "Interruption ! Passe le CPU de A à B sans rien perdre de A.",
    ),
    T(
      "B ran for a while (its registers changed). Switch back to A — careful, B's save box holds old values.",
      "B rodou um pouco (seus registradores mudaram). Volte para o A — cuidado, a caixa de B tem valores velhos.",
      "B a tourné (ses registres ont changé). Reviens à A — attention, la boîte de B contient d’anciennes valeurs.",
    ),
  ];
  return (
    <div className="forge-w">
      <Goal text={goals[Math.min(round, 1)]!} done={solved} sub={`${Math.min(round, 2)}/2`} />
      <div className="sys-ctx">
        {col("A")}
        <div className="sys-pcb cpu">
          <div className="sys-pcbhead">
            CPU
            <small>{t(T("registers", "registradores", "registres"))}</small>
          </div>
          {REGS.map((r) => (
            <div
              key={r}
              className={`sys-regcell cpu${flash === `cpu${r}` ? " flash" : ""}`}
              data-own={owner(r, s.cpu[r]) ?? undefined}
            >
              <small>{r}</small>
              <b>{fmt(r, s.cpu[r])}</b>
            </div>
          ))}
        </div>
        {col("B")}
      </div>
      <div className="w-row center">
        <span className="chip-pill sys-own-a">
          ● {t(T("A's values", "valores de A", "valeurs de A"))}
        </span>
        <span className="chip-pill sys-own-b">
          ● {t(T("B's values", "valores de B", "valeurs de B"))}
        </span>
      </div>
      {lost.length > 0 && (
        <div className="sys-alert">
          <span>
            💥{" "}
            {t(
              T(
                `Program ${R.from}'s ${lost.join(", ")} is gone forever — you loaded over it before saving. ${R.from} will crash when it resumes!`,
                `${lost.join(", ")} do programa ${R.from} sumiu para sempre — você carregou por cima antes de salvar. ${R.from} vai travar quando voltar!`,
                `${lost.join(", ")} de ${R.from} est perdu — écrasé avant d’être sauvé. ${R.from} plantera !`,
              ),
            )}
          </span>
          <button className="btn sm" onClick={() => (sfx("click"), setS(R.start))}>
            ⟲ {t(T("Undo all", "Desfazer tudo", "Tout annuler"))}
          </button>
        </div>
      )}
      {done && (
        <p className="sys-verdict good">
          ▶{" "}
          {t(
            T(
              `Program ${R.to} resumes at PC = ${hex(R.toVals.PC)}, exactly where it stopped. It never noticed!`,
              `O programa ${R.to} continua em PC = ${hex(R.toVals.PC)}, exatamente onde parou. Nem percebeu!`,
              `${R.to} reprend à PC = ${hex(R.toVals.PC)}, exactement où il s’était arrêté.`,
            ),
          )}
        </p>
      )}
      {!done && lost.length === 0 && round < 2 && (
        <div className="w-row center">
          <button className="btn ghost sm" onClick={() => (sfx("click"), setS(R.start))}>
            ⟲ {t(T("Start over", "Recomeçar", "Recommencer"))}
          </button>
        </div>
      )}
    </div>
  );
}

/* ---- Scheduler ---- */

const PID_INFO: Record<Pid, { icon: string; name: Text; need: Text }> = {
  K: {
    icon: "⌨️",
    name: T("Keyboard echo", "Eco do teclado", "Écho clavier"),
    need: T(
      "answer each key within 1 tick",
      "responder cada tecla em até 1 tique",
      "répondre en ≤ 1 tic",
    ),
  },
  J: {
    icon: "🎬",
    name: T("Video render", "Render de vídeo", "Rendu vidéo"),
    need: T(
      `needs ${SCHED_JOB} ticks by the end`,
      `precisa de ${SCHED_JOB} tiques até o fim`,
      `${SCHED_JOB} tics avant la fin`,
    ),
  },
  B: {
    icon: "💾",
    name: T("Backup", "Backup", "Sauvegarde"),
    need: T("always busy, no deadline", "sempre ocupado, sem prazo", "toujours occupé, sans délai"),
  },
};

function SchedTimeline({ s, live }: { s: Sched; live?: boolean }) {
  return (
    <div className="sys-sched">
      {Array.from({ length: SCHED_TICKS }, (_, i) => {
        const p = s.timeline[i];
        const key = SCHED_KEYS.includes(i);
        return (
          <div key={i} className={`sys-tick${live && i === s.t ? " now" : ""}`}>
            <span className={`sys-key${key ? " on" : ""}`}>{key ? "⌨" : ""}</span>
            <div className={`sys-slot${p ? ` forge-p${p}` : ""}`}>{p ? PID_INFO[p].icon : ""}</div>
            <small>{i}</small>
          </div>
        );
      })}
    </div>
  );
}

function OSScheduler({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [s, setS] = useState<Sched>(schedInit);
  const [tried, setTried] = useState<Policy[]>([]);
  const ok = schedOk(s);
  const manualWin = s.t >= SCHED_TICKS && ok.echo && ok.job;
  const done = round === 0 ? manualWin : round === 1 ? tried.includes("prio") : false;
  useRoundAdvance(done, round, 2, () => setRound((r) => r + 1), 1200);
  useSolveWhen(round >= 2, onSolve, solved);
  const missed = schedMissed(s);
  const pending = schedPending(s);
  const runnable = schedRunnable(s);
  const pick = (p: Pid) => {
    const n = schedStep(s, p);
    sfx(schedMissed(n) > missed ? "fail" : "tick");
    setS(n);
  };
  const POL: Record<Policy, Text> = {
    fifo: T(
      "First come, first served",
      "Primeiro a chegar, primeiro servido",
      "Premier arrivé, premier servi",
    ),
    rr: T("Round-robin (take turns)", "Round-robin (revezamento)", "Tourniquet (chacun son tour)"),
    prio: T("Priority: ⌨️ > 🎬 > 💾", "Prioridade: ⌨️ > 🎬 > 💾", "Priorité : ⌨️ > 🎬 > 💾"),
  };
  const goals = [
    T(
      "You are the OS! Every tick, choose who runs. Echo every keypress within 1 tick AND finish the render by tick 12.",
      "Você é o SO! A cada tique, escolha quem roda. Responda cada tecla em até 1 tique E termine o render até o tique 12.",
      "Tu es l’OS ! À chaque tic, choisis qui tourne. Écho de chaque touche en ≤ 1 tic ET rendu fini au tic 12.",
    ),
    T(
      "Now write a rule instead of choosing by hand: find the policy that meets both goals by itself.",
      "Agora crie uma regra em vez de escolher na mão: ache a política que cumpre as duas metas sozinha.",
      "Maintenant une règle au lieu de choisir à la main : trouve la politique qui réussit seule.",
    ),
  ];
  const verdictRow = (x: Sched) => {
    const o = schedOk(x);
    return (
      <div className="w-row">
        <span className={`chip-pill${o.echo ? " got" : " sys-badpill"}`}>
          ⌨️ {o.echo ? "✓" : `✗ ${schedMissed(x)} ${t(T("late", "atrasadas", "en retard"))}`}
        </span>
        <span className={`chip-pill${o.job ? " got" : " sys-badpill"}`}>
          🎬{" "}
          {o.job
            ? "✓"
            : `✗ ${x.jobLeft} ${t(T("ticks short", "tiques faltando", "tics manquants"))}`}
        </span>
      </div>
    );
  };
  return (
    <div className="forge-w">
      <Goal text={goals[Math.min(round, 1)]!} done={solved} sub={`${Math.min(round, 2)}/2`} />
      {round === 0 || round >= 2 ? (
        <>
          <SchedTimeline s={s} live />
          <div className="sys-procs">
            {(["K", "J", "B"] as Pid[]).map((p) => {
              const can = runnable.includes(p) && s.t < SCHED_TICKS;
              return (
                <button
                  key={p}
                  className={`sys-procbtn forge-p${p}`}
                  disabled={!can || round >= 2}
                  onClick={() => pick(p)}
                >
                  <span className="sys-picon">{PID_INFO[p].icon}</span>
                  <b>{t(PID_INFO[p].name)}</b>
                  <small>{t(PID_INFO[p].need)}</small>
                  <span className="sys-pstat mono">
                    {p === "K"
                      ? pending
                        ? `⌨ ×${pending} ${t(T("waiting", "esperando", "en attente"))}`
                        : t(T("idle — no key", "parado — sem tecla", "inactif"))
                      : p === "J"
                        ? `${SCHED_JOB - s.jobLeft}/${SCHED_JOB}`
                        : "∞"}
                  </span>
                </button>
              );
            })}
          </div>
          {verdictRow(s)}
          {(missed > 0 || s.t >= SCHED_TICKS) && !manualWin && round === 0 && (
            <div className="sys-alert">
              <span>
                {missed > 0
                  ? `⌨️ ${t(T("A keypress waited too long — the typing feels laggy!", "Uma tecla esperou demais — a digitação ficou lenta!", "Une touche a trop attendu — ça rame !"))}`
                  : `🎬 ${t(T("The render didn't finish in time.", "O render não terminou a tempo.", "Le rendu n’a pas fini à temps."))}`}
              </span>
              <button className="btn sm" onClick={() => (sfx("click"), setS(schedInit()))}>
                ⟲ {t(T("Try again", "Tentar de novo", "Réessayer"))}
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="sys-policies">
            {(["fifo", "rr", "prio"] as Policy[]).map((p) => (
              <button
                key={p}
                className={`sys-seg wide${tried.includes(p) ? " on" : ""}`}
                onClick={() => {
                  const r = schedOk(schedRun(p));
                  sfx(r.echo && r.job ? "pass" : "fail");
                  setTried([...tried.filter((x) => x !== p), p]);
                }}
              >
                {t(POL[p])}
              </button>
            ))}
          </div>
          {tried.map((p) => {
            const x = schedRun(p);
            return (
              <div key={p} className="sys-polrow">
                <b>{t(POL[p])}</b>
                <SchedTimeline s={x} />
                {verdictRow(x)}
              </div>
            );
          })}
          {tried.includes("prio") && (
            <p className="w-note">
              {t(
                T(
                  "Notice the 💾 backup never ran under priority — that's called starvation.",
                  "Repare que o 💾 backup nunca rodou com prioridade — isso se chama inanição (starvation).",
                  "La 💾 sauvegarde n’a jamais tourné : c’est la famine.",
                ),
              )}
            </p>
          )}
        </>
      )}
    </div>
  );
}

/* ---- User / kernel gate ---- */

const GATE: GateCard[] = [
  {
    op: "ADD(R1, R2, R3)",
    what: T("Add two numbers", "Somar dois números", "Additionner deux nombres"),
    why: T(
      "Plain arithmetic can't hurt anyone else.",
      "Conta simples não prejudica ninguém.",
      "Un simple calcul ne gêne personne.",
    ),
    mode: "user",
    kind: "normal",
  },
  {
    op: "LD(R31, 0x2000, R4)",
    what: T("Read its own memory", "Ler a própria memória", "Lire sa propre mémoire"),
    why: T(
      "Its own memory is fine — the page table already limits it to its own space.",
      "A própria memória pode — a tabela de páginas já a limita ao seu espaço.",
      "Sa propre mémoire, ok — la table des pages l’y limite déjà.",
    ),
    mode: "user",
    kind: "normal",
  },
  {
    op: "ST(R1, SCREEN)",
    what: T(
      "Write straight to the screen device",
      "Escrever direto no dispositivo da tela",
      "Écrire directement sur l’écran",
    ),
    why: T(
      "Devices are shared; a user program touching them directly could scribble over everyone. Trap!",
      "Dispositivos são compartilhados; um programa de usuário mexendo neles direto poderia bagunçar tudo. Trap!",
      "Les périphériques sont partagés. Trap !",
    ),
    mode: "user",
    kind: "privileged",
  },
  {
    op: "SVC(PRINT)",
    what: T(
      "Politely ask the OS to print a letter",
      "Pedir educadamente ao SO para imprimir uma letra",
      "Demander poliment à l’OS d’afficher une lettre",
    ),
    why: T(
      "A system call is a trap on purpose: the knock on the kernel's door. Now we're in kernel mode.",
      "Uma chamada de sistema é um trap de propósito: bater na porta do kernel. Agora estamos no modo kernel.",
      "Un appel système est un trap voulu. Nous voilà en mode noyau.",
    ),
    mode: "user",
    kind: "svc",
  },
  {
    op: "ST(R1, SCREEN)",
    what: T(
      "The kernel writes the letter to the screen",
      "O kernel escreve a letra na tela",
      "Le noyau écrit la lettre à l’écran",
    ),
    why: T(
      "Same instruction as before — but now the kernel is running, and the kernel is trusted.",
      "Mesma instrução de antes — mas agora quem roda é o kernel, que é confiável.",
      "Même instruction — mais c’est le noyau, de confiance.",
    ),
    mode: "kernel",
    kind: "privileged",
  },
  {
    op: "JMP(XP)",
    what: T(
      "Kernel returns to the user program",
      "O kernel volta ao programa do usuário",
      "Le noyau rend la main au programme",
    ),
    why: T(
      "Returning drops back to user mode, right after the SVC.",
      "Ao voltar, a CPU retorna ao modo usuário, logo após o SVC.",
      "Retour en mode utilisateur, juste après le SVC.",
    ),
    mode: "kernel",
    kind: "privileged",
  },
  {
    op: "DISABLE_TIMER",
    what: T("Switch off the timer interrupt", "Desligar a interrupção do timer", "Couper le timer"),
    why: T(
      "Then it could hog the CPU forever. Trap!",
      "Aí ele poderia monopolizar a CPU para sempre. Trap!",
      "Il monopoliserait le CPU. Trap !",
    ),
    mode: "user",
    kind: "privileged",
  },
  {
    op: "ST(R2, PAGE_TABLE)",
    what: T(
      "Edit the page table to peek at another program",
      "Editar a tabela de páginas para espiar outro programa",
      "Modifier la table des pages pour espionner",
    ),
    why: T(
      "That would break the walls between programs. Trap!",
      "Isso quebraria as paredes entre programas. Trap!",
      "Ça briserait les murs entre programmes. Trap !",
    ),
    mode: "user",
    kind: "privileged",
  },
];

function OSGate({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [i, setI] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [fb, setFb] = useState<{ ok: boolean; text: Text } | null>(null);
  const [shake, setShake] = useState(0);
  const finished = i >= GATE.length;
  useSolveWhen(finished, onSolve, solved);
  const card = GATE[Math.min(i, GATE.length - 1)]!;
  const answer = (a: "run" | "trap") => {
    if (finished || fb?.ok) return;
    if (gateVerdict(card) === a) {
      sfx(a === "trap" ? "unlock" : "pass");
      setFb({ ok: true, text: card.why });
      setTimeout(() => {
        setFb(null);
        setI((x) => x + 1);
      }, 1500);
    } else {
      sfx("fail");
      setMistakes((m) => m + 1);
      setShake((x) => x + 1);
      setFb({
        ok: false,
        text:
          card.mode === "kernel"
            ? T(
                "Hmm — who is running right now? Look at the mode lamp.",
                "Hmm — quem está rodando agora? Olhe a lâmpada de modo.",
                "Hmm — qui tourne en ce moment ? Regarde le voyant.",
              )
            : T(
                "Hmm — could this let one program hurt the machine or other programs?",
                "Hmm — isso deixaria um programa prejudicar a máquina ou outros programas?",
                "Hmm — un programme pourrait-il nuire aux autres ?",
              ),
      });
    }
  };
  const mode = finished ? "user" : card.mode;
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "You are the CPU's guard. For each instruction: let it run, or trap to the operating system?",
          "Você é o guarda da CPU. Para cada instrução: deixar rodar ou desviar (trap) para o sistema operacional?",
          "Tu es le garde du CPU. Pour chaque instruction : l’exécuter, ou trap vers l’OS ?",
        )}
        done={solved}
        sub={`${Math.min(i, GATE.length)}/${GATE.length}${mistakes ? ` · ${mistakes} ✗` : ""}`}
      />
      <div className="sys-modebar">
        <div className={`sys-mode${mode === "user" ? " on" : ""}`}>
          👤 {t(T("user mode", "modo usuário", "mode utilisateur"))}
        </div>
        <div className={`sys-mode k${mode === "kernel" ? " on" : ""}`}>
          🛡️ {t(T("kernel mode", "modo kernel", "mode noyau"))}
        </div>
      </div>
      {!finished ? (
        <div
          key={`${i}-${shake}`}
          className={`sys-card${shake && fb && !fb.ok ? " shake" : ""}${fb?.ok ? " passed" : ""}`}
          data-mode={card.mode}
        >
          <code>{card.op}</code>
          <span>{t(card.what)}</span>
        </div>
      ) : (
        <div className="sys-card passed">
          <span>
            ✓{" "}
            {t(
              T(
                "All instructions handled!",
                "Todas as instruções resolvidas!",
                "Toutes les instructions traitées !",
              ),
            )}
          </span>
        </div>
      )}
      <div className="w-row center">
        <button className="sys-big go" disabled={finished} onClick={() => answer("run")}>
          ▶ {t(T("Let it run", "Deixar rodar", "Exécuter"))}
        </button>
        <button className="sys-big trap" disabled={finished} onClick={() => answer("trap")}>
          ⚡ {t(T("Trap to OS", "Trap para o SO", "Trap vers l’OS"))}
        </button>
      </div>
      {fb && <p className={`sys-verdict ${fb.ok ? "good" : "bad-text"}`}>{t(fb.text)}</p>}
    </div>
  );
}

/* =====================================================================
 * SYNC — widgets
 * ===================================================================== */

function ThreadCard({
  th,
  w,
  i,
  onStep,
  disabled,
  extra,
}: {
  th: Thread[];
  w: World;
  i: number;
  onStep: () => void;
  disabled?: boolean;
  extra?: ReactNode;
}) {
  const t = useTx();
  const T0 = th[i]!;
  const pc = w.pc[i]!;
  const fin = pc >= T0.ops.length;
  const blocked = !fin && !canStep(th, w, i) && !w.error;
  const started = T0.ops.slice(0, pc).some((o) => o.k === "LD");
  return (
    <div className={`sys-thread t${i}${blocked ? " blocked" : ""}${fin ? " fin" : ""}`}>
      <div className="sys-thead">
        <b>{T0.name}</b>
        {T0.ops.some((o) => o.k === "LD") && (
          <span className="mono">R = {started ? w.reg[i] : "—"}</span>
        )}
      </div>
      <ol className="sys-code mono">
        {T0.ops.map((op, k) => (
          <li
            key={k}
            className={`${k < pc ? "done" : ""}${k === pc ? " cur" : ""}${op.k === "WAIT" || op.k === "SIGNAL" ? " sem" : ""}`}
          >
            {opText(op)}
          </li>
        ))}
      </ol>
      {extra}
      <button
        className="sys-big go sys-stepth"
        disabled={disabled || fin || blocked}
        onClick={onStep}
      >
        {fin
          ? `✓ ${t(T("done", "pronto", "fini"))}`
          : blocked
            ? `⏳ ${t(T("waiting…", "esperando…", "attend…"))}`
            : `▶ ${t(T("step", "passo", "pas"))}`}
      </button>
    </div>
  );
}

function SyncRace({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const th = useMemo(() => raceThreads(), []);
  const [round, setRound] = useState(0);
  const [w, setW] = useState(() => raceWorld());
  const [trace, setTrace] = useState<number[]>([]);
  const [first, setFirst] = useState<number | null>(null);
  const fin = allDone(th, w);
  const bal = w.mem.bal!;
  const target = first === 110 ? 120 : 110;
  const done = fin && (round === 0 ? bal !== 130 : round === 1 ? bal === target : false);
  useRoundAdvance(
    done,
    round,
    2,
    () => {
      if (round === 0) setFirst(bal);
      setRound((r) => r + 1);
      setW(raceWorld());
      setTrace([]);
    },
    1600,
  );
  useSolveWhen(round >= 2, onSolve, solved);
  useEffect(() => {
    if (fin && !done) sfx("fail");
  }, [fin, done]);
  const step = (i: number) => {
    sfx("tick");
    setW(stepWorld(th, w, i));
    setTrace([...trace, i]);
  };
  const reset = () => {
    sfx("click");
    setW(raceWorld());
    setTrace([]);
  };
  const goals = [
    T(
      "Ana deposits 10 and Kofi deposits 20 at the same moment. Choose who takes each step so the bank ends with the WRONG balance.",
      "Ana deposita 10 e Kofi deposita 20 no mesmo instante. Escolha quem dá cada passo para o banco terminar com o saldo ERRADO.",
      "Ana dépose 10 et Kofi 20 au même instant. Choisis l’ordre des pas pour que la banque finisse avec un solde FAUX.",
    ),
    T(
      `Now make the other deposit vanish: end with exactly ${target}.`,
      `Agora faça o outro depósito sumir: termine com exatamente ${target}.`,
      `Fais disparaître l’autre dépôt : termine à exactement ${target}.`,
    ),
  ];
  return (
    <div className="forge-w">
      <Goal text={goals[Math.min(round, 1)]!} done={solved} sub={`${Math.min(round, 2)}/2`} />
      <div className="sys-race">
        <ThreadCard th={th} w={w} i={0} onStep={() => step(0)} disabled={round >= 2} />
        <div className="sys-shared">
          <small>{t(T("shared balance", "saldo compartilhado", "solde partagé"))}</small>
          <div
            key={bal}
            className={`bignum sys-bump${fin ? (bal === 130 ? " hit" : " sys-wrong") : ""}`}
          >
            {bal}
          </div>
          <small>
            {t(T("should end at 130", "deveria terminar em 130", "devrait finir à 130"))}
          </small>
        </div>
        <ThreadCard th={th} w={w} i={1} onStep={() => step(1)} disabled={round >= 2} />
      </div>
      <TraceChips th={th} init={raceWorld()} trace={trace} />
      {fin && !done && round < 2 && (
        <div className="sys-alert">
          <span>
            {bal === 130
              ? `🏦 ${t(T("130 — the bank is right. That's not the bug we're hunting! Try another order.", "130 — o banco acertou. Não é o bug que procuramos! Tente outra ordem.", "130 — juste. Ce n’est pas le bug cherché ! Essaie un autre ordre."))}`
              : `${bal} — ${t(T("wrong, but not the target. Try again.", "errado, mas não é o alvo. Tente de novo.", "faux, mais pas la cible."))}`}
          </span>
          <button className="btn sm" onClick={reset}>
            ⟲ {t(T("Again", "De novo", "Encore"))}
          </button>
        </div>
      )}
      {done && (
        <p className="sys-verdict good">
          💸{" "}
          {t(
            T(
              `Lost update! Both read the balance before either wrote it back, so one deposit was overwritten. The bank has ${bal} instead of 130.`,
              `Atualização perdida! Os dois leram o saldo antes que qualquer um escrevesse, então um depósito foi sobrescrito. O banco tem ${bal} em vez de 130.`,
              `Mise à jour perdue ! Les deux ont lu avant d’écrire. ${bal} au lieu de 130.`,
            ),
          )}
        </p>
      )}
      {!fin && trace.length > 0 && (
        <div className="w-row center">
          <button className="btn ghost sm" onClick={reset}>
            ⟲ {t(T("Start over", "Recomeçar", "Recommencer"))}
          </button>
        </div>
      )}
    </div>
  );
}

const RACE_BASE = raceThreads();

function SyncSem({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [slots, setSlots] = useState<Slot[][]>(() =>
    RACE_BASE.map((th) => Array(th.ops.length + 1).fill(null)),
  );
  const [m, setM] = useState(0);
  const [result, setResult] = useState<Exploration | null>(null);
  const th = useMemo(
    () =>
      raceThreads(withSlots(RACE_BASE[0]!.ops, slots[0]!), withSlots(RACE_BASE[1]!.ops, slots[1]!)),
    [slots],
  );
  const init = useMemo(() => raceWorld(m), [m]);
  const keys = result ? Object.keys(result.counts) : [];
  const win = !!result && keys.length === 1 && keys[0] === "130";
  useSolveWhen(win, onSolve, solved);
  const cycle = (ti: number, k: number) => {
    sfx("click");
    setResult(null);
    setSlots(
      slots.map((row, a) =>
        a !== ti
          ? row
          : row.map((s, b) => (b !== k ? s : s === null ? "W" : s === "W" ? "S" : null)),
      ),
    );
  };
  const attack = () => {
    const r = explore(th, init, balOutcome);
    setResult(r);
    const ks = Object.keys(r.counts);
    sfx(ks.length === 1 && ks[0] === "130" ? "unlock" : "fail");
  };
  const bad = result ? keys.find((k) => k !== "130") : undefined;
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Protect the deposits: tap the gaps to add WAIT(m) and SIGNAL(m), set the semaphore's start value, then let the attacker try EVERY order.",
          "Proteja os depósitos: toque nos espaços para pôr WAIT(m) e SIGNAL(m), ajuste o valor inicial do semáforo e deixe o atacante tentar TODAS as ordens.",
          "Protège les dépôts : touche les trous pour ajouter WAIT(m) et SIGNAL(m), règle la valeur initiale, puis laisse l’attaquant tester TOUS les ordres.",
        )}
        done={solved}
      />
      <div className="sys-race two">
        {RACE_BASE.map((T0, ti) => (
          <div key={ti} className={`sys-thread t${ti}`}>
            <div className="sys-thead">
              <b>{T0.name}</b>
            </div>
            <div className="sys-slotcode mono">
              {slots[ti]!.map((s, k) => (
                <div key={k}>
                  <button className={`sys-gap${s ? ` ${s}` : ""}`} onClick={() => cycle(ti, k)}>
                    {s === "W" ? "WAIT(m)" : s === "S" ? "SIGNAL(m)" : "+"}
                  </button>
                  {k < T0.ops.length && <div className="sys-line">{opText(T0.ops[k]!)}</div>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="w-row center">
        <Stepper
          label={
            <>🔑 {t(T("semaphore m starts at", "semáforo m começa em", "sémaphore m démarre à"))}</>
          }
          value={m}
          set={(v) => {
            setResult(null);
            setM(v);
          }}
          max={2}
        />
        <button className="btn primary sys-wide" onClick={attack}>
          😈{" "}
          {t(
            T("Attack: try every order", "Atacar: testar toda ordem", "Attaque : tous les ordres"),
          )}
        </button>
      </div>
      {result && (
        <div className="sys-report">
          <div>
            {t(T("Tried", "Testou", "Testé"))} <b>{fmtBig(result.paths)}</b>{" "}
            {t(T("possible orders.", "ordens possíveis.", "ordres possibles."))}
          </div>
          <div className="w-row">
            {keys.map((k) => (
              <span key={k} className={`chip-pill${k === "130" ? " got" : " sys-badpill"}`}>
                {k === "deadlock"
                  ? `🔒 ${t(T("stuck forever", "travado para sempre", "bloqué"))}`
                  : `🏦 ${k}`}{" "}
                × {result.counts[k]}
              </span>
            ))}
          </div>
          {bad && (
            <>
              <p className="bad-text">
                {bad === "deadlock"
                  ? m === 0
                    ? t(
                        T(
                          "Nobody can ever get in: with m = 0 there is no key to take.",
                          "Ninguém consegue entrar: com m = 0 não existe chave para pegar.",
                          "Personne n’entre : avec m = 0, pas de clé.",
                        ),
                      )
                    : t(
                        T(
                          "Someone waits forever: a WAIT with no matching SIGNAL?",
                          "Alguém espera para sempre: um WAIT sem SIGNAL correspondente?",
                          "Quelqu’un attend toujours : un WAIT sans SIGNAL ?",
                        ),
                      )
                  : t(
                      T(
                        `Some orders still end with ${bad}. Here is one:`,
                        `Algumas ordens ainda terminam com ${bad}. Veja uma:`,
                        `Certains ordres finissent à ${bad}. Exemple :`,
                      ),
                    )}
              </p>
              <TraceChips th={th} init={init} trace={result.examples[bad]!} />
            </>
          )}
          {win && (
            <p className="good">
              🛡️{" "}
              {t(
                T(
                  "Every single order gives 130. The critical section is safe!",
                  "Toda ordem dá 130. A seção crítica está segura!",
                  "Tous les ordres donnent 130. Section critique protégée !",
                ),
              )}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function SyncDeadlock({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [swap, setSwap] = useState<[boolean, boolean]>([false, false]);
  const th = useMemo(() => lockThreads(swap[0], swap[1]), [swap]);
  const [w, setW] = useState(lockWorld);
  const [result, setResult] = useState<Exploration | null>(null);
  const dead = deadlocked(th, w);
  const fin = allDone(th, w);
  const safe = !!result && !result.counts.deadlock;
  const done = round === 0 ? dead : round === 1 ? safe : false;
  useRoundAdvance(
    done,
    round,
    2,
    () => {
      setRound((r) => r + 1);
      setW(lockWorld());
    },
    1800,
  );
  useSolveWhen(round >= 2, onSolve, solved);
  useEffect(() => {
    if (dead) sfx("fail");
  }, [dead]);
  const holder = (lock: string) => {
    for (let i = 0; i < th.length; i++) {
      const ran = th[i]!.ops.slice(0, w.pc[i]);
      const got =
        ran.filter((o) => o.k === "WAIT" && o.s === lock).length -
        ran.filter((o) => o.k === "SIGNAL" && o.s === lock).length;
      if (got > 0) return th[i]!.name;
    }
    return null;
  };
  const reset = () => {
    sfx("click");
    setW(lockWorld());
  };
  const LOCKS: [string, Text][] = [
    ["a", T("Ana's account", "conta da Ana", "compte d’Ana")],
    ["k", T("Kofi's account", "conta do Kofi", "compte de Kofi")],
  ];
  return (
    <div className="forge-w">
      <Goal
        text={
          round === 0
            ? T(
                "Two transfers each lock both accounts. Step them so they get stuck forever (a deadlock).",
                "Duas transferências travam as duas contas. Dê os passos para que fiquem presas para sempre (um deadlock).",
                "Deux virements verrouillent les deux comptes. Fais-les se bloquer pour toujours (interblocage).",
              )
            : T(
                "Fix it: swap the lock order so no order of steps can ever deadlock, then attack.",
                "Conserte: troque a ordem das travas para que nenhuma ordem de passos dê deadlock, e ataque.",
                "Répare : change l’ordre des verrous pour qu’aucun ordre ne bloque, puis attaque.",
              )
        }
        done={solved}
        sub={`${Math.min(round, 2)}/2`}
      />
      <div className="w-row center">
        {LOCKS.map(([l, name]) => {
          const h = round === 0 ? holder(l) : null;
          return (
            <div key={l} className={`sys-lock${h ? " held" : ""}${dead ? " dead" : ""}`}>
              <span>{h ? "🔒" : "🔓"}</span>
              <b>{t(name)}</b>
              <small>
                {h ? `${t(T("held by", "com", "tenu par"))} ${h}` : t(T("free", "livre", "libre"))}
              </small>
            </div>
          );
        })}
      </div>
      {round === 0 ? (
        <>
          <div className="sys-race two">
            {th.map((_, i) => (
              <ThreadCard
                key={i}
                th={th}
                w={w}
                i={i}
                onStep={() => {
                  sfx("tick");
                  setW(stepWorld(th, w, i));
                }}
              />
            ))}
          </div>
          {dead && (
            <p className="sys-verdict bad-text sys-pulse">
              🔁{" "}
              {t(
                T(
                  "DEADLOCK! Each holds one account and waits for the other's. Nobody will ever move again.",
                  "DEADLOCK! Cada um segura uma conta e espera a do outro. Ninguém vai se mexer nunca mais.",
                  "INTERBLOCAGE ! Chacun tient un compte et attend l’autre. Plus rien ne bougera.",
                ),
              )}
            </p>
          )}
          {fin && (
            <div className="sys-alert">
              <span>
                {t(
                  T(
                    "Both finished — no deadlock this time. Try a different order!",
                    "Os dois terminaram — sem deadlock desta vez. Tente outra ordem!",
                    "Les deux ont fini. Essaie un autre ordre !",
                  ),
                )}
              </span>
              <button className="btn sm" onClick={reset}>
                ⟲
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="sys-race two">
            {th.map((T0, i) => (
              <div key={i} className={`sys-thread t${i}`}>
                <div className="sys-thead">
                  <b>{T0.name}</b>
                </div>
                <ol className="sys-code mono">
                  {T0.ops.map((op, k) => (
                    <li key={k} className={op.k === "WAIT" || op.k === "SIGNAL" ? "sem" : ""}>
                      {opText(op)}
                    </li>
                  ))}
                </ol>
                <button
                  className="btn sys-wide"
                  disabled={round >= 2}
                  onClick={() => {
                    sfx("click");
                    setResult(null);
                    setSwap(i === 0 ? [!swap[0], swap[1]] : [swap[0], !swap[1]]);
                  }}
                >
                  ⇅ {t(T("swap lock order", "trocar ordem das travas", "inverser les verrous"))}
                </button>
              </div>
            ))}
          </div>
          <div className="w-row center">
            <button
              className="btn primary sys-wide"
              onClick={() => {
                const r = explore(th, lockWorld(), () => "ok");
                setResult(r);
                sfx(r.counts.deadlock ? "fail" : "unlock");
              }}
            >
              😈{" "}
              {t(
                T(
                  "Attack: try every order",
                  "Atacar: testar toda ordem",
                  "Attaque : tous les ordres",
                ),
              )}
            </button>
          </div>
          {result && (
            <div className="sys-report">
              <div>
                {t(T("Tried", "Testou", "Testé"))} <b>{fmtBig(result.paths)}</b>{" "}
                {t(T("possible orders.", "ordens possíveis.", "ordres possibles."))}{" "}
                {result.counts.deadlock ? (
                  <span className="bad-text">🔒 {result.counts.deadlock}× deadlock</span>
                ) : (
                  <span className="good">
                    ✓ {t(T("no deadlock, ever.", "nunca dá deadlock.", "jamais d’interblocage."))}
                  </span>
                )}
              </div>
              {result.counts.deadlock ? (
                <TraceChips th={th} init={lockWorld()} trace={result.examples.deadlock!} />
              ) : null}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SyncBuffer({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [v, setV] = useState({ spaces: 1, items: 1, mutex: 1 });
  const [res, setRes] = useState<ReturnType<typeof bufCheck> | null>(null);
  const [k, setK] = useState(0);
  const win = !!res && res.overwrite && res.empty && res.deadlock && res.full;
  useSolveWhen(win, onSolve, solved);
  const init = useMemo(() => bufWorld(v.spaces, v.items, v.mutex), [v]);
  const trace = useMemo(() => {
    if (!res) return [];
    const ex = res.ex.examples;
    return ex["!overwrite"] ?? ex["!empty"] ?? ex.deadlock ?? ex.ok ?? [];
  }, [res]);
  const rp = useMemo(() => replay(BUF_THREADS, init, trace), [init, trace]);
  const cur = rp.worlds[Math.min(k, rp.worlds.length - 1)]!;
  const set = (key: keyof typeof v) => (x: number) => {
    setRes(null);
    setV({ ...v, [key]: x });
  };
  const test = () => {
    const r = bufCheck(v.spaces, v.items, v.mutex);
    setRes(r);
    setK(0);
    sfx(r.overwrite && r.empty && r.deadlock && r.full ? "unlock" : "fail");
  };
  const checks: [boolean, Text][] = res
    ? [
        [
          res.overwrite,
          T(
            "never overwrites an item (buffer overflow)",
            "nunca sobrescreve um item (estouro)",
            "jamais d’écrasement",
          ),
        ],
        [
          res.empty,
          T(
            "never takes from an empty slot",
            "nunca tira de uma vaga vazia",
            "jamais de lecture à vide",
          ),
        ],
        [res.deadlock, T("never gets stuck", "nunca trava", "jamais bloqué")],
        [res.full, T("uses both slots", "usa as duas vagas", "utilise les deux cases")],
      ]
    : [];
  const last = k > 0 ? rp.steps[k - 1] : undefined;
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Two bakers 🧑‍🍳 put loaves on a 2-slot shelf; a customer 🛒 takes them. Choose the semaphores' starting values so nothing ever goes wrong.",
          "Dois padeiros 🧑‍🍳 põem pães numa prateleira de 2 vagas; um cliente 🛒 os retira. Escolha os valores iniciais dos semáforos para nada dar errado.",
          "Deux boulangers 🧑‍🍳 posent des pains sur une étagère à 2 places ; un client 🛒 les prend. Choisis les valeurs initiales des sémaphores.",
        )}
        done={solved}
      />
      <div className="sys-race two">
        <div className="sys-thread ">
          <div className="sys-thead">
            <b>🧑‍🍳 P1, P2 ×2</b>
          </div>
          <ol className="sys-code mono">
            {PROD_ITEM.map((op, i) => (
              <li key={i} className={op.k === "WAIT" || op.k === "SIGNAL" ? "sem" : ""}>
                {opText(op)}
              </li>
            ))}
          </ol>
        </div>
        <div className="sys-thread t1">
          <div className="sys-thead">
            <b>🛒 C ×4</b>
          </div>
          <ol className="sys-code mono">
            {CONS_ITEM.map((op, i) => (
              <li key={i} className={op.k === "WAIT" || op.k === "SIGNAL" ? "sem" : ""}>
                {opText(op)}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="w-row center">
        <Stepper label="spaces" value={v.spaces} set={set("spaces")} />
        <Stepper label="items" value={v.items} set={set("items")} />
        <Stepper label="mutex" value={v.mutex} set={set("mutex")} />
      </div>
      <div className="w-row center">
        <button className="btn primary sys-wide" onClick={test}>
          😈{" "}
          {t(
            T(
              "Stress test: every order",
              "Teste de estresse: toda ordem",
              "Test : tous les ordres",
            ),
          )}
        </button>
      </div>
      {res && (
        <div className="sys-report">
          <div>
            {t(T("Tried", "Testou", "Testé"))} <b>{fmtBig(res.ex.paths)}</b>{" "}
            {t(T("possible orders.", "ordens possíveis.", "ordres possibles."))}
          </div>
          <div className="sys-checks">
            {checks.map(([ok, label], i) => (
              <span key={i} className={`chip-pill${ok ? " got" : " sys-badpill"}`}>
                {ok ? "✓" : "✗"} {t(label)}
              </span>
            ))}
          </div>
          <div className="sys-replay">
            <small>
              {win
                ? t(T("A sample run:", "Uma execução de exemplo:", "Une exécution :"))
                : t(
                    T(
                      "Replay a failing run:",
                      "Reveja uma execução que falha:",
                      "Rejoue un échec :",
                    ),
                  )}
            </small>
            <div className="sys-shelf">
              {cur.buf.map((b, i) => (
                <div
                  key={i}
                  className={`sys-bslot${b ? ` forge-p${b}` : ""}${cur.error && i === cur.reg[last?.i ?? 0] ? " err" : ""}`}
                >
                  {b ? "🍞" : ""}
                  <small>{b ? `P${b}` : i}</small>
                </div>
              ))}
              <div className="sys-semvals mono">
                {Object.entries(cur.sem).map(([s, x]) => (
                  <span key={s}>
                    {s}={x}
                  </span>
                ))}
              </div>
            </div>
            <div className="sys-laststep mono">
              {last ? (
                <>
                  <b>{BUF_THREADS[last.i]!.name}</b> {opText(last.op)}{" "}
                  {cur.error ? (
                    <span className="bad-text">
                      {" "}
                      💥{" "}
                      {cur.error === "overwrite"
                        ? t(T("overwrote a loaf!", "sobrescreveu um pão!", "pain écrasé !"))
                        : t(T("empty slot!", "vaga vazia!", "case vide !"))}
                    </span>
                  ) : null}
                </>
              ) : (
                "…"
              )}
              {k === rp.steps.length && deadlocked(BUF_THREADS, cur) && (
                <span className="bad-text">
                  {" "}
                  🔒{" "}
                  {t(
                    T(
                      "everyone is waiting — stuck!",
                      "todos esperando — travou!",
                      "tout le monde attend !",
                    ),
                  )}
                </span>
              )}
            </div>
            <Slider
              value={k}
              min={0}
              max={rp.steps.length}
              onChange={setK}
              label={t(T("step", "passo", "pas"))}
              format={(x) => `${x}/${rp.steps.length}`}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* =====================================================================
 * CONTENT
 * ===================================================================== */

export const content: TopicContent[] = [
  {
    id: "models",
    sections: [
      {
        id: "tm",
        title: T(
          "A machine with a pencil and an endless tape",
          "Uma máquina com lápis e uma fita sem fim",
          "Une machine avec un crayon et un ruban sans fin",
        ),
        simple: T(
          "A Turing machine is the simplest computer imaginable: a head that reads one square of a long tape, writes a symbol, steps left or right, and switches its 'mood' (its state). A tiny table of rules decides everything — and that was enough to flip every bit.",
          "Uma máquina de Turing é o computador mais simples que dá para imaginar: uma cabeça que lê um quadradinho de uma fita longa, escreve um símbolo, anda para a esquerda ou direita e muda de 'humor' (seu estado). Uma tabelinha de regras decide tudo — e isso bastou para inverter todos os bits.",
        ),
        deeper: T(
          "Formally, a TM is a finite control — states Q and a transition function δ: Q × Γ → Γ × {L, R} × Q — attached to an unbounded tape over the alphabet Γ (with a blank). A configuration is (state, tape, head position) and each step rewrites exactly one cell. The table is the program; the tape is unbounded memory. That split between finite control and unbounded storage is precisely what separates a TM from an FSM. Your flipper takes n + 1 steps on an n-bit input.",
          "Formalmente, uma MT é um controle finito — estados Q e uma função de transição δ: Q × Γ → Γ × {E, D} × Q — ligado a uma fita ilimitada sobre o alfabeto Γ (com um branco). Uma configuração é (estado, fita, posição da cabeça) e cada passo reescreve exatamente uma célula. A tabela é o programa; a fita é memória ilimitada. Essa divisão entre controle finito e armazenamento ilimitado é exatamente o que separa uma MT de uma FSM. Seu inversor leva n + 1 passos numa entrada de n bits.",
        ),
        widget: "tm-flip",
      },
      {
        id: "increment",
        title: T("Counting with a carry", "Contando com o vai-um", "Compter avec la retenue"),
        simple: T(
          "To add 1, the machine walks to the right end of the number, then walks back turning 1s into 0s until it finds a 0 or an empty square to turn into 1 — exactly the carry you do on paper.",
          "Para somar 1, a máquina anda até o fim do número e depois volta transformando 1s em 0s até achar um 0 ou um quadrado vazio para virar 1 — exatamente o vai-um que você faz no papel.",
        ),
        deeper: T(
          "State remembers the phase (seeking the end vs. propagating the carry) while the tape holds the data. The worst case, all ones, takes about 2n + 2 steps and grows the number by one cell — something an FSM with a fixed-width output cannot do. Composing small machines like increment, compare and copy yields arithmetic and, in principle, any algorithm: the Church–Turing thesis states that every effectively computable function is computable by some TM.",
          "O estado lembra a fase (procurando o fim vs. propagando o vai-um) enquanto a fita guarda os dados. O pior caso, só uns, leva cerca de 2n + 2 passos e aumenta o número em uma célula — algo que uma FSM de saída com largura fixa não consegue. Compondo máquinas pequenas como incrementar, comparar e copiar obtemos aritmética e, em princípio, qualquer algoritmo: a tese de Church–Turing diz que toda função efetivamente computável é computável por alguma MT.",
        ),
        widget: "tm-inc",
      },
      {
        id: "decide",
        title: T(
          "Machines that answer yes or no",
          "Máquinas que respondem sim ou não",
          "Des machines qui répondent oui ou non",
        ),
        simple: T(
          "Some machines don't compute a number — they give a verdict by stopping in YES or in NO. Yours remembers 'even so far' or 'odd so far' in its state and switches every time it sees a 1.",
          "Algumas máquinas não calculam um número — dão um veredito parando em SIM ou em NÃO. A sua lembra 'par até aqui' ou 'ímpar até aqui' no estado e troca toda vez que vê um 1.",
        ),
        deeper: T(
          "A TM decides a language L if it halts on every input, in the accept state exactly when the input is in L. Parity needs only two states and never writes: it is really an FSM reading the tape as an input stream. The languages decidable by such single left-to-right finite-state scans are exactly the regular languages. A machine that halts and accepts on members of L but may loop forever on non-members only recognises (semi-decides) L.",
          "Uma MT decide uma linguagem L se para em toda entrada, no estado de aceitação exatamente quando a entrada está em L. Paridade precisa só de dois estados e nunca escreve: na verdade é uma FSM lendo a fita como fluxo de entrada. As linguagens decidíveis por tais varreduras de estados finitos, da esquerda para a direita, são exatamente as linguagens regulares. Uma máquina que para e aceita os membros de L mas pode rodar para sempre nos não membros apenas reconhece (semidecide) L.",
        ),
        widget: "tm-parity",
      },
      {
        id: "fsm-limit",
        title: T(
          "What a finite machine can't count",
          "O que uma máquina finita não consegue contar",
          "Ce qu’une machine finie ne sait pas compter",
        ),
        simple: T(
          "A machine with 8 states can only tell 8 situations apart. Give it more a's than it can count and two different words look identical to it, so it must get one wrong. The Turing machine crosses off one a and one b at a time on its tape, so it never runs out of memory.",
          "Uma máquina com 8 estados só distingue 8 situações. Dê mais a's do que ela consegue contar e duas palavras diferentes parecem iguais para ela, então ela erra uma delas. A máquina de Turing risca um a e um b de cada vez na fita, então nunca fica sem memória.",
        ),
        deeper: T(
          "L = {aⁿbⁿ} is not regular. Pigeonhole argument: a k-state DFA reading a, a², …, aᵏ⁺¹ must repeat a state, so some aⁱ and aʲ (i ≠ j) reach the same state; then aⁱbⁱ and aʲbⁱ get the same verdict although only one is in L. This is the pumping lemma in disguise. A TM decides L in O(n²) steps by pairing a→X with b→Y; its unbounded tape is the counter the FSM lacks. Real computers are, strictly, enormous FSMs, but with 2^(billions) states the TM is the useful model.",
          "L = {aⁿbⁿ} não é regular. Argumento da casa dos pombos: um AFD de k estados lendo a, a², …, aᵏ⁺¹ precisa repetir um estado, então algum aⁱ e aʲ (i ≠ j) chegam ao mesmo estado; daí aⁱbⁱ e aʲbⁱ recebem o mesmo veredito, embora só um esteja em L. É o lema do bombeamento disfarçado. Uma MT decide L em O(n²) passos pareando a→X com b→Y; sua fita ilimitada é o contador que falta à FSM. Computadores reais são, a rigor, FSMs enormes, mas com 2^(bilhões) de estados a MT é o modelo útil.",
        ),
        widget: "tm-anbn",
      },
      {
        id: "halting",
        title: T("Will it ever stop?", "Será que um dia ela para?", "S’arrêtera-t-elle un jour ?"),
        simple: T(
          "Some machines stop quickly, some take ages, and some run forever. You can run one and watch — but while it's still going, you can't always tell whether it will ever stop. Amazingly, no program can answer that question correctly for every machine.",
          "Algumas máquinas param rápido, outras demoram muito e outras rodam para sempre. Você pode rodar e observar — mas enquanto ela continua, nem sempre dá para saber se um dia vai parar. Incrível: nenhum programa consegue responder isso corretamente para toda máquina.",
        ),
        deeper: T(
          "A universal TM U reads ⟨M, x⟩ from its tape and simulates M on x: one fixed machine runs every program, the idea behind stored-program computers. Turing showed HALT = {⟨M, x⟩ : M halts on x} is undecidable by diagonalisation: given a supposed decider H, build D(M) = 'if H(M, M) says halts then loop, else halt'; D(D) contradicts itself. Simulation only semi-decides halting. Busy-beaver step counts outgrow every computable function: the 4-state champion you ran halts after 107 steps, the 5-state one after 47,176,870.",
          "Uma MT universal U lê ⟨M, x⟩ da fita e simula M sobre x: uma única máquina fixa roda qualquer programa, a ideia por trás dos computadores de programa armazenado. Turing mostrou por diagonalização que PARADA = {⟨M, x⟩ : M para em x} é indecidível: dado um suposto decisor H, construa D(M) = 'se H(M, M) diz que para, entre em laço; senão pare'; D(D) contradiz a si mesma. Simular só semidecide a parada. O número de passos dos castores ocupados cresce mais que qualquer função computável: o campeão de 4 estados que você rodou para após 107 passos, o de 5 estados após 47.176.870.",
        ),
        widget: "tm-halt",
      },
    ],
    widgets: {
      "tm-flip": TMFlip,
      "tm-inc": TMInc,
      "tm-parity": TMParity,
      "tm-anbn": TMAnBn,
      "tm-halt": TMHalt,
    },
  },
  {
    id: "os",
    sections: [
      {
        id: "timer",
        title: T("Taking the CPU back", "Retomando a CPU", "Reprendre le processeur"),
        simple: T(
          "If one program loops forever, nobody else gets a turn — unless a timer rings. Every few milliseconds the timer interrupts the CPU and hands control to the operating system, which can give someone else a go. Short turns feel snappy but waste time switching; long turns waste less but feel laggy.",
          "Se um programa entra em laço infinito, ninguém mais tem vez — a não ser que um timer toque. A cada poucos milissegundos o timer interrompe a CPU e entrega o controle ao sistema operacional, que pode dar a vez a outro. Turnos curtos parecem ágeis mas gastam tempo trocando; turnos longos gastam menos mas parecem lentos.",
        ),
        deeper: T(
          "Preemptive multitasking rests on a periodic timer interrupt: the hardware saves the PC (into XP on the Beta), enters supervisor mode and jumps to the kernel's handler, so no user program can keep the CPU. With quantum q, switch cost s and N runnable processes, the overhead is s / (q + s) and the worst-case wait before a process runs again is about (N − 1)(q + s). Picking q trades throughput against latency; typical quanta are 1–100 ms while a switch costs microseconds.",
          "A multitarefa preemptiva depende de uma interrupção periódica do timer: o hardware salva o PC (no XP, no Beta), entra em modo supervisor e salta para o tratador do kernel, então nenhum programa de usuário segura a CPU. Com quantum q, custo de troca s e N processos prontos, o overhead é s / (q + s) e a pior espera até um processo rodar de novo é cerca de (N − 1)(q + s). Escolher q troca vazão por latência; quanta típicos vão de 1 a 100 ms, enquanto uma troca custa microssegundos.",
        ),
        widget: "os-timer",
      },
      {
        id: "switch",
        title: T("The context switch", "A troca de contexto", "La commutation de contexte"),
        simple: T(
          "When the OS swaps programs, it must copy every register of the old program into its save box (the process control block) before loading the new program's registers. Load too early and the old values are gone forever.",
          "Quando o SO troca de programa, ele precisa copiar cada registrador do programa antigo para a caixa dele (o bloco de controle do processo) antes de carregar os registradores do novo. Carregue cedo demais e os valores antigos somem para sempre.",
        ),
        deeper: T(
          "A process's state is its registers (PC, SP, general-purpose), its address-space mapping (page-table base) and kernel bookkeeping, all kept in its Process Control Block. The interrupt handler saves the user registers into the current PCB, the scheduler picks the next process, and its registers and page-table pointer are restored before a return-from-interrupt (JMP(XP) on the Beta). Each process thus sees a virtual CPU that never notices the gap; the price is a few hundred instructions plus cache and TLB disruption.",
          "O estado de um processo são seus registradores (PC, SP, de uso geral), o mapeamento do espaço de endereços (base da tabela de páginas) e a contabilidade do kernel, tudo guardado no Bloco de Controle de Processo. O tratador de interrupção salva os registradores do usuário no PCB atual, o escalonador escolhe o próximo processo, e seus registradores e ponteiro de tabela de páginas são restaurados antes de um retorno de interrupção (JMP(XP) no Beta). Assim cada processo vê uma CPU virtual que nunca percebe a pausa; o preço é algumas centenas de instruções e perturbação na cache e no TLB.",
        ),
        widget: "os-ctx",
      },
      {
        id: "schedule",
        title: T("You are the scheduler", "Você é o escalonador", "Tu es l’ordonnanceur"),
        simple: T(
          "The scheduler decides who gets the next turn. Letting the keyboard go first keeps typing instant, while the big job uses all the leftover turns. Strict taking-turns is fair, but makes everyone a little late.",
          "O escalonador decide quem tem a próxima vez. Deixar o teclado ir primeiro mantém a digitação instantânea, enquanto o trabalho grande usa as sobras. Revezamento estrito é justo, mas atrasa todo mundo um pouco.",
        ),
        deeper: T(
          "Scheduling policies trade throughput, latency and fairness. First-come-first-served minimises switches but suffers the convoy effect; round-robin bounds waiting to (N − 1)·q but ignores urgency; strict priority gives interactive tasks low latency but can starve low-priority work, as your backup was. Real schedulers use aging or multilevel feedback queues that boost long-waiting processes and demote CPU hogs. Interactive processes are typically I/O-bound: short CPU bursts between long waits.",
          "Políticas de escalonamento equilibram vazão, latência e justiça. Primeiro-a-chegar-primeiro-servido minimiza trocas mas sofre o efeito comboio; round-robin limita a espera a (N − 1)·q mas ignora urgência; prioridade estrita dá baixa latência às tarefas interativas mas pode deixar as de baixa prioridade sem CPU (inanição), como seu backup. Escalonadores reais usam envelhecimento ou filas multinível com realimentação, que promovem quem espera muito e rebaixam quem monopoliza a CPU. Processos interativos costumam ser limitados por E/S: rajadas curtas de CPU entre longas esperas.",
        ),
        widget: "os-scheduler",
      },
      {
        id: "modes",
        title: T(
          "User mode, kernel mode and system calls",
          "Modo usuário, modo kernel e chamadas de sistema",
          "Mode utilisateur, mode noyau et appels système",
        ),
        simple: T(
          "Ordinary programs run in 'user mode', where touching devices or the timer is forbidden. If they try, the CPU stops them and calls the OS — a trap. To ask for something properly, a program knocks on the OS's door with a system call.",
          "Programas comuns rodam em 'modo usuário', onde mexer em dispositivos ou no timer é proibido. Se tentarem, a CPU os para e chama o SO — um trap. Para pedir algo do jeito certo, o programa bate na porta do SO com uma chamada de sistema.",
        ),
        deeper: T(
          "A mode bit (the Beta's supervisor bit, PC[31]) gates privileged operations: device I/O, enabling interrupts, changing the MMU's page map. An illegal operation from user mode raises an exception into the kernel instead of executing. A system call (SVC on the Beta) is a deliberate trap that enters the kernel only at a fixed entry point, so user code obtains privileged services solely through vetted handlers that validate their arguments. The kernel returns with JMP(XP), dropping back to user mode — this is the foundation of isolation between processes.",
          "Um bit de modo (o bit de supervisor do Beta, PC[31]) controla operações privilegiadas: E/S de dispositivos, habilitar interrupções, mudar o mapa de páginas da MMU. Uma operação ilegal em modo usuário gera uma exceção para o kernel em vez de executar. Uma chamada de sistema (SVC no Beta) é um trap proposital que entra no kernel só por um ponto de entrada fixo, então o código de usuário obtém serviços privilegiados apenas por tratadores confiáveis que validam os argumentos. O kernel retorna com JMP(XP), voltando ao modo usuário — essa é a base do isolamento entre processos.",
        ),
        widget: "os-gate",
      },
    ],
    widgets: {
      "os-timer": OSTimer,
      "os-ctx": OSCtx,
      "os-scheduler": OSScheduler,
      "os-gate": OSGate,
    },
  },
  {
    id: "sync",
    sections: [
      {
        id: "race",
        title: T("Race conditions", "Condições de corrida", "Situations de compétition"),
        simple: T(
          "Ana and Kofi deposit money at the same instant. Each one reads the balance, adds their money and writes it back. If both read before either writes, one deposit vanishes — the bank lost money just because of bad timing!",
          "Ana e Kofi depositam dinheiro no mesmo instante. Cada um lê o saldo, soma seu dinheiro e escreve de volta. Se os dois lerem antes que qualquer um escreva, um depósito some — o banco perdeu dinheiro só por causa do momento errado!",
        ),
        deeper: T(
          "balance += x compiles to LD, ADD, ST: a read-modify-write that is not atomic. The interleaving LD₁ LD₂ … ST₁ ST₂ is a lost update — the result depends on scheduling, which is the definition of a race condition. Two 3-instruction threads have C(6, 3) = 20 interleavings and only some are wrong, which is why races hide during testing and strike in production. Correctness requires that the critical section (the whole read-modify-write) appear to execute atomically.",
          "saldo += x vira LD, ADD, ST: uma leitura-modificação-escrita que não é atômica. A intercalação LD₁ LD₂ … ST₁ ST₂ é uma atualização perdida — o resultado depende do escalonamento, que é a definição de condição de corrida. Duas threads de 3 instruções têm C(6, 3) = 20 intercalações e só algumas dão errado, por isso corridas se escondem nos testes e atacam em produção. A correção exige que a seção crítica (toda a leitura-modificação-escrita) pareça executar atomicamente.",
        ),
        widget: "sync-race",
      },
      {
        id: "semaphores",
        title: T(
          "Semaphores: one at a time",
          "Semáforos: um de cada vez",
          "Sémaphores : un à la fois",
        ),
        simple: T(
          "A semaphore is like the single key to a bathroom: WAIT takes the key (or waits for it) and SIGNAL hands it back. Put WAIT before the money code and SIGNAL after it, start with exactly one key, and only one person is ever inside.",
          "Um semáforo é como a única chave de um banheiro: WAIT pega a chave (ou espera por ela) e SIGNAL devolve. Ponha WAIT antes do código do dinheiro e SIGNAL depois, comece com exatamente uma chave, e só uma pessoa fica lá dentro de cada vez.",
        ),
        deeper: T(
          "Dijkstra's semaphore is an integer S ≥ 0 with two atomic operations: WAIT(S) blocks until S > 0 then decrements it; SIGNAL(S) increments it, waking a waiter. Initialised to 1 it gives mutual exclusion; 0 means nobody can enter; 2 admits two threads and protects nothing. WAIT itself must be atomic, which needs hardware help — disabling interrupts on a uniprocessor, or an atomic test-and-set / compare-and-swap on multicores. Checking every interleaving, as the attacker did, is what model checkers do for real concurrent code.",
          "O semáforo de Dijkstra é um inteiro S ≥ 0 com duas operações atômicas: WAIT(S) bloqueia até S > 0 e então decrementa; SIGNAL(S) incrementa, acordando quem espera. Iniciado em 1 dá exclusão mútua; 0 significa que ninguém entra; 2 deixa entrar duas threads e não protege nada. O próprio WAIT precisa ser atômico, o que exige ajuda do hardware — desligar interrupções num monoprocessador, ou um test-and-set / compare-and-swap atômico em multinúcleos. Testar toda intercalação, como o atacante fez, é o que verificadores de modelos fazem com código concorrente real.",
        ),
        widget: "sync-sem",
      },
      {
        id: "deadlock",
        title: T(
          "Deadlock: stuck forever",
          "Deadlock: presos para sempre",
          "Interblocage : coincés pour toujours",
        ),
        simple: T(
          "Two threads each grabbed one lock and now wait for the other's lock — forever. The fix is surprisingly simple: everyone grabs the locks in the same order.",
          "Duas threads pegaram uma trava cada e agora esperam a trava da outra — para sempre. A solução é surpreendentemente simples: todo mundo pega as travas na mesma ordem.",
        ),
        deeper: T(
          "Deadlock requires four conditions at once (Coffman): mutual exclusion, hold-and-wait, no preemption and circular wait. Breaking any one prevents it. A global lock order breaks the cycle: every waits-for edge points 'uphill' in the order, so a chain of waiting can never loop back. Alternatives include acquiring all locks atomically, try-lock with timeout and back-off, or detecting cycles in the waits-for graph and rolling back a victim.",
          "Deadlock exige quatro condições ao mesmo tempo (Coffman): exclusão mútua, segurar-e-esperar, sem preempção e espera circular. Quebrar qualquer uma o evita. Uma ordem global de travas quebra o ciclo: toda aresta de espera aponta 'morro acima' na ordem, então uma cadeia de esperas nunca fecha um laço. Alternativas incluem adquirir todas as travas atomicamente, try-lock com tempo limite e recuo, ou detectar ciclos no grafo de espera e desfazer uma vítima.",
        ),
        widget: "sync-deadlock",
      },
      {
        id: "buffer",
        title: T(
          "Producers, consumers and a tiny shelf",
          "Produtores, consumidores e uma prateleira pequena",
          "Producteurs, consommateurs et une petite étagère",
        ),
        simple: T(
          "One semaphore counts free slots, one counts loaves, and one lets a single worker touch the shelf at a time. Start them at 2, 0 and 1 and nothing overflows, nobody grabs from an empty slot, and nobody gets stuck.",
          "Um semáforo conta vagas livres, outro conta pães e outro deixa só um trabalhador mexer na prateleira de cada vez. Comece com 2, 0 e 1 e nada transborda, ninguém pega de uma vaga vazia e ninguém trava.",
        ),
        deeper: T(
          "The classic bounded-buffer solution uses spaces = N, items = 0 and mutex = 1. Producer: WAIT(spaces); WAIT(mutex); insert; SIGNAL(mutex); SIGNAL(items) — the consumer mirrors it. Counting semaphores enforce precedence constraints (no take before a put, no put into a full buffer), while the binary mutex protects the shared index updates. Reverse the order to WAIT(mutex) before WAIT(spaces) and a producer can sleep while holding the mutex, deadlocking the consumer that would free a slot.",
          "A solução clássica do buffer limitado usa spaces = N, items = 0 e mutex = 1. Produtor: WAIT(spaces); WAIT(mutex); insere; SIGNAL(mutex); SIGNAL(items) — o consumidor espelha isso. Semáforos contadores impõem restrições de precedência (não retirar antes de pôr, não pôr num buffer cheio), enquanto o mutex binário protege a atualização dos índices compartilhados. Inverta para WAIT(mutex) antes de WAIT(spaces) e um produtor pode dormir segurando o mutex, travando o consumidor que liberaria uma vaga.",
        ),
        widget: "sync-buffer",
      },
    ],
    widgets: {
      "sync-race": SyncRace,
      "sync-sem": SyncSem,
      "sync-deadlock": SyncDeadlock,
      "sync-buffer": SyncBuffer,
    },
  },
];
