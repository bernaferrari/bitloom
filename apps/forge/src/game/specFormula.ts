import type { Level } from "./levels";

/*
 * A puzzle's spec as a formula ("Y = A · B"), the way a datasheet states it.
 *
 * Combinational puzzles with up to four 1-bit inputs derive it from the truth table itself, so the
 * formula can never disagree with the checker: a literal, a parity (⊕), a negated product or sum
 * (NAND / NOR), else the minimal sum of products. Wider puzzles with a well-known meaning use a
 * fixed line; everything else (memory, CPUs, pictures) states its goal in words instead.
 *
 * Notation: · AND, + OR, ⊕ XOR, ¬ NOT. A lone product is spaced ("A · B"); inside a sum it is tight
 * ("A·B + A·C"), the way a datasheet sets it. Arithmetic lines use + − × on whole numbers.
 */

const MAX_TERMS = 4;
const MAX_LINE = 34;

/** Puzzles whose pins are buses: a line that states the arithmetic, checked by hand against the level. */
const FIXED: Record<string, string[]> = {
  parity: ["P = X3 ⊕ X2 ⊕ X1 ⊕ X0"],
  mux4: ["Y = S ? B : A"],
  adder4: ["{C, S} = A + B"],
  adder8: ["{C, S} = A + B"],
  addc4: ["{Cout, S} = A + B + Cin"],
  repeat4: ["{Cout, S} = A + B + Cin"],
  upgrade: ["{Cout, S} = A + B + Cin"],
  cla4: ["{C, S} = A + B"],
  inc4: ["{C, Y} = X + 1"],
  negate: ["Y = −X = ¬X + 1"],
  sub4: ["D = A − B"],
  eq4: ["E = (A == B)"],
  lt4: ["L = (A < B)"],
  lts4: ["L = (A < B), signed"],
  mul2: ["P = A × B"],
  mul4: ["P = A × B"],
};

type Term = { mask: number; value: number };

const popcount = (n: number) => {
  let c = 0;
  for (let x = n; x; x &= x - 1) c++;
  return c;
};

/** Prime implicants of `ones` (minterms) over `n` variables, `dc` don't-cares excluded. */
function primes(ones: number[], n: number): Term[] {
  let current = new Map<string, Term & { used: boolean }>();
  for (const m of ones) current.set(`${(1 << n) - 1}:${m}`, { mask: (1 << n) - 1, value: m, used: false });
  const out: Term[] = [];
  while (current.size) {
    const next = new Map<string, Term & { used: boolean }>();
    const list = [...current.values()];
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i]!;
        const b = list[j]!;
        if (a.mask !== b.mask) continue;
        const diff = a.value ^ b.value;
        if (popcount(diff) !== 1) continue;
        a.used = b.used = true;
        const mask = a.mask & ~diff;
        const value = a.value & mask;
        next.set(`${mask}:${value}`, { mask, value, used: false });
      }
    for (const t of list) if (!t.used) out.push({ mask: t.mask, value: t.value });
    current = next;
  }
  return out;
}

const covers = (t: Term, m: number) => (m & t.mask) === t.value;
const literals = (t: Term) => popcount(t.mask);

/** The smallest set of prime implicants covering every minterm (fewest terms, then fewest literals). */
function minimalCover(ones: number[], n: number): Term[] {
  const ps = primes(ones, n);
  let best: Term[] | null = null;
  const cost = (ts: Term[]) => ts.length * 100 + ts.reduce((s, t) => s + literals(t), 0);
  // At most 4 variables: a handful of primes, so trying every subset is instant.
  const limit = 1 << ps.length;
  for (let set = 1; set < limit && ps.length <= 16; set++) {
    const chosen = ps.filter((_, i) => set & (1 << i));
    if (best && chosen.length > best.length) continue;
    if (!ones.every((m) => chosen.some((t) => covers(t, m)))) continue;
    if (!best || cost(chosen) < cost(best)) best = chosen;
  }
  return best ?? [];
}

