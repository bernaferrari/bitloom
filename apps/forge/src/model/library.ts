import {designGeometry} from "./portLayout";
import { datapathParts } from "./datapath";
import { G, type Circuit, type Part, type Project, type Side } from "./types";

/** A lit light's default colour: mint, like a 1. Never red or amber, which mean error and unknown. */
export const LED_DEFAULT = "#34f5a0";

export type PinDir = "in" | "out";

export interface PinSpec {
  id: string;
  dir: PinDir;
  side: Side;
  /** Offset along the side, in grid units, measured from the top or left edge. */
  at: number;
  width: number;
  label?: string;
  /** Value seen when nothing drives this input. Undefined means "floating" (X). */
  pull?: number;
  clock?: boolean;
}

export type PropSpec =
  | { key: string; label: string; type: "int"; min: number; max: number }
  | { key: string; label: string; type: "select"; options: { value: string; label: string }[] }
  | { key: string; label: string; type: "color" }
  | { key: string; label: string; type: "text" };

export type Category = "io" | "gates" | "wiring" | "plexers" | "arith" | "memory" | "chips";

export interface EvalIO {
  /** Compile/reset propagation establishes inputs without inventing clock edges. */
  initializing?: boolean;
  highIn?: number[];
  highUnknown?: number[];
  highOut?: number[];
  highOutUnknown?: number[];
  iz?: number[];
  oz?: number[];
  iv: number[];
  iu: number[];
  ov: number[];
  ou: number[];
}

export interface PartDef {
  kind: string;
  name: string;
  category: Category;
  blurb: string;
  keywords: string;
  defaults: Record<string, number | string | boolean>;
  props: PropSpec[];
  geom(p: Part["props"]): { w: number; h: number; pins: PinSpec[] };
  /** Combinational / sequential behaviour. Missing for pure IO sinks. */
  evaluate?(io: EvalIO, props: Part["props"], state: NodeState): void;
  initState?(props: Part["props"]): NodeState;
  /** "input" parts become chip pins on the left, "output" parts on the right. */
  boundary?: "input" | "output";
  /** Rough CMOS transistor count, used for the "cost" stat and level scoring. */
  transistors(p: Part["props"]): number;
  /** Counted as a logic gate for scoring. */
  isGate?: boolean;
  /** Physical package used in the board view. */
  pkg?: (p: Part["props"]) => string;
}

export type NodeState = Record<string, unknown> & {
  fb?: Uint8Array;
  /** Known writes, including black. Untouched black pixels are not completed work. */
  fbWritten?: Uint8Array;
  fbTouched?: Uint8Array;
  fbWriteVersion?: number;
  fbLastWrite?: { index: number; value: number; known: boolean };
  ver?: number;
  value?: number;
  lastClk?: number;
  q?: number;
  qu?: number;
  mem?: Uint32Array;
  memu?: Uint32Array;
  upper?: NodeState;
};

export const mask = (w: number) => (w >= 32 ? 0xffffffff : ((1 << w) - 1) >>> 0);
const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);

const BITS: PropSpec = { key: "bits", label: "Bits", type: "int", min: 1, max: 32 };
const INPUTS: PropSpec = { key: "inputs", label: "Inputs", type: "int", min: 2, max: 8 };

/** Union of two possible words: a bit is known only if both possibilities agree. */
function mergeWords(av: number, au: number, bv: number, bu: number, m: number) {
  const u = ((au | bu | (av ^ bv)) & m) >>> 0;
  return { v: (av & ~u & m) >>> 0, u };
}

/** X is not a clock pulse. Only transitions that may include 0 → 1 can capture. */
function risingEdge(previous: number | undefined, clk: number): "none" | "possible" | "definite" {
  if (previous === 0 && clk === 1) return "definite";
  return (previous === 0 && clk === -1) || (previous === -1 && clk === 1) ? "possible" : "none";
}

function storeWord(s: NodeState, v: number, u: number, m: number, definite: boolean) {
  const next = definite ? { v: (v & ~u & m) >>> 0, u: (u & m) >>> 0 } : mergeWords(s.q ?? 0, s.qu ?? 0, v, u, m);
  s.q = next.v;
  s.qu = next.u;
}

function clearWord(s: NodeState, value: number, unknown: number, m: number) {
  if (unknown) storeWord(s, 0, 0, m, false);
  else if (value) storeWord(s, 0, 0, m, true);
}

/* ---------- Gate helpers (4-valued per bit: 0, 1, X) ---------- */

function andN(io: EvalIO, n: number, m: number) {
  let one = m;
  let zero = 0;
  for (let i = 0; i < n; i++) {
    const v = io.iv[i]!;
    const u = io.iu[i]!;
    one &= v & ~u;
    zero |= ~v & ~u;
  }
  zero &= m;
  return { v: one >>> 0, u: (~(one | zero) & m) >>> 0 };
}

function orN(io: EvalIO, n: number, m: number) {
  let one = 0;
  let zero = m;
  for (let i = 0; i < n; i++) {
    const v = io.iv[i]!;
    const u = io.iu[i]!;
    one |= v & ~u;
    zero &= ~v & ~u;
  }
  one &= m;
  return { v: one >>> 0, u: (~(one | zero) & m) >>> 0 };
}

function xorN(io: EvalIO, n: number, m: number) {
  let v = 0;
  let u = 0;
  for (let i = 0; i < n; i++) {
    v ^= io.iv[i]!;
    u |= io.iu[i]!;
  }
  return { v: (v & ~u & m) >>> 0, u: (u & m) >>> 0 };
}

/** Gate body width in grid units by Logisim's "Gate size": narrow, medium (default) or wide. */
export const GATE_SIZES = { narrow: 4, medium: 5, wide: 7 } as const;
export type GateSize = keyof typeof GATE_SIZES;
export const gateWidth = (size: unknown) => GATE_SIZES[(size as GateSize) in GATE_SIZES ? (size as GateSize) : "medium"];
/** Bit i of `negate` inverts input i before the gate sees it (a bubble on that input). */
export const negatedInput = (negate: unknown, i: number) => (num(negate, 0) >>> i) & 1;

