import type { EvalIO, PartDef, PinSpec, PropSpec } from "./library";
import type { Part } from "./types";

type Props = Part["props"];
const int = (key: string, label: string, max = 64, min = 1): PropSpec => ({
  key,
  label,
  type: "int",
  min,
  max,
});
const bits = int("bits", "Bits");
const width = (p: Props) => Math.max(1, Math.min(64, Number(p.bits) | 0));
const mask = (n: number) => (1n << BigInt(n)) - 1n;
const port = (
  id: string,
  dir: "in" | "out",
  width: number,
  at: number,
  label?: string,
): PinSpec => ({
  id,
  dir,
  side: dir === "in" ? "l" : "r",
  at,
  width,
  label,
});
const input = (io: EvalIO, i: number) =>
  BigInt(io.iv[i]! >>> 0) | (BigInt(io.highIn?.[i] ?? 0) << 32n);
const unknown = (io: EvalIO, i: number) =>
  BigInt(io.iu[i]! >>> 0) | (BigInt(io.highUnknown?.[i] ?? 0) << 32n);
function output(io: EvalIO, i: number, n: number, value: bigint, u = 0n) {
  const v = value & mask(n) & ~u;
  io.ov[i] = Number(v & 0xffffffffn);
  io.ou[i] = Number(u & mask(n) & 0xffffffffn);
  if (io.highOut && io.highOutUnknown) {
    io.highOut[i] = Number(v >> 32n);
    io.highOutUnknown[i] = Number((u & mask(n)) >> 32n);
  }
}

