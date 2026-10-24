import type { Text } from "../i18n";
import type { Level } from "./levels";
import type { Reference, RefPart } from "./solutions";

/*
 * The blueprint arc: three puzzles right after the adders that teach the reusable-block loop by
 * doing it, the way a factory game teaches blueprints.
 *   1. chipit  — a full adder built from gates is already on the board: pack it into a chip (⌘G).
 *   2. repeat4 — Repeat ×4 stamps four chained copies: wire them into a 4-bit ripple adder.
 *   3. upgrade — the carry is slow: open the chip, make it faster once, every copy upgrades.
 * The truth table is checked like every puzzle; blueprintGoals.ts adds the chip and timing goals.
 */

export const ARC_IDS = ["chipit", "repeat4", "upgrade"] as const;
export type ArcId = (typeof ARC_IDS)[number];
export const isArcLevel = (id: string | undefined): id is ArcId => !!id && (ARC_IDS as readonly string[]).includes(id);

/** The hard timing goal of the last puzzle, in gate delays (the version you start with needs 12). */
export const ARC_MAX_STEPS = 9;

/** English and Portuguese written; the other languages show English until they are translated. */
export const enPt = (en: string, pt: string): Text => ({ en, pt, fr: en, hi: en, "zh-TW": en, "zh-CN": en });

const BITS = [0, 1, 2, 3];
/** Pins of the 4-bit puzzles, top to bottom in the order the copies stack: Cin, then A and B of each bit. */
const RIPPLE_INPUTS = [{ label: "Cin" }, ...BITS.flatMap((i) => [{ label: `A${i}` }, { label: `B${i}` }])];
const RIPPLE_OUTPUTS = [...BITS.map((i) => ({ label: `S${i}` })), { label: "Cout" }];

function rippleAdd([cin, ...ab]: number[]) {
  let a = 0;
  let b = 0;
  BITS.forEach((i) => {
    a |= (ab[i * 2] ?? 0) << i;
    b |= (ab[i * 2 + 1] ?? 0) << i;
  });
  const sum = a + b + (cin ?? 0);
  return [...BITS.map((i) => (sum >> i) & 1), sum >> 4];
}

const GATES = ["xor", "and", "or"];

export const ARC_LEVELS: Record<ArcId, Omit<Level, "id">> = {
  chipit: {
    chapter: 2,
    title: enPt("Make it a chip", "Vire um chip"),
    story: enPt(
      "Here is a full adder built from seven gates. A factory never builds the same thing twice: pack it into a chip once, then reuse it anywhere. Select all its gates and press ⌘G.",
      "Aqui está um somador completo feito de sete portas. Uma fábrica nunca monta a mesma coisa duas vezes: empacote num chip uma vez e reuse onde quiser. Selecione todas as portas e aperte ⌘G.",
    ),
    inputs: [{ label: "A" }, { label: "B" }, { label: "Cin" }],
    outputs: [{ label: "S" }, { label: "Cout" }],
    allowed: GATES,
    chips: [],
    fn: ([a, b, c]) => [(a! + b! + c!) & 1, (a! + b! + c!) >> 1],
    par: 7,
  },
  repeat4: {
    chapter: 2,
    title: enPt("Repeat ×4", "Repita ×4"),
    story: enPt(
      "Four full adders make a 4-bit adder, each carry feeding the next one. Don't place them one by one: select your chip and Repeat ×4. The copies arrive stacked and chained, Cout → Cin.",
      "Quatro somadores completos formam um somador de 4 bits, cada vai-um alimentando o próximo. Não coloque um por um: selecione seu chip e Repita ×4. As cópias chegam empilhadas e encadeadas, Cout → Cin.",
    ),
    inputs: RIPPLE_INPUTS,
    outputs: RIPPLE_OUTPUTS,
    allowed: GATES,
    chips: [],
    fn: rippleAdd,
    carry: "chipit",
    par: 28,
  },
  upgrade: {
    chapter: 2,
    title: enPt("Upgrade every copy", "Melhore todas as cópias"),
    story: enPt(
      "Your adder works, but its carry is slow: it ripples through all four copies, three gates in each. Open your chip and make the carry faster once. Every copy upgrades at the same moment.",
      "Seu somador funciona, mas o vai-um é lento: ele atravessa as quatro cópias, três portas em cada. Abra seu chip e deixe o vai-um mais rápido uma vez. Todas as cópias melhoram no mesmo instante.",
    ),
    inputs: RIPPLE_INPUTS,
    outputs: RIPPLE_OUTPUTS,
    allowed: [...GATES, "nand", "nor", "not"],
    chips: [],
    fn: rippleAdd,
    carry: "repeat4",
    score: "delay",
    par: 8,
  },
};