function gateGeom(p: Part["props"], w = gateWidth(p.size)) {
  const n = num(p.inputs, 2);
  const bits = num(p.bits, 1);
  const h = n <= 3 ? 4 : n + 1;
  const pins: PinSpec[] = [];
  const slots = n === 2 ? [1, 3] : n === 3 ? [1, 2, 3] : Array.from({ length: n }, (_, i) => i + 1);
  for (let i = 0; i < n; i++) pins.push({ id: `i${i}`, dir: "in", side: "l", at: slots[i]!, width: bits });
  pins.push({ id: "o", dir: "out", side: "r", at: h / 2, width: bits });
  return { w, h, pins };
}

type GateOp = "and" | "or" | "xor";
function gate(kind: string, name: string, op: GateOp, invert: boolean, blurb: string, pkg: string, tPerIn: number): PartDef {
  return {
    kind,
    name,
    category: "gates",
    blurb,
    keywords: `${kind} gate logic ${name.toLowerCase()}`,
    defaults: { inputs: 2, bits: 1, negate: 0, size: "medium" },
    props: [
      INPUTS,
      BITS,
      { key: "negate", label: "Negate inputs", type: "int", min: 0, max: 0xff },
      { key: "size", label: "Gate size", type: "select", options: [
        { value: "narrow", label: "Narrow" },
        { value: "medium", label: "Medium" },
        { value: "wide", label: "Wide" },
      ] },
    ],
    geom: (p) => gateGeom(p),
    isGate: true,
    pkg: () => pkg,
    transistors: (p) => {
      const n = num(p.inputs, 2);
      let negated = 0;
      for (let i = 0; i < n; i++) negated += negatedInput(p.negate, i);
      return (tPerIn * n + (invert ? 0 : 2) + 2 * negated) * num(p.bits, 1);
    },
    evaluate(io, p) {
      const n = num(p.inputs, 2);
      const m = mask(num(p.bits, 1));
      const negate = num(p.negate, 0) & ((1 << n) - 1);
      // A negated input is an inverter in front of the gate: known bits flip, unknown stay unknown.
      const ins = negate ? { ...io, iv: io.iv.map((v, i) => (i < n && (negate >>> i) & 1 ? (~v & ~io.iu[i]! & m) >>> 0 : v)) } : io;
      const r = op === "and" ? andN(ins, n, m) : op === "or" ? orN(ins, n, m) : xorN(ins, n, m);
      io.ov[0] = invert ? (~r.v & ~r.u & m) >>> 0 : r.v;
      io.ou[0] = r.u;
    },
  };
}

/* ---------- Definitions ---------- */