export const MIPS_FIELDS = "OP=31:26 RS=25:21 RT=20:16 RD=15:11 SH=10:6 FN=5:0";
export function parseFields(text: string, n: number) {
  const names = new Set<string>();
  const fields = [];
  for (const entry of text.trim().split(/[\s,]+/)) {
    const match = /^([a-zA-Z][a-zA-Z0-9_]{0,11})=(\d{1,2})(?::(\d{1,2}))?$/.exec(entry);
    if (!match || fields.length >= 32) return null;
    const [, name, hi, lo = hi] = match;
    if (name === "i" || names.has(name!) || Number(lo) > Number(hi) || Number(hi) >= n) return null;
    names.add(name!);
    fields.push({ name: name!, hi: Number(hi), lo: Number(lo), bits: Number(hi) - Number(lo) + 1 });
  }
  return fields;
}
export const busFields = (p: Props) => parseFields(String(p.fields), width(p)) ?? [];
const fields: PartDef = {
  kind: "fields",
  name: "Bus fields",
  category: "wiring",
  blurb: "Read named ranges of a word. Bit 0 is the least significant bit.",
  keywords: "split slice splitter extract decode instruction field bytes bus group",
  defaults: { bits: 32, fields: MIPS_FIELDS },
  props: [bits, { key: "fields", label: "Fields", type: "text" }],
  geom(p) {
    const rows = busFields(p);
    return {
      w: 19,
      h: 3 + rows.length * 3,
      pins: [
        port("i", "in", width(p), 2),
        ...rows.map((f, i) => port(f.name, "out", f.bits, 4 + i * 3, f.name)),
      ],
    };
  },
  evaluate(io, p) {
    busFields(p).forEach((f, i) =>
      output(io, i, f.bits, input(io, 0) >> BigInt(f.lo), unknown(io, 0) >> BigInt(f.lo)),
    );
  },
  transistors: () => 0,
};
const choices = (key: string, label: string, values: string[]): PropSpec => ({
  key,
  label,
  type: "select",
  options: values.map((value) => ({ value, label: value })),
});
function math(
  kind: string,
  name: string,
  title: string,
  op: (a: bigint, b: bigint, n: number, p: Props) => bigint[],
  extra: PropSpec[] = [],
  defaults: Props = {},
): PartDef {
  return {
    kind,
    name,
    category: "arith",
    blurb: title,
    keywords: name + " " + kind + " word arithmetic 64",
    defaults: { bits: 8, ...defaults },
    props: [bits, ...extra],
    geom(p) {
      const n = width(p);
      const pair = kind === "divide" || kind === "multiply";
      return {
        w: 11,
        h: 6,
        pins: [
          port("a", "in", n, 1, "A"),
          port(
            "b",
            "in",
            kind === "shift" ? Math.max(1, Math.ceil(Math.log2(n))) : n,
            5,
            kind === "shift" ? "N" : "B",
          ),
          port("o", "out", n, pair ? 1 : 3, pair ? (kind === "divide" ? "Q" : "Lo") : "Y"),
          ...(pair ? [port("hi", "out", n, 5, kind === "divide" ? "R" : "Hi")] : []),
        ],
      };
    },
    evaluate(io, p) {
      const n = width(p),
        a = input(io, 0),
        b = input(io, 1);
      const bad = unknown(io, 0) !== 0n || unknown(io, 1) !== 0n || (kind === "divide" && b === 0n);
      const values = op(a, bad ? 1n : b, n, p);
      values.forEach((v, i) => output(io, i, n, v, bad ? mask(n) : 0n));
    },
    transistors: (p) => width(p) * (kind === "shift" ? 24 : width(p) * 12),
  };
}
const arithmetic = [
  math("multiply", "Multiplier", "Unsigned product, low and high halves.", (a, b, n) => [
    a * b,
    (a * b) >> BigInt(n),
  ]),
  math(
    "divide",
    "Divider",
    "Unsigned quotient and remainder. Division by zero produces X.",
    (a, b) => [a / b, a % b],
  ),
  math(
    "shift",
    "Barrel shifter",
    "Shift or rotate A by N bits.",
    (a, b, n, p) => {
      const k = b % BigInt(n),
        r = BigInt(n) - k;
      const amount = b > BigInt(n) ? BigInt(n) : b;
      switch (p.mode) {
        case "Right":
          return [a >> amount];
        case "Arithmetic right":
          return [BigInt.asIntN(n, a) >> amount];
        case "Rotate left":
          return [(a << k) | (a >> r)];
        case "Rotate right":
          return [(a >> k) | (a << r)];
        default:
          return [a << amount];
      }
    },
    [
      choices("mode", "Direction", [
        "Left",
        "Right",
        "Arithmetic right",
        "Rotate left",
        "Rotate right",
      ]),
    ],
    { mode: "Left" },
  ),
  math(
    "word-op",
    "Word ALU",
    "Add, subtract or combine two words up to 64 bits.",
    (a, b, _n, p) => {
      switch (p.op) {
        case "Subtract":
          return [a - b];
        case "AND":
          return [a & b];
        case "OR":
          return [a | b];
        case "XOR":
          return [a ^ b];
        default:
          return [a + b];
      }
    },
    [choices("op", "Operation", ["Add", "Subtract", "AND", "OR", "XOR"])],
    { op: "Add" },
  ),
];
const extend: PartDef = {
  kind: "extend",
  name: "Bit extender",
  category: "wiring",
  blurb: "Zero extend, sign extend or truncate a word.",
  keywords: "signed resize pad bit width conversion",
  defaults: { bits: 8, to: 32, mode: "Zero" },
  props: [bits, int("to", "Output bits"), choices("mode", "Fill", ["Zero", "Sign"])],
  geom: (p) => ({
    w: 10,
    h: 4,
    pins: [port("i", "in", width(p), 2), port("o", "out", width({ bits: p.to! }), 2)],
  }),
  evaluate(io, p) {
    const n = width(p),
      to = width({ bits: p.to! });
    const extend = (v: bigint) => (p.mode === "Sign" ? BigInt.asIntN(n, v) : v);
    output(io, 0, to, extend(input(io, 0)), extend(unknown(io, 0)));
  },
  transistors: () => 0,
};
const encoder: PartDef = {
  kind: "encoder",
  name: "Priority encoder",
  category: "plexers",
  blurb: "Highest active input wins. V indicates a valid selection.",
  keywords: "priority encode binary",
  defaults: { bits: 2 },
  props: [int("bits", "Index bits", 4)],
  geom(p) {
    const n = Math.min(4, width(p)),
      count = 2 ** n;
    return {
      w: 10,
      h: count * 2,
      pins: [
        ...Array.from({ length: count }, (_, i) => port("d" + i, "in", 1, i * 2 + 1, String(i))),
        port("o", "out", n, 1, "Y"),
        port("valid", "out", 1, count * 2 - 1, "V"),
      ],
    };
  },
  evaluate(io, p) {
    const n = Math.min(4, width(p));
    let uncertain = false;
    for (let i = 2 ** n - 1; i >= 0; i--) {
      if (io.iu[i]) uncertain = true;
      else if (io.iv[i]) {
        io.ov[0] = uncertain ? 0 : i;
        io.ou[0] = uncertain ? 2 ** n - 1 : 0;
        io.ov[1] = 1;
        io.ou[1] = 0;
        return;
      }
    }
    io.ov[0] = io.ov[1] = 0;
    io.ou[0] = uncertain ? 2 ** n - 1 : 0;
    io.ou[1] = uncertain ? 1 : 0;
  },
  transistors: (p) => 12 * 2 ** Math.min(4, width(p)),
};
const join: PartDef = {
  kind: "concat",
  name: "Join words",
  category: "wiring",
  blurb: "Combine a high word and a low word into one bus.",
  keywords: "concatenate merge combine pack",
  defaults: { high: 16, low: 16 },
  props: [int("high", "High bits", 32), int("low", "Low bits", 32)],
  geom(p) {
    const hi = Math.min(32, width({ bits: p.high! })),
      lo = Math.min(32, width({ bits: p.low! }));
    return {
      w: 10,
      h: 6,
      pins: [
        port("hi", "in", hi, 1, "Hi"),
        port("lo", "in", lo, 5, "Lo"),
        port("o", "out", hi + lo, 3),
      ],
    };
  },
  evaluate(io, p) {
    const lo = BigInt(Math.min(32, width({ bits: p.low! })));
    output(io, 0, 64, (input(io, 0) << lo) | input(io, 1), (unknown(io, 0) << lo) | unknown(io, 1));
  },
  transistors: () => 0,
};
const tri: PartDef = {
  kind: "tri",
  name: "Tri-state buffer",
  category: "wiring",
  blurb: "Drive when enabled. Release the bus to high impedance (Z) otherwise.",
  keywords: "tristate high impedance enable floating",
  defaults: { bits: 8 },
  props: [int("bits", "Bits", 32)],
  geom: (p) => ({
    w: 8,
    h: 5,
    pins: [
      port("i", "in", Math.min(32, width(p)), 2),
      { ...port("en", "in", 1, 3, "EN"), side: "b" },
      port("o", "out", Math.min(32, width(p)), 2),
    ],
  }),
  evaluate(io, p) {
    const m = 2 ** Math.min(32, width(p)) - 1,
      off = !io.iu[1] && !io.iv[1];
    io.ov[0] = off || io.iu[1] ? 0 : io.iv[0]!;
    io.ou[0] = off || io.iu[1] ? m : io.iu[0]!;
    if (io.oz) io.oz[0] = off ? m : 0;
  },
  transistors: (p) => 6 * width(p),
};
const drivers = (p: Props) => Math.max(2, Math.min(8, Number(p.drivers) | 0));
const bus: PartDef = {
  kind: "shared",
  name: "Shared bus",
  category: "wiring",
  blurb: "Resolve multiple drivers. Z releases a line. Conflicting bits become X and raise ERR.",
  keywords: "tristate multiple driver conflict contention arbitration",
  defaults: { bits: 8, drivers: 2 },
  props: [int("bits", "Bits", 32), int("drivers", "Drivers", 8, 2)],
  geom(p) {
    const n = drivers(p),
      bits = Math.min(32, width(p));
    return {
      w: 11,
      h: n * 2 + 2,
      pins: [
        ...Array.from({ length: n }, (_, i) => port("d" + i, "in", bits, 1 + i * 2, "D" + i)),
        port("o", "out", bits, 1, "Y"),
        port("err", "out", 1, n * 2 - 1, "ERR"),
      ],
    };
  },
  evaluate(io, p) {
    const m = 2 ** Math.min(32, width(p)) - 1;
    let one = 0,
      zero = 0,
      x = 0;
    for (let i = 0; i < drivers(p); i++) {
      const driven = ~(io.iz?.[i] ?? 0) & m,
        known = driven & ~io.iu[i]!;
      one |= io.iv[i]! & known;
      zero |= ~io.iv[i]! & known;
      x |= driven & io.iu[i]!;
    }
    const conflict = one & zero,
      z = ~(one | zero | x) & m;
    io.ov[0] = (one & ~(x | conflict)) >>> 0;
    io.ou[0] = (x | conflict | z) >>> 0;
    if (io.oz) io.oz[0] = z >>> 0;
    io.ov[1] = conflict ? 1 : 0;
    io.ou[1] = 0;
  },
  transistors: () => 0,
};
export const datapathParts: PartDef[] = [fields, join, extend, encoder, ...arithmetic, tri, bus];