/* ---------- References: the full adder the arc starts from, and the faster one it ends with ---------- */

type Ends = { a: string; b: string; cin: string; s: string; cout: string };

/**
 * Version 1, the carry as a majority vote (like the Majority puzzle): (A·Cin + B·Cin) + A·B with two
 * 2-input ORs in a row. Correct, but Cin passes three gates to reach Cout. Version 2 joins the three
 * ANDs in one 3-input OR: Cin passes two. Wires from A, B and Cin come first, in that order, so a
 * chip made from these gates has its pins in the order A, B, Cin and S, Cout.
 */
function fullAdder(p: string, e: Ends, fast: boolean, c = 0, y = 0): { parts: RefPart[]; wires: [string, string][] } {
  const k = (x: string) => `${p}${x}`;
  const at = (x: string, kind: string, col: number, row: number, props?: RefPart["props"]): RefPart => ({ k: k(x), kind, c: c + col, y: y + row, ...(props ? { props } : {}) });
  const parts: RefPart[] = [at("x1", "xor", 0, -8), at("ab", "and", 0, -2), at("ac", "and", 0, 4), at("bc", "and", 0, 10), at("x2", "xor", 1, -7)];
  const wires: [string, string][] = [
    [e.a, `${k("x1")}.i0`],
    [e.b, `${k("x1")}.i1`],
    [`${k("x1")}.o`, `${k("x2")}.i0`],
    [e.cin, `${k("x2")}.i1`],
    [`${k("x2")}.o`, e.s],
    [e.a, `${k("ab")}.i0`],
    [e.b, `${k("ab")}.i1`],
    [e.a, `${k("ac")}.i0`],
    [e.cin, `${k("ac")}.i1`],
    [e.b, `${k("bc")}.i0`],
    [e.cin, `${k("bc")}.i1`],
  ];
  if (fast) {
    parts.push(at("o", "or", 2, 2, { inputs: 3 }));
    wires.push([`${k("ab")}.o`, `${k("o")}.i0`], [`${k("ac")}.o`, `${k("o")}.i1`], [`${k("bc")}.o`, `${k("o")}.i2`], [`${k("o")}.o`, e.cout]);
  } else {
    parts.push(at("o1", "or", 1, 7), at("o2", "or", 2, 1));
    wires.push([`${k("ac")}.o`, `${k("o1")}.i0`], [`${k("bc")}.o`, `${k("o1")}.i1`], [`${k("o1")}.o`, `${k("o2")}.i0`], [`${k("ab")}.o`, `${k("o2")}.i1`], [`${k("o2")}.o`, e.cout]);
  }
  return { parts, wires };
}

/** The 7-gate full adder of the first puzzle, as it sits on the board. */
export const ARC_START_ADDER = fullAdder("", { a: "IN:A", b: "IN:B", cin: "IN:Cin", s: "OUT:S", cout: "OUT:Cout" }, false);

function ripple(fast: boolean): Reference {
  const parts: RefPart[] = [];
  const wires: [string, string][] = [];
  for (const i of BITS) {
    const fa = fullAdder(`f${i}`, { a: `IN:A${i}`, b: `IN:B${i}`, cin: i === 0 ? "IN:Cin" : `f${i - 1}${fast ? "o" : "o2"}.o`, s: `OUT:S${i}`, cout: i === 3 ? "OUT:Cout" : "" }, fast, 0, i * 18);
    parts.push(...fa.parts);
    wires.push(...fa.wires.filter(([, to]) => to !== ""));
  }
  return { parts, wires, ghost: false };
}

/** Flat references: the checker runs them through the same truth table as the player's chips. */
export const ARC_REFERENCES: Record<ArcId, Reference> = {
  chipit: { ...ARC_START_ADDER, ghost: false },
  repeat4: ripple(false),
  upgrade: ripple(true),
};