const defs: PartDef[] = [
  // ---- IO ----
  {
    kind: "switch",
    name: "Switch",
    category: "io",
    blurb: "Click to flip between 0 and 1.",
    keywords: "input toggle switch lever pin",
    defaults: {},
    props: [],
    boundary: "input",
    geom: () => ({ w: 4, h: 2, pins: [{ id: "o", dir: "out", side: "r", at: 1, width: 1 }] }),
    initState: () => ({ value: 0 }),
    evaluate(io, _p, s) {
      io.ov[0] = (s.value ?? 0) & 1;
      io.ou[0] = 0;
    },
    transistors: () => 0,
    pkg: () => "SW",
  },
  {
    kind: "button",
    name: "Button",
    category: "io",
    blurb: "Outputs 1 only while held down.",
    keywords: "input push momentary button",
    defaults: {},
    props: [],
    boundary: "input",
    geom: () => ({ w: 4, h: 2, pins: [{ id: "o", dir: "out", side: "r", at: 1, width: 1 }] }),
    initState: () => ({ value: 0 }),
    evaluate(io, _p, s) {
      io.ov[0] = (s.value ?? 0) & 1;
      io.ou[0] = 0;
    },
    transistors: () => 0,
    pkg: () => "BTN",
  },
  {
    kind: "number",
    name: "Number In",
    category: "io",
    blurb: "A multi-bit input. Use the ▲ / ▼ controls to count. Click the value to select, or type an exact value in the inspector.",
    keywords: "input number bus value constant multi bit word",
    defaults: { bits: 4 },
    props: [{ ...BITS, max: 64 }],
    boundary: "input",
    geom: (p) => {
      const bits = num(p.bits, 4);
      // Reserve the complete word and stepper area. Size by width, never by the live value.
      const characters = bits > 4 ? Math.ceil(Math.min(bits, 64) / 4) + 2 : 2;
      const w = Math.max(6, Math.ceil((characters * 7 + 26) / G));
      return { w, h: 2, pins: [{ id: "o", dir: "out", side: "r", at: 1, width: bits }] };
    },
    initState: () => ({ value: 0 }),
    evaluate(io, p, s) {
      io.ov[0] = ((s.value ?? 0) & mask(num(p.bits, 4))) >>> 0;
      if (io.highOut) io.highOut[0] = Number(s.high ?? 0);
      io.ou[0] = 0;
    },
    transistors: () => 0,
    pkg: () => "DIP-SW",
  },
  {
    kind: "clock",
    name: "Clock",
    category: "io",
    blurb: "Ticks between 0 and 1 while the simulation runs.",
    keywords: "clock clk oscillator tick timer",
    defaults: {},
    props: [],
    geom: () => ({ w: 4, h: 2, pins: [{ id: "o", dir: "out", side: "r", at: 1, width: 1 }] }),
    initState: () => ({ value: 0 }),
    evaluate(io, _p, s) {
      io.ov[0] = (s.value ?? 0) & 1;
      io.ou[0] = 0;
    },
    transistors: () => 0,
    pkg: () => "OSC",
  },
  {
    kind: "const",
    name: "Constant",
    category: "io",
    blurb: "A fixed value, like tying a pin to power or ground.",
    keywords: "constant vcc gnd power ground high low tie",
    defaults: { bits: 1, value: 1, display: "compact" },
    props: [
      BITS,
      { key: "value", label: "Value", type: "int", min: 0, max: 0xffffffff },
      {
        key: "display",
        label: "Display",
        type: "select",
        options: [
          { value: "compact", label: "Compact" },
          { value: "bank", label: "Switches" },
        ],
      },
    ],
    geom: (p) => {
      const bits = num(p.bits, 1);
      const bank = p.display === "bank";
      const w = bank ? (bits > 16 ? 14 : 10) : 2;
      const h = bank ? 2 + 4 * Math.ceil(Math.max(1, Math.min(bits, 32)) / 8) : 2;
      return { w, h, pins: [{ id: "o", dir: "out", side: "r", at: 1, width: bits }] };
    },
    evaluate(io, p) {
      io.ov[0] = (num(p.value, 1) & mask(num(p.bits, 1))) >>> 0;
      io.ou[0] = 0;
    },
    transistors: () => 0,
  },
  {
    kind: "led",
    name: "Light",
    category: "io",
    blurb: "Glows when its input is 1.",
    keywords: "output led light lamp bulb indicator",
    defaults: { color: LED_DEFAULT },
    props: [{ key: "color", label: "Colour", type: "color" }],
    boundary: "output",
    // An LED: one round lens about a switch's height on a 2×2 footprint, its input at the left centre.
    // (A 3×2 bulb briefly shipped; the pin stays at the same cell, so saves from either load unchanged.)
    geom: () => ({ w: 2, h: 2, pins: [{ id: "i", dir: "in", side: "l", at: 1, width: 1 }] }),
    transistors: () => 0,
    pkg: () => "LED",
  },
  {
    kind: "probe",
    name: "Display",
    category: "io",
    blurb: "Shows the value on a wire or bus.",
    keywords: "output probe display number word value readout hex decimal binary ASCII Base64",
    defaults: { bits: 4, format: "dec", size:"compact" },
    props: [
      { ...BITS, max:64 },
      {
        key: "format",
        label: "Format",
        type: "select",
        options: [
          { value: "dec", label: "Decimal" },
          { value: "hex", label: "Hex" },
          { value: "bin", label: "Binary" },
          { value: "signed", label: "Signed" },
          { value: "ascii", label: "ASCII" },
          { value: "base64", label: "Base64" },
          { value: "octal", label: "Octal" },
        ],
      },
      { key:"size", label:"Size", type:"select", options:[{value:"compact",label:"Compact"},{value:"wide",label:"Wide"}] },
    ],
    boundary: "output",
    geom: (p) => {
      const bits = num(p.bits, 4);
      // Reserve the widest value in the chosen format. A live change must
      // never move a terminal or shift the display between clock edges.
      const chars = p.format === "bin" ? bits : p.format === "ascii" ? 4 * Math.ceil(bits / 8) : 11;
      const w = bits>32 ? Math.ceil((Math.max(22,chars)*7+16)/G) : p.size === "wide" ? Math.max(10, Math.ceil((chars * 7 + 16) / G)) : 6;
      return { w, h: 2, pins: [{ id: "i", dir: "in", side: "l", at: 1, width: bits }] };
    },
    transistors: () => 0,
    pkg: () => "LCD",
  },
  {
    kind: "seg7",
    name: "7-Segment",
    category: "io",
    blurb: "Seven separate segment inputs, a to g. Build your own decoder!",
    keywords: "seven segment display 7seg digit",
    defaults: { color: "#ff5a5f" },
    props: [{ key: "color", label: "Colour", type: "color" }],
    geom: () => ({
      w: 6,
      h: 9,
      pins: "abcdefg".split("").map((c, i) => ({ id: c, dir: "in" as const, side: "l" as const, at: i + 1, width: 1, label: c })),
    }),
    transistors: () => 0,
    pkg: () => "7SEG",
  },
  {
    kind: "hex",
    name: "Hex Digit",
    category: "io",
    blurb: "Shows a 4-bit value as a glowing hex digit.",
    keywords: "hex digit display seven segment decoder nibble",
    defaults: { color: "#ffb547" },
    props: [{ key: "color", label: "Colour", type: "color" }],
    geom: () => ({ w: 6, h: 8, pins: [{ id: "i", dir: "in", side: "l", at: 4, width: 4 }] }),
    transistors: () => 0,
    pkg: () => "7SEG",
  },

  {
    kind: "screen",
    name: "Screen",
    category: "io",
    blurb: "A pixel framebuffer. On each clock edge with WE=1, paints colour C at (X, Y). The start of a GPU.",
    keywords: "screen display pixel framebuffer gpu monitor lcd matrix graphics vga",
    defaults: { res: 4, color: "rgb", connector:"left" },
    props: [
      {
        key: "connector",
        label: "Input edge",
        type: "select",
        options: [{ value: "left", label: "Left" }, { value: "right", label: "Right" }],
      },
      { key: "res", label: "Resolution (2ⁿ)", type: "int", min: 2, max: 5 },
      {
        key: "color",
        label: "Colour",
        type: "select",
        options: [
          { value: "mono", label: "Mono" },
          { value: "rgb", label: "RGB" },
        ],
      },
    ],
    geom: (p) => {
      const r = num(p.res, 4);
      const side = p.connector === "right" ? "r" : "l";
      const cb = p.color === "mono" ? 1 : 3;
      return {
        w: 16,
        h: 16,
        pins: [
          { id: "x", dir: "in", side, at: 2, width: r, label: "X" },
          { id: "y", dir: "in", side, at: 5, width: r, label: "Y" },
          { id: "c", dir: "in", side, at: 8, width: cb, label: "C" },
          { id: "we", dir: "in", side, at: 11, width: 1, label: "WE", pull: 1 },
          { id: "clk", dir: "in", side, at: 14, width: 1, clock: true },
        ],
      };
    },
    initState: (p) => ({ fb: new Uint8Array(1 << (2 * num(p.res, 4))), fbWritten: new Uint8Array(1 << (2 * num(p.res, 4))), fbTouched: new Uint8Array(1 << (2 * num(p.res, 4))), fbWriteVersion: 0, ver: 0, lastClk: 0 }),
    evaluate(io, p, s) {
      const n = 1 << num(p.res, 4);
      const fb = s.fb as Uint8Array;
      const clkU = io.iu[4] !== 0;
      const clk = io.iv[4]!;
      // An unconnected clock means "immediate mode": write whenever WE is 1.
      const edge = clkU ? true : s.lastClk === 0 && clk === 1;
      s.lastClk = clkU ? -1 : clk;
      if (edge && !io.iu[3] && io.iv[3] && !io.iu[0] && !io.iu[1]) {
        const i = (io.iv[1]! % n) * n + (io.iv[0]! % n);
        const c = io.iu[2] ? 0 : io.iv[2]!;
        // Unknown colour currently renders dark, but cannot count as a known written pixel.
        const written = s.fbWritten ?? (s.fbWritten = new Uint8Array(fb.length));
        written[i] = io.iu[2] ? 0 : 1;
        const touched = s.fbTouched ?? (s.fbTouched = new Uint8Array(fb.length));
        touched[i] = 1;
        s.fbLastWrite = { index: i, value: c, known: !io.iu[2] };
        s.fbWriteVersion = (s.fbWriteVersion ?? 0) + 1;
        if (fb[i] !== c) {
          fb[i] = c;
          s.ver = ((s.ver as number) ?? 0) + 1;
        }
      }
    },
    transistors: () => 0,
    pkg: () => "TFT",
  },

  // ---- Gates ----
  {
    kind: "not",
    name: "NOT",
    category: "gates",
    blurb: "Flips 0 to 1 and 1 to 0.",
    keywords: "not inverter invert negate",
    defaults: { bits: 1 },
    props: [BITS],
    isGate: true,
    geom: (p) => ({
      w: 3,
      h: 2,
      pins: [
        { id: "i0", dir: "in", side: "l", at: 1, width: num(p.bits, 1) },
        { id: "o", dir: "out", side: "r", at: 1, width: num(p.bits, 1) },
      ],
    }),
    evaluate(io, p) {
      const m = mask(num(p.bits, 1));
      io.ou[0] = io.iu[0]! & m;
      io.ov[0] = (~io.iv[0]! & ~io.iu[0]! & m) >>> 0;
    },
    transistors: (p) => 2 * num(p.bits, 1),
    pkg: () => "74HC04",
  },
  {
    kind: "buf",
    name: "Buffer",
    category: "gates",
    blurb: "Passes its input straight through.",
    keywords: "buffer repeater pass",
    defaults: { bits: 1 },
    props: [BITS],
    isGate: true,
    geom: (p) => ({
      w: 3,
      h: 2,
      pins: [
        { id: "i0", dir: "in", side: "l", at: 1, width: num(p.bits, 1) },
        { id: "o", dir: "out", side: "r", at: 1, width: num(p.bits, 1) },
      ],
    }),
    evaluate(io) {
      io.ov[0] = io.iv[0]!;
      io.ou[0] = io.iu[0]!;
    },
    transistors: (p) => 4 * num(p.bits, 1),
    pkg: () => "74HC125",
  },
  gate("and", "AND", "and", false, "1 only when every input is 1.", "74HC08", 2),
  gate("or", "OR", "or", false, "1 when any input is 1.", "74HC32", 2),
  gate("nand", "NAND", "and", true, "The universal gate. 0 only when every input is 1.", "74HC00", 2),
  gate("nor", "NOR", "or", true, "1 only when every input is 0.", "74HC02", 2),
  gate("xor", "XOR", "xor", false, "1 when an odd number of inputs are 1.", "74HC86", 4),
  gate("xnor", "XNOR", "xor", true, "1 when an even number of inputs are 1.", "74HC266", 4),

  // ---- Wiring ----
  // Tags (tunnels): a Receive tag carries whatever drives the Send tag with the same name — no wire.
  {
    kind: "tag-send",
    name: "Send tag",
    category: "wiring",
    blurb: "Sends this signal to every Receive tag with the same name, without a wire.",
    keywords: "tag tunnel label send net name wireless",
    defaults: { bits: 1 },
    props: [BITS],
    geom: (p) => ({ w: 4, h: 2, pins: [{ id: "i", dir: "in", side: "l", at: 1, width: num(p.bits, 1) }] }),
    transistors: () => 0,
  },
  {
    kind: "tag-recv",
    name: "Receive tag",
    category: "wiring",
    blurb: "Gives you the signal sent to the Send tag with the same name.",
    keywords: "tag tunnel label receive net name wireless",
    defaults: { bits: 1 },
    props: [BITS],
    geom: (p) => ({ w: 4, h: 2, pins: [{ id: "o", dir: "out", side: "r", at: 1, width: num(p.bits, 1) }] }),
    transistors: () => 0,
  },
  {
    kind: "split",
    name: "Splitter",
    category: "wiring",
    blurb: "Fans a bus out into individual bits.",
    keywords: "splitter split bus bits fan out unbundle",
    defaults: { bits: 4 },
    props: [BITS],
    geom: (p) => {
      const n = num(p.bits, 4);
      const pins: PinSpec[] = [{ id: "i", dir: "in", side: "l", at: 1, width: n }];
      for (let i = 0; i < n; i++) pins.push({ id: `b${i}`, dir: "out", side: "r", at: i + 1, width: 1, label: `${i}` });
      return { w: 2, h: n + 1, pins };
    },
    evaluate(io, p) {
      const n = num(p.bits, 4);
      for (let i = 0; i < n; i++) {
        io.ov[i] = ((i<32?io.iv[0]!:io.highIn?.[0]??0) >>> (i%32)) & 1;
        io.ou[i] = ((i<32?io.iu[0]!:io.highUnknown?.[0]??0) >>> (i%32)) & 1;
        if(io.oz)io.oz[i]=i<32?((io.iz?.[0]??0)>>>i)&1:0;
      }
    },
    transistors: () => 0,
  },
  {
    kind: "merge",
    name: "Merger",
    category: "wiring",
    blurb: "Bundles individual bits into one bus.",
    keywords: "merger merge join bus bits bundle combine",
    defaults: { bits: 4 },
    props: [BITS],
    geom: (p) => {
      const n = num(p.bits, 4);
      const pins: PinSpec[] = [];
      for (let i = 0; i < n; i++) pins.push({ id: `b${i}`, dir: "in", side: "l", at: i + 1, width: 1, label: `${i}` });
      pins.push({ id: "o", dir: "out", side: "r", at: 1, width: n });
      return { w: 2, h: n + 1, pins };
    },
    evaluate(io, p) {
      const n = num(p.bits, 4);
      let v = 0;
      let u = 0;
      let high=0,highU=0,z=0;
      for (let i = 0; i < n; i++) {
        if(i<32){
          v |= (io.iv[i]! & 1) << i;
          u |= (io.iu[i]! & 1) << i;
          z |= ((io.iz?.[i]??0)&1)<<i;
        }else{
          high|=(io.iv[i]!&1)<<(i-32);
          highU|=(io.iu[i]!&1)<<(i-32);
        }
      }
      if(io.oz)io.oz[0]=z>>>0;
      if(io.highOut){ io.highOut[0]=(high&~highU)>>>0;io.highOutUnknown![0]=highU>>>0; }
      io.ov[0] = (v & ~u) >>> 0;
      io.ou[0] = u >>> 0;
    },
    transistors: () => 0,
  },

  // ---- Plexers ----
  {
    kind: "mux",
    name: "Multiplexer",
    category: "plexers",
    blurb: "Picks one of its inputs using the select lines.",
    keywords: "mux multiplexer select choose switch selector",
    defaults: { bits: 1, sel: 1 },
    props: [BITS, { key: "sel", label: "Select bits", type: "int", min: 1, max: 3 }],
    geom: (p) => {
      const s = num(p.sel, 1);
      const n = 1 << s;
      const bits = num(p.bits, 1);
      const h = n * 2 + 2;
      const pins: PinSpec[] = [];
      for (let i = 0; i < n; i++) pins.push({ id: `d${i}`, dir: "in", side: "l", at: 2 + i * 2, width: bits, label: `${i}` });
      pins.push({ id: "s", dir: "in", side: "b", at: p.enable ? 1 : 2, width: s, label: "S" });
      if (p.enable) pins.push({id:"en", dir:"in", side:"b", at:3, width:1, label:"EN", pull:1});
      pins.push({ id: "o", dir: "out", side: "r", at: h / 2, width: bits });
      return { w: 4, h, pins };
    },
    evaluate(io, p) {
      const s = num(p.sel, 1);
      const n = 1 << s;
      if (p.enable && !io.iu[n+1] && !io.iv[n+1]) {
        io.ov[0] = 0;
        io.ou[0] = 0;
        return;
      }
      if (io.iu[n] || (p.enable && io.iu[n+1])) {
        io.ov[0] = 0;
        io.ou[0] = mask(num(p.bits, 1));
        return;
      }
      const k = io.iv[n]! & (n - 1);
      io.ov[0] = io.iv[k]!;
      io.ou[0] = io.iu[k]!;
    },
    transistors: (p) => 6 * (1 << num(p.sel, 1)) * num(p.bits, 1),
    pkg: () => "74HC157",
  },
  {
    kind: "demux",
    name: "Demultiplexer",
    category: "plexers",
    blurb: "Routes one input to the output chosen by select.",
    keywords: "demux demultiplexer route distribute",
    defaults: { bits: 1, sel: 1 },
    props: [BITS, { key: "sel", label: "Select bits", type: "int", min: 1, max: 3 }],
    geom: (p) => {
      const s = num(p.sel, 1);
      const n = 1 << s;
      const bits = num(p.bits, 1);
      const h = n * 2 + 2;
      const pins: PinSpec[] = [{ id: "i", dir: "in", side: "l", at: h / 2, width: bits }];
      pins.push({ id: "s", dir: "in", side: "b", at: 2, width: s, label: "S" });
      for (let i = 0; i < n; i++) pins.push({ id: `o${i}`, dir: "out", side: "r", at: 2 + i * 2, width: bits, label: `${i}` });
      return { w: 4, h, pins };
    },
    evaluate(io, p) {
      const n = 1 << num(p.sel, 1);
      const m = mask(num(p.bits, 1));
      const selU = io.iu[1]!;
      const k = io.iv[1]! & (n - 1);
      for (let i = 0; i < n; i++) {
        if (selU) {
          io.ov[i] = 0;
          io.ou[i] = m;
        } else if (i === k) {
          io.ov[i] = io.iv[0]!;
          io.ou[i] = io.iu[0]!;
        } else {
          io.ov[i] = 0;
          io.ou[i] = 0;
        }
      }
    },
    transistors: (p) => 6 * (1 << num(p.sel, 1)) * num(p.bits, 1),
    pkg: () => "74HC139",
  },
  {
    kind: "decoder",
    name: "Decoder",
    category: "plexers",
    blurb: "Turns a binary number into one active line.",
    keywords: "decoder one hot address select",
    defaults: { sel: 2 },
    props: [{ key: "sel", label: "Select bits", type: "int", min: 1, max: 4 }],
    geom: (p) => {
      const s = num(p.sel, 2);
      const n = 1 << s;
      const h = n + 2;
      const pins: PinSpec[] = [{ id: "s", dir: "in", side: "l", at: Math.floor(h / 2), width: s, label: "S" }];
      for (let i = 0; i < n; i++) pins.push({ id: `o${i}`, dir: "out", side: "r", at: 1 + i, width: 1, label: `${i}` });
      return { w: 4, h, pins };
    },
    evaluate(io, p) {
      const n = 1 << num(p.sel, 2);
      const u = io.iu[0]!;
      const k = io.iv[0]!;
      for (let i = 0; i < n; i++) {
        io.ov[i] = !u && i === k ? 1 : 0;
        io.ou[i] = u ? 1 : 0;
      }
    },
    transistors: (p) => 2 * (1 << num(p.sel, 2)) * (num(p.sel, 2) + 1),
    pkg: () => "74HC138",
  },

  // ---- Arithmetic ----
  {
    kind: "add",
    name: "Adder",
    category: "arith",
    blurb: "Adds A + B + carry-in.",
    keywords: "adder add sum plus arithmetic carry alu",
    defaults: { bits: 4 },
    props: [BITS],
    geom: (p) => {
      const b = num(p.bits, 4);
      return {
        w: 4,
        h: 6,
        pins: [
          { id: "a", dir: "in", side: "l", at: 1, width: b, label: "A" },
          { id: "b", dir: "in", side: "l", at: 3, width: b, label: "B" },
          { id: "ci", dir: "in", side: "l", at: 5, width: 1, label: "Cin", pull: 0 },
          { id: "s", dir: "out", side: "r", at: 2, width: b, label: "S" },
          { id: "co", dir: "out", side: "r", at: 4, width: 1, label: "Cout" },
        ],
      };
    },
    evaluate(io, p) {
      const b = num(p.bits, 4);
      const m = mask(b);
      if (io.iu[0] || io.iu[1] || io.iu[2]) {
        io.ov[0] = 0;
        io.ou[0] = m;
        io.ov[1] = 0;
        io.ou[1] = 1;
        return;
      }
      const sum = io.iv[0]! + io.iv[1]! + (io.iv[2]! & 1);
      io.ov[0] = (sum % 2 ** b) >>> 0;
      io.ou[0] = 0;
      io.ov[1] = sum >= 2 ** b ? 1 : 0;
      io.ou[1] = 0;
    },
    transistors: (p) => 28 * num(p.bits, 4),
    pkg: () => "74HC283",
  },
  {
    kind: "cmp",
    name: "Comparator",
    category: "arith",
    blurb: "Tells you whether A is less than, equal to, or greater than B.",
    keywords: "comparator compare equal less greater",
    defaults: { bits: 4 },
    props: [BITS],
    geom: (p) => {
      const b = num(p.bits, 4);
      return {
        w: 4,
        h: 4,
        pins: [
          { id: "a", dir: "in", side: "l", at: 1, width: b, label: "A" },
          { id: "b", dir: "in", side: "l", at: 3, width: b, label: "B" },
          { id: "lt", dir: "out", side: "r", at: 1, width: 1, label: "<" },
          { id: "eq", dir: "out", side: "r", at: 2, width: 1, label: "=" },
          { id: "gt", dir: "out", side: "r", at: 3, width: 1, label: ">" },
        ],
      };
    },
    evaluate(io) {
      const u = io.iu[0] || io.iu[1] ? 1 : 0;
      const a = io.iv[0]!;
      const b = io.iv[1]!;
      io.ov[0] = !u && a < b ? 1 : 0;
      io.ov[1] = !u && a === b ? 1 : 0;
      io.ov[2] = !u && a > b ? 1 : 0;
      io.ou[0] = io.ou[1] = io.ou[2] = u;
    },
    transistors: (p) => 30 * num(p.bits, 4),
    pkg: () => "74HC85",
  },

  // ---- Memory ----
  {
    kind: "dff",
    name: "D Flip-Flop",
    category: "memory",
    blurb: "Remembers D on every rising clock edge.",
    keywords: "flip flop dff d latch register memory bit edge",
    defaults: {},
    props: [],
    geom: () => ({
      w: 4,
      h: 4,
      pins: [
        { id: "d", dir: "in", side: "l", at: 1, width: 1, label: "D" },
        { id: "clk", dir: "in", side: "l", at: 3, width: 1, clock: true },
        { id: "q", dir: "out", side: "r", at: 1, width: 1, label: "Q" },
        { id: "qn", dir: "out", side: "r", at: 3, width: 1, label: "Q̅" },
      ],
    }),
    initState: () => ({ q: 0, qu: 0, lastClk: 0 }),
    evaluate(io, _p, s) {
      const clk = io.iu[1] ? -1 : io.iv[1]!;
      const edge = risingEdge(s.lastClk, clk);
      if (!io.initializing && edge !== "none") storeWord(s, io.iv[0]!, io.iu[0]!, 1, edge === "definite");
      s.lastClk = clk;
      io.ov[0] = s.q ?? 0;
      io.ou[0] = s.qu ?? 0;
      io.ov[1] = ((s.q ?? 0) ^ 1) & ~(s.qu ?? 0);
      io.ou[1] = s.qu ?? 0;
    },
    transistors: () => 24,
    pkg: () => "74HC74",
  },
  {
    kind: "reg",
    name: "Register",
    category: "memory",
    blurb: "Stores a whole word on each rising clock edge.",
    keywords: "register store word latch memory",
    defaults: { bits: 8 },
    props: [BITS],
    geom: (p) => {
      const b = num(p.bits, 8);
      return {
        w: 5,
        h: 6,
        pins: [
          { id: "d", dir: "in", side: "l", at: 1, width: b, label: "D" },
          { id: "en", dir: "in", side: "l", at: 3, width: 1, label: "en", pull: 1 },
          { id: "clk", dir: "in", side: "l", at: 5, width: 1, clock: true },
          { id: "clr", dir: "in", side: "b", at: 2, width: 1, label: "clr", pull: 0 },
          { id: "q", dir: "out", side: "r", at: 1, width: b, label: "Q" },
        ],
      };
    },
    initState: () => ({ q: 0, qu: 0, lastClk: 0 }),
    evaluate(io, p, s) {
      const m = mask(num(p.bits, 8));
      const clk = io.iu[2] ? -1 : io.iv[2]!;
      const edge = risingEdge(s.lastClk, clk);
      if (!io.initializing) {
        if (edge !== "none" && (io.iu[1] || io.iv[1])) storeWord(s, io.iv[0]!, io.iu[0]!, m, edge === "definite" && !io.iu[1]);
        clearWord(s, io.iv[3]!, io.iu[3]!, m);
      }
      s.lastClk = clk;
      io.ov[0] = s.q ?? 0;
      io.ou[0] = s.qu ?? 0;
    },
    transistors: (p) => 26 * num(p.bits, 8),
    pkg: () => "74HC574",
  },
  {
    kind: "counter",
    name: "Counter",
    category: "memory",
    blurb: "Counts up by one on each rising clock edge.",
    keywords: "counter count increment timer program counter pc",
    defaults: { bits: 4 },
    props: [BITS],
    geom: (p) => {
      const b = num(p.bits, 4);
      return {
        w: 6,
        h: 6,
        pins: [
          { id: "en", dir: "in", side: "l", at: 1, width: 1, label: "en", pull: 1 },
          { id: "clk", dir: "in", side: "l", at: 3, width: 1, clock: true },
          { id: "clr", dir: "in", side: "l", at: 5, width: 1, label: "clr", pull: 0 },
          { id: "q", dir: "out", side: "r", at: 2, width: b, label: "Q" },
          { id: "c", dir: "out", side: "r", at: 4, width: 1, label: "max" },
        ],
      };
    },
    initState: () => ({ q: 0, qu: 0, lastClk: 0 }),
    evaluate(io, p, s) {
      const m = mask(num(p.bits, 4));
      const clk = io.iu[1] ? -1 : io.iv[1]!;
      const edge = risingEdge(s.lastClk, clk);
      if (!io.initializing && edge !== "none" && (io.iu[0] || io.iv[0])) {
        // Arithmetic with an uncertain count is conservatively unknown until reset.
        storeWord(s, ((s.q ?? 0) + 1) & m, s.qu ? m : 0, m, edge === "definite" && !io.iu[0]);
      }
      if (!io.initializing) clearWord(s, io.iv[2]!, io.iu[2]!, m);
      s.lastClk = clk;
      io.ov[0] = s.q ?? 0;
      io.ou[0] = s.qu ?? 0;
      const knownZero = (~(s.q ?? 0) & ~(s.qu ?? 0) & m) >>> 0;
      io.ov[1] = !s.qu && s.q === m ? 1 : 0;
      io.ou[1] = !knownZero && s.qu ? 1 : 0;
    },
    transistors: (p) => 40 * num(p.bits, 4),
    pkg: () => "74HC161",
  },
  {
    kind: "ram",
    name: "RAM",
    category: "memory",
    blurb: "Read and write words by address. Writes on the clock edge when WE is 1.",
    keywords: "ram memory sram storage address data write",
    defaults: { bits: 8, addr: 4 },
    props: [{...BITS,max:64}, { key: "addr", label: "Address bits", type: "int", min: 1, max: 12 }],
    geom: (p) => ({
      w: 6,
      h: 8,
      pins: [
        { id: "a", dir: "in", side: "l", at: 1, width: num(p.addr, 4), label: "A" },
        { id: "d", dir: "in", side: "l", at: 3, width: num(p.bits, 8), label: "D" },
        { id: "we", dir: "in", side: "l", at: 5, width: 1, label: "WE", pull: 0 },
        { id: "clk", dir: "in", side: "l", at: 7, width: 1, clock: true },
        { id: "q", dir: "out", side: "r", at: 4, width: num(p.bits, 8), label: "Q" },
      ],
    }),
    initState: (p) => ({ mem: new Uint32Array(1 << num(p.addr, 4)), memu: new Uint32Array(1 << num(p.addr, 4)), lastClk: 0 }),
    evaluate(io, p, s) {
      const m = mask(num(p.bits, 8));
      const mem = s.mem!;
      // Legacy live states from a recompile have known contents and no mask yet.
      const memu = (s.memu ??= new Uint32Array(mem.length));
      const clk = io.iu[3] ? -1 : io.iv[3]!;
      const edge = risingEdge(s.lastClk, clk);
      const addressMask = mem.length - 1;
      const addressUnknown = io.iu[0]! & addressMask;
      const address = io.iv[0]! & addressMask;
      const matches = (i: number) => ((i ^ address) & ~addressUnknown) === 0;
      if (!io.initializing && edge !== "none" && (io.iu[2] || io.iv[2])) {
        const definite = edge === "definite" && !io.iu[2] && !addressUnknown;
        const write = (i: number) => {
          const next = definite
            ? { v: (io.iv[1]! & ~io.iu[1]! & m) >>> 0, u: (io.iu[1]! & m) >>> 0 }
            : mergeWords(mem[i]!, memu[i]!, io.iv[1]!, io.iu[1]!, m);
          mem[i] = next.v;
          memu[i] = next.u;
        };
        if (!addressUnknown) write(address);
        else for (let i = 0; i < mem.length; i++) if (matches(i)) write(i);
      }
      s.lastClk = clk;
      let read = { v: mem[address]!, u: memu[address]! };
      if (addressUnknown) {
        for (let i = 0; i < mem.length; i++) if (matches(i)) read = mergeWords(read.v, read.u, mem[i]!, memu[i]!, m);
      }
      io.ov[0] = read.v;
      io.ou[0] = read.u;
    },
    transistors: (p) => 6 * num(p.bits, 8) * (1 << num(p.addr, 4)),
    pkg: () => "62256",
  },
  {
    kind: "rom",
    name: "ROM",
    category: "memory",
    blurb: "A lookup table. Type hex words in the inspector.",
    keywords: "rom memory lookup table program data eeprom",
    defaults: { bits: 8, addr: 4, data: "00 01 02 03" },
    props: [
      {...BITS,max:64},
      { key: "addr", label: "Address bits", type: "int", min: 1, max: 12 },
      { key: "data", label: "Contents (hex)", type: "text" },
    ],
    geom: (p) => ({
      w: 6,
      h: 4,
      pins: [
        { id: "a", dir: "in", side: "l", at: 2, width: num(p.addr, 4), label: "A" },
        { id: "q", dir: "out", side: "r", at: 2, width: num(p.bits, 8), label: "Q" },
      ],
    }),
    evaluate(io, p) {
      const bits = num(p.bits, 8);
      if (io.iu[0]) {
        io.ov[0] = 0;
        io.ou[0] = mask(bits);
        if (bits > 32 && io.highOutUnknown) io.highOutUnknown[0] = mask(bits - 32);
        return;
      }
      const words = String(p.data ?? "").trim().split(/[\s,]+/);
      const word = (words[io.iv[0]!] ?? "0").replace(/^0x/i, "");
      io.ov[0] = (parseInt(word.slice(-8), 16) & mask(bits)) >>> 0;
      if (bits > 32 && io.highOut) io.highOut[0] = (parseInt(word.slice(-16,-8),16) & mask(bits-32)) >>> 0;
      io.ou[0] = 0;
    },
    transistors: (p) => num(p.bits, 8) * (1 << num(p.addr, 4)),
    pkg: () => "28C256",
  },
];

