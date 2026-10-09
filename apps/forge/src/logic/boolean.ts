/** A product term: bits in `mask` are "don't care", the rest must equal `value`. */
export interface Implicant {
  value: number;
  mask: number;
}

const popcount = (x: number) => {
  let c = 0;
  while (x) {
    x &= x - 1;
    c++;
  }
  return c;
};

/** Quine–McCluskey minimisation to a sum of products (minterms indexed MSB-first). */
export function minimize(n: number, ones: number[], dontCares: number[] = []): Implicant[] {
  const full = (1 << n) - 1;
  if (ones.length === 0) return [];
  if (ones.length + dontCares.length === 1 << n) return [{ value: 0, mask: full }];
  let terms: Implicant[] = [...new Set([...ones, ...dontCares])].map((m) => ({ value: m, mask: 0 }));
  const primes: Implicant[] = [];
  while (terms.length) {
    const used = new Set<number>();
    const next = new Map<string, Implicant>();
    for (let i = 0; i < terms.length; i++)
      for (let j = i + 1; j < terms.length; j++) {
        const a = terms[i]!;
        const b = terms[j]!;
        if (a.mask !== b.mask) continue;
        const diff = a.value ^ b.value;
        if (popcount(diff) !== 1) continue;
        const t = { value: a.value & ~diff, mask: a.mask | diff };
        next.set(`${t.value}/${t.mask}`, t);
        used.add(i);
        used.add(j);
      }
    terms.forEach((t, i) => {
      if (!used.has(i) && !primes.some((p) => p.value === t.value && p.mask === t.mask)) primes.push(t);
    });
    terms = [...next.values()];
  }
  // Cover: essential primes first, then greedily the prime covering most remaining minterms.
  const covers = (p: Implicant, m: number) => (m & ~p.mask) === (p.value & ~p.mask);
  const remaining = new Set(ones);
  const chosen: Implicant[] = [];
  for (const m of ones) {
    const cands = primes.filter((p) => covers(p, m));
    if (cands.length === 1 && !chosen.includes(cands[0]!)) chosen.push(cands[0]!);
  }
  for (const p of chosen) for (const m of [...remaining]) if (covers(p, m)) remaining.delete(m);
  while (remaining.size) {
    let best: Implicant | null = null;
    let bestN = -1;
    for (const p of primes) {
      let k = 0;
      for (const m of remaining) if (covers(p, m)) k++;
      // prefer bigger groups (more don't-cares) on ties
      if (k > bestN || (k === bestN && best && popcount(p.mask) > popcount(best.mask))) {
        best = p;
        bestN = k;
      }
    }
    if (!best || bestN <= 0) break;
    chosen.push(best);
    for (const m of [...remaining]) if (covers(best, m)) remaining.delete(m);
  }
  return chosen;
}

/** Render a sum of products. Variable 0 is the most significant bit. */
export function toExpression(n: number, imps: Implicant[], names: string[]): string {
  if (!imps.length) return "0";
  const full = (1 << n) - 1;
  if (imps.some((p) => p.mask === full)) return "1";
  return imps
    .map((p) => {
      const lits: string[] = [];
      for (let i = 0; i < n; i++) {
        const bit = 1 << (n - 1 - i);
        if (p.mask & bit) continue;
        lits.push(p.value & bit ? names[i]! : `${names[i]}'`);
      }
      return lits.join("·");
    })
    .join(" + ");
}

/** Gray-code order used for Karnaugh map rows and columns. */
export const GRAY = [[0], [0, 1], [0, 1, 3, 2]] as const;

export function kmapLayout(n: number) {
  const rowVars = Math.floor(n / 2);
  const colVars = n - rowVars;
  const order = (k: number) => (k === 0 ? [0] : k === 1 ? [0, 1] : [0, 1, 3, 2]);
  return { rowVars, colVars, rows: order(rowVars), cols: order(colVars) };
}

/** NAND-count estimate of a two-level implementation — a useful "cost" for students. */
export function literalCount(imps: Implicant[], n: number) {
  return imps.reduce((s, p) => s + (n - popcount(p.mask)), 0);
}
