/**
 * 2-variable K-map coach — grouping → SOP intuition (MIT boolean spine).
 * Cell order AB: 00, 01, 11, 10 (Gray across the pair dimension).
 */

import type { LocaleId } from "./i18n";

export type KCell = 0 | 1;

/** Indices: 0=00, 1=01, 2=11, 3=10 */
export type KMapCells = [KCell, KCell, KCell, KCell];

export type KGroup = {
  id: string;
  cells: number[];
  term: string;
  size: 1 | 2 | 4;
};

export type KMapSnap = {
  cells: KMapCells;
  groups: KGroup[];
  sop: string;
  blurb: string;
  title: string;
  /** true if covers all ones with essential groups */
  covered: boolean;
};

export function emptyKMap(): KMapCells {
  return [0, 0, 0, 0];
}

export function toggleKCell(cells: KMapCells, index: number): KMapCells {
  if (index < 0 || index > 3) return cells;
  const next = cells.slice() as KMapCells;
  next[index] = next[index] ? 0 : 1;
  return next;
}

/** Gray-ish labels for UI */
export const KMAP_LABELS = [
  { i: 0, ab: "00", a: "0", b: "0" },
  { i: 1, ab: "01", a: "0", b: "1" },
  { i: 2, ab: "11", a: "1", b: "1" },
  { i: 3, ab: "10", a: "1", b: "0" },
] as const;

function mintermName(i: number): string {
  // AB bits
  const map: Record<number, string> = {
    0: "A'B'",
    1: "A'B",
    2: "AB",
    3: "AB'",
  };
  return map[i] ?? `m${i}`;
}

/** Adjacent if one bit differs in AB encoding */
function adjacent(i: number, j: number): boolean {
  const bits = (n: number) => {
    // index → AB: 0=00,1=01,2=11,3=10
    const ab = [
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 0],
    ][n]!;
    return ab;
  };
  const a = bits(i);
  const b = bits(j);
  return Math.abs(a[0]! - b[0]!) + Math.abs(a[1]! - b[1]!) === 1;
}

function pairTerm(i: number, j: number): string {
  const decode = (n: number) =>
    (
      [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 0],
      ] as const
    )[n]!;
  const p = decode(i);
  const q = decode(j);
  // keep bits that agree
  if (p[0] === q[0] && p[1] !== q[1]) {
    return p[0] === 1 ? "A" : "A'";
  }
  if (p[1] === q[1] && p[0] !== q[0]) {
    return p[1] === 1 ? "B" : "B'";
  }
  return `${mintermName(i)}+${mintermName(j)}`;
}

/**
 * Greedy essential groups for 2-var map (exact for n=2).
 */
export function findKGroups(cells: KMapCells): KGroup[] {
  const ones = [0, 1, 2, 3].filter((i) => cells[i] === 1);
  if (ones.length === 0) return [];
  if (ones.length === 4) {
    return [{ id: "g4", cells: [0, 1, 2, 3], term: "1", size: 4 }];
  }

  const groups: KGroup[] = [];
  const covered = new Set<number>();

  // pairs first (power of 2)
  const pairCandidates: KGroup[] = [];
  for (let i = 0; i < ones.length; i++) {
    for (let j = i + 1; j < ones.length; j++) {
      const a = ones[i]!;
      const b = ones[j]!;
      if (adjacent(a, b)) {
        pairCandidates.push({
          id: `p${a}${b}`,
          cells: [a, b],
          term: pairTerm(a, b),
          size: 2,
        });
      }
    }
  }
  // prefer pairs that cover uncovered ones
  for (const p of pairCandidates) {
    if (p.cells.every((c) => covered.has(c))) continue;
    // take pair if it covers at least one new
    if (p.cells.some((c) => !covered.has(c))) {
      groups.push(p);
      p.cells.forEach((c) => covered.add(c));
    }
  }

  // singles for leftovers
  for (const m of ones) {
    if (covered.has(m)) continue;
    groups.push({
      id: `m${m}`,
      cells: [m],
      term: mintermName(m),
      size: 1,
    });
    covered.add(m);
  }

  return groups;
}

export function sopFromGroups(groups: KGroup[]): string {
  if (!groups.length) return "0";
  if (groups.some((g) => g.term === "1")) return "1";
  // unique terms
  const terms = Array.from(new Set(groups.map((g) => g.term)));
  return terms.join(" + ");
}

export function buildKMapSnap(
  cells: KMapCells,
  locale: LocaleId = "en",
): KMapSnap {
  const pt = locale === "pt-BR";
  const groups = findKGroups(cells);
  const sop = sopFromGroups(groups);
  const ones = cells.filter((c) => c === 1).length;
  let blurb = pt
    ? "Ligue minterms ON (ordem Gray 00·01·11·10). Leia o SOP dos maiores grupos potência-de-dois — o Dispositivo Vivo deve casar Y com essa soma."
    : "Click minterms ON (Gray order 00·01·11·10). Read SOP from largest power-of-two groups — Living Device Y must match that sum-of-products.";
  if (ones === 0)
    blurb = pt
      ? "Mapa vazio → Y = 0 no Dispositivo Vivo. Pinte o ON-set (1s); adjacência Gray permite fundir literais."
      : "Empty map → Y = 0 on Living Device. Paint the ON-set (1s); Gray adjacency lets you drop literals.";
  else if (sop === "1")
    blurb = pt
      ? "Todas as células 1 → tautologia Y = 1 (grupo de 4). Qualquer entrada no Dispositivo Vivo acende Y."
      : "All cells 1 → tautology Y = 1 (group of 4). Any input on Living Device lights Y.";
  else if (sop === "A + B" || sop === "B + A")
    blurb = pt
      ? "Clássico MIT: três 1s → Y = A + B. Confira no Dispositivo Vivo: Y apaga só em A=B=0."
      : "Classic MIT opener: three 1s → Y = A + B. Check Living Device: Y is dark only when A=B=0.";
  else
    blurb = pt
      ? `Grupos → Y = ${sop} no Dispositivo Vivo. Grupo maior = menos literais; adjacência Gray (não decimal) manda.`
      : `Groups → Y = ${sop} on Living Device. Larger group = fewer literals; Gray adjacency (not decimal order) rules.`;

  return {
    cells,
    groups,
    sop,
    blurb,
    title: pt ? "K-map 2 vars · SOP" : "2-var K-map · SOP",
    covered: ones === 0 || groups.length > 0,
  };
}

/** Paint the Y=A+B teaching pattern (all but 00). */
export function paintAorB(): KMapCells {
  return [0, 1, 1, 1];
}

export function isKMapCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.kmap2" ||
    missionId === "sf.or-cover" ||
    missionId === "sf.pla-sop" ||
    missionId === "sf.gate1-boss"
  ) {
    return true;
  }
  return /kmap|sop|pla|bool|majority/i.test(missionId);
}