// Components whose upper word is an independent lane share the same gate
// and register semantics. Selector and clock pins stay in the low lane.
const laneKinds=new Set(["mux","demux","reg","ram","tag-send","tag-recv","split","merge","add"]);
for(const def of defs){
  if(!def.isGate&&!laneKinds.has(def.kind))continue;
  def.props=def.props.map(spec=>spec.type==="int"&&spec.key==="bits"?{...spec,max:64}:spec);
  const evaluate=def.evaluate;
  if(!evaluate||["split","merge"].includes(def.kind))continue;
  def.evaluate=(io,p,s)=>{
    const bits=Number(p.bits);
    if(bits<=32||!io.highOut)return evaluate(io,p,s);
    const lower={...p,bits:32};
    evaluate(io,lower,s);
    const pins=def.geom(p).pins.filter(pin=>pin.dir==="in");
    const lane:EvalIO={
      initializing:io.initializing,
      iv:pins.map((pin,i)=>pin.width>32?io.highIn![i]!:io.iv[i]!),
      iu:pins.map((pin,i)=>pin.width>32?io.highUnknown![i]!:io.iu[i]!),
      ov:io.highOut,ou:io.highOutUnknown!,
    };
    if(def.kind==="add"){lane.iv[2]=io.ov[1]!;lane.iu[2]=io.ou[1]!;}
    const upper:NodeState=def.kind==="reg" || def.kind==="ram" ? (s.upper??=def.initState!(p)) : s;
    evaluate(lane,{...p,bits:bits-32},upper);
    if(def.kind==="add"){io.ov[1]=lane.ov[1]!;io.ou[1]=lane.ou[1]!;}
  };
}
defs.push(...datapathParts);
export const LIBRARY: Record<string, PartDef> = Object.fromEntries(defs.map((d) => [d.kind, d]));