function termText(t: Term, names: string[], tight = false) {
  const n = names.length;
  const lits: string[] = [];
  for (let i = 0; i < n; i++) {
    const bit = 1 << (n - 1 - i);
    if (!(t.mask & bit)) continue;
    lits.push(t.value & bit ? names[i]! : `¬${names[i]}`);
  }
  return lits.join(tight ? "·" : " · ");
}

/** One output's truth column (bit `row` set when the output is 1 on that row) as a formula's right side. */
export function expressionOf(column: boolean[], names: string[]): string | null {
  const n = names.length;
  const rows = 1 << n;
  const ones = [...Array(rows).keys()].filter((r) => column[r]);
  if (ones.length === 0) return "0";
  if (ones.length === rows) return "1";
  // Parity over any subset of the inputs (XOR, XNOR, three-way parity).
  for (let subset = 3; subset < rows; subset++) {
    if (popcount(subset) < 2) continue;
    const parity = (r: number) => popcount(r & subset) % 2 === 1;
    const same = column.every((v, r) => v === parity(r));
    const inverse = column.every((v, r) => v === !parity(r));
    if (!same && !inverse) continue;
    const vars = names.filter((_, i) => subset & (1 << (n - 1 - i))).join(" ⊕ ");
    return same ? vars : `¬(${vars})`;
  }
  const sop = minimalCover(ones, n);
  const zeros = [...Array(rows).keys()].filter((r) => !column[r]);
  const off = minimalCover(zeros, n);
  // NAND-like: the zeros are one product term. ¬(A · B) reads better than ¬A + ¬B.
  if (sop.length > 1 && off.length === 1 && literals(off[0]!) > 1 && off[0]!.value === off[0]!.mask) return `¬(${termText(off[0]!, names)})`;
  // NOR-like: one product of only negated inputs. ¬(A + B) reads better than ¬A · ¬B.
  if (sop.length === 1 && literals(sop[0]!) > 1 && sop[0]!.value === 0) {
    const vars = names.filter((_, i) => sop[0]!.mask & (1 << (n - 1 - i)));
    return `¬(${vars.join(" + ")})`;
  }
  if (!sop.length || sop.length > MAX_TERMS) return null;
  // Terms read in pin order: A before B, a plain input before its inverse.
  const key = (t: Term) => names.map((_, i) => { const bit = 1 << (n - 1 - i); return t.mask & bit ? (t.value & bit ? "0" : "1") : "2"; }).join("");
  return [...sop].sort((a, b) => key(a).localeCompare(key(b))).map((t) => termText(t, names, sop.length > 1)).join(" + ");
}

/** The puzzle's spec as formula lines ("Y = A · B"), or null when it is better said in words. */
export function specFormulas(level: Level): string[] | null {
  if (FIXED[level.id]) return FIXED[level.id]!;
  if (!level.fn || level.steps || level.cpu || level.frame || level.picture) return null;
  if ([...level.inputs, ...level.outputs].some((io) => (io.bits ?? 1) !== 1)) return null;
  const n = level.inputs.length;
  if (n === 0 || n > 4) return null;
  const names = level.inputs.map((io) => io.label);
  const columns = level.outputs.map(() => [] as boolean[]);
  for (let r = 0; r < 1 << n; r++) {
    const ins = names.map((_, i) => (r >> (n - 1 - i)) & 1);
    const out = level.fn(ins);
    level.outputs.forEach((_, k) => (columns[k]![r] = out[k] === 1));
  }
  const lines: string[] = [];
  for (const [k, io] of level.outputs.entries()) {
    const rhs = expressionOf(columns[k]!, names);
    if (rhs === null) return null;
    const line = `${io.label} = ${rhs}`;
    if (line.length > MAX_LINE) return null;
    lines.push(line);
  }
  return lines.length <= 4 ? lines : null;
}

/**
 * The plain-words half of a goal that already states the formula: "Y = A AND B: 1 only when both are 1."
 * gives "1 only when both are 1.". Other goals come back whole.
 */
export function plainGoal(goal: string): string {
  const m = /^[^:：]*=[^:：]*[:：]\s*(.+)$/.exec(goal);
  return m ? m[1]! : goal;
}
