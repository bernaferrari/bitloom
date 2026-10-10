import { LEVELS, type Level } from "./levels";

/**
 * "Try it" toys: a tiny live model of a part, shown the first time a level hands you that part.
 * Flip the inputs, watch the outputs. Stateful toys (latches, flip-flops) remember, like the real thing.
 * Keys are primitive part kinds ("nand") or level chips ("chip:not").
 */

export interface Toy {
  ins: string[];
  outs: string[];
  /** Next outputs from the inputs, the previous inputs and the previous outputs. */
  step: (ins: number[], prevIns: number[], prevOuts: number[]) => number[];
}

const b = (x: boolean) => (x ? 1 : 0);
const gate2 = (f: (a: number, c: number) => boolean): Toy => ({ ins: ["A", "B"], outs: ["Y"], step: ([a, c]) => [b(f(a!, c!))] });

export const TOYS: Record<string, Toy> = {
  nand: gate2((a, c) => !(a && c)),
  nor: gate2((a, c) => !(a || c)),
  and: gate2((a, c) => !!(a && c)),
  or: gate2((a, c) => !!(a || c)),
  xor: gate2((a, c) => a !== c),
  not: { ins: ["A"], outs: ["Y"], step: ([a]) => [b(!a)] },
  mux: { ins: ["A", "B", "S"], outs: ["Y"], step: ([a, c, s]) => [s ? c! : a!] },
  "chip:not": { ins: ["A"], outs: ["Y"], step: ([a]) => [b(!a)] },
  "chip:and": gate2((a, c) => !!(a && c)),
  "chip:or": gate2((a, c) => !!(a || c)),
  "chip:anotb": gate2((a, c) => !!a && !c),
  "chip:xor": gate2((a, c) => a !== c),
  "chip:mux": { ins: ["A", "B", "S"], outs: ["Y"], step: ([a, c, s]) => [s ? c! : a!] },
  "chip:dec1": { ins: ["A"], outs: ["Y0", "Y1"], step: ([a]) => [b(!a), b(!!a)] },
  "chip:half": { ins: ["A", "B"], outs: ["S", "C"], step: ([a, c]) => [(a! + c!) & 1, (a! + c!) >> 1] },
  "chip:full": { ins: ["A", "B", "Cin"], outs: ["S", "Cout"], step: ([a, c, d]) => [(a! + c! + d!) & 1, (a! + c! + d!) >> 1] },
  "chip:latch": { ins: ["S", "R"], outs: ["Q"], step: ([s, r], _pi, [q]) => [r ? 0 : s ? 1 : q!] },
  "chip:dlatch": { ins: ["D", "E"], outs: ["Q"], step: ([dd, e], _pi, [q]) => [e ? dd! : q!] },
  "chip:flipflop": { ins: ["D", "CLK"], outs: ["Q"], step: ([dd, clk], [, pclk], [q]) => [clk && !pclk ? dd! : q!] },
  dff: { ins: ["D", "CLK"], outs: ["Q"], step: ([dd, clk], [, pclk], [q]) => [clk && !pclk ? dd! : q!] },
  "chip:and3": { ins: ["A", "B", "C"], outs: ["Y"], step: ([a, c, d]) => [a! & c! & d!] },
  "chip:nor": gate2((a, c) => !(a || c)),
  "chip:xnor": gate2((a, c) => a === c),
  "chip:majority": { ins: ["A", "B", "C"], outs: ["Y"], step: ([a, c, d]) => [b(a! + c! + d! >= 2)] },
  "chip:demux": { ins: ["D", "S"], outs: ["Y0", "Y1"], step: ([dd, s]) => [s ? 0 : dd!, s ? dd! : 0] },
  "chip:encoder": {
    ins: ["I3", "I2", "I1", "I0"],
    outs: ["Y1", "Y0"],
    step: ([i3, i2, i1]) => {
      const n = i3 ? 3 : i2 ? 2 : i1 ? 1 : 0;
      return [n >> 1, n & 1];
    },
  },
  "chip:toggle": { ins: ["CLK", "R"], outs: ["Q"], step: ([clk, r], [pclk], [q]) => [clk && !pclk ? (r ? 0 : 1 - q!) : q!] },
};

const partsOf = (l: Level) => [...l.allowed, ...l.chips.map((c) => `chip:${c}`)];

/** Parts this level hands you for the first time in the campaign, in the order they're listed. */
export function newParts(level: Level): string[] {
  const idx = LEVELS.indexOf(level);
  const seen = new Set(LEVELS.slice(0, Math.max(0, idx)).flatMap(partsOf));
  return partsOf(level).filter((p) => !seen.has(p));
}

/** The first new part with a toy that the player hasn't tried yet. */
export function toyFor(level: Level, tried: (part: string) => boolean): string | null {
  return newParts(level).find((p) => TOYS[p] && !tried(p)) ?? null;
}