export function supportsWordWidth(kind:string, bits:number) {
  if (!Number.isInteger(bits) || bits<1 || bits>64) return false;
  if(bits<=32)return true;
  return !!LIBRARY[kind]?.props.some(p=>p.key==="bits"&&p.type==="int"&&p.max===64);
}

export const CATEGORY_ORDER: Category[] = ["io", "gates", "wiring", "plexers", "arith", "memory", "chips"];

/* ---------- Custom chips ---------- */

export interface ChipPin {
  partId: string;
  label: string;
  width: number;
}

const boundaryCache = new WeakMap<Circuit, { inputs: ChipPin[]; outputs: ChipPin[] }>();

/** A chip's pins, from its input and output parts in reading order. Cached per circuit version (treat as read-only). */
export function chipBoundary(c: Circuit): { inputs: ChipPin[]; outputs: ChipPin[] } {
  const hit = boundaryCache.get(c);
  if (hit) return hit;
  const result = chipBoundaryNow(c);
  boundaryCache.set(c, result);
  return result;
}

function chipBoundaryNow(c: Circuit): { inputs: ChipPin[]; outputs: ChipPin[] } {
  const inputs: ChipPin[] = [];
  const outputs: ChipPin[] = [];
  const sorted = [...c.parts].sort((a, b) => a.y - b.y || a.x - b.x);
  for (const p of sorted) {
    const def = LIBRARY[p.kind];
    if (!def?.boundary) continue;
    const width = typeof p.props.bits === "number" && (p.kind === "number" || p.kind === "probe") ? p.props.bits : 1;
    const pin = { partId: p.id, label: p.label || (def.boundary === "input" ? "in" : "out"), width };
    (def.boundary === "input" ? inputs : outputs).push(pin);
  }
  const reorder = (pins: ChipPin[], order: string[] | undefined) => {
    if (!Array.isArray(order)) return pins;
    const rank = new Map(order.filter(id => typeof id === "string").map((id, index) => [id, index]));
    return pins.sort((a, b) => (rank.get(a.partId) ?? Infinity) - (rank.get(b.partId) ?? Infinity));
  };
  return { inputs: reorder(inputs, c.pinOrder?.inputs), outputs: reorder(outputs, c.pinOrder?.outputs) };
}

/** Transistors inside a circuit, chips included (the same count as Engine.stats). */
export function circuitTransistors(c: Circuit, circuits: Project["circuits"], seen: readonly string[] = []): number {
  if (seen.includes(c.id) || seen.length > 16) return 0;
  let n = 0;
  for (const part of c.parts) {
    if (part.kind === "chip") {
      const inner = circuits[String(part.props.circuit)];
      if (inner) n += circuitTransistors(inner, circuits, [...seen, c.id]);
    } else {
      const def = LIBRARY[part.kind];
      if (def) n += def.transistors(propsOf(part));
    }
  }
  return n;
}

/**
 * Platform sizes, like Shapez 2's platforms: a chip's footprint is chosen by how much silicon it
 * really needs, so an ALU is visibly bigger than a small helper. The size tier only grows the body;
 * pins stay centred on their sides.
 */
export type PlatformSize = "S" | "M" | "L" | "XL";
export const PLATFORM_TIERS: readonly { size: PlatformSize; below: number; w: number; h: number }[] = [
  { size: "S", below: 200, w: 6, h: 2 },
  { size: "M", below: 2_000, w: 8, h: 4 },
  { size: "L", below: 20_000, w: 12, h: 8 },
  { size: "XL", below: Infinity, w: 16, h: 12 },
];
export function platformTier(transistors: number) {
  return PLATFORM_TIERS.find((tier) => transistors < tier.below)!;
}

const chipGeomCache = new WeakMap<Circuit, { circuits: Project["circuits"] | null; geom: { w: number; h: number; pins: PinSpec[]; platform: PlatformSize } }>();

/** A chip's body and pins. With the project, the body takes its platform size from its real area. */
export function chipGeom(c: Circuit, project?: Pick<Project, "circuits">) {
  const circuits = project?.circuits ?? null;
  const cached = chipGeomCache.get(c);
  if (cached && cached.circuits === circuits) return cached.geom;
  const { inputs, outputs } = chipBoundary(c);
  const rows = Math.max(inputs.length, outputs.length, 1);
  const tier = circuits ? platformTier(circuitTransistors(c, circuits)) : PLATFORM_TIERS[0]!;
  const h = Math.max(rows * 2, tier.h,c.face?22:0);
  const longest = Math.max(4, ...[...inputs, ...outputs].map((p) => p.label.length));
  const w = Math.max(tier.w,c.face?20:0, Math.min(12, Math.ceil(longest * 0.9) + 4));
  // Each side's pins sit centred on that side, two grid units apart.
  const top = (n: number) => {
    const inset = Math.floor((h - n * 2) / 2);
    // Illustrated packages share a two-cell pin grid across adjacent stages.
    return c.face && inset > 0 && inset % 2 === 0 ? inset + 1 : inset;
  };
  const pins: PinSpec[] = [
    ...inputs.map((p, i) => ({ id: p.partId, dir: "in" as const, side: "l" as const, at: top(inputs.length) + 1 + i * 2, width: p.width, label: p.label })),
    ...outputs.map((p, i) => ({ id: p.partId, dir: "out" as const, side: "r" as const, at: top(outputs.length) + 1 + i * 2, width: p.width, label: p.label })),
  ];
  const geom = { ...(c.design?designGeometry(pins,c.design,w,h):{ w, h, pins }), platform: tier.size };
  chipGeomCache.set(c, { circuits, geom });
  return geom;
}

export function partGeom(part: Part, project: Project) {
  if (part.kind === "chip") {
    const c = project.circuits[String(part.props.circuit)];
    if (c) return chipGeom(c, project);
    return { w: 6, h: 2, pins: [] as PinSpec[] };
  }
  const def = LIBRARY[part.kind];
  if (!def) return { w: 2, h: 2, pins: [] as PinSpec[] };
  return def.geom({ ...def.defaults, ...part.props });
}

export function partName(part: Part, project: Project) {
  if (part.kind === "chip") return project.circuits[String(part.props.circuit)]?.name ?? "Missing chip";
  return LIBRARY[part.kind]?.name ?? part.kind;
}

export function propsOf(part: Part) {
  const def = LIBRARY[part.kind];
  return def ? { ...def.defaults, ...part.props } : part.props;
}
