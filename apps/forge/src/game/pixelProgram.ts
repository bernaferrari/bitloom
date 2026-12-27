import type { Project } from "../model/types";

// Scanlines of one sampled period. Bit zero is the leftmost pixel.
// The break at (7, 8) is made in the upload, never in the reference.
export const waveform = [
  "................",
  "................",
  "................",
  "...###..........",
  "..##.##.........",
  "..#...#.........",
  ".##...##........",
  ".#.....##.....#.",
  ".#.....##.....#.",
  "........##...##.",
  ".........#...#..",
  ".........##.##..",
  "..........###...",
  "................",
  "................",
  "................",
].map((row) => [...row].reduce((v, bit, x) => (bit === "#" ? v | (1 << x) : v), 0));

// Older saved boards shipped with different CPU data. Keep their checks
// and single-bit repairs consistent even after a user edits the program.
const originalWaveform = [
  0, 0, 0, 56, 108, 68, 198, 130, 16770, 16640, 25344, 8704, 13824, 7168, 0, 0,
];
const legacyMasks = [
  0, 2064, 1056, 4080, 8184, 16380, 14748, 14748, 16380, 32766, 24570, 20466, 3120, 7224, 0, 0,
];
export function referenceMasks(p: Project) {
  const display = p.circuits[p.main]?.parts.find((part) => part.id === "display");
  switch (display?.props.pattern) {
    case "wave-centred":
      return waveform;
    case "wave":
      return originalWaveform;
    default:
      return legacyMasks;
  }
}
export function hasWaveform(p: Project) {
  return referenceMasks(p) !== legacyMasks;
}

export function uploadProgram(rows: number[]) {
  return [
    ...rows.flatMap((row, y) => [0x24080000 + row, 0xac080000 + 4 * y]),
    0x24080001,
    0xac080040, // start GPU
    0x8c090000,
    0x8c0a0004,
    0x8c0b0008,
    0x8c0c000c, // CPU has bus priority
    0x1000ffff,
  ];
}

const instructions = ["mov", "add", "xor", "and"];
// Seven-bit lane instructions: two opcode bits, two source bits, three literal bits.
export function assembleShader(text: string) {
  const lines = text
    .split("\n")
    .map((s) => s.split(";")[0]!.trim().toLowerCase())
    .filter(Boolean);
  if (lines.length !== 4) throw Error("Enter four instructions, one per line.");
  return lines.map((line, i) => {
    const m = /^(mov|add|xor|and)\s+(x|y|#?[0-7])$/.exec(line);
    if (!m) throw Error("Line " + (i + 1) + " needs mov, add, xor or and followed by x, y or 0–7.");
    const arg = m[2]!;
    return (
      (instructions.indexOf(m[1]!) << 5) |
      (arg === "x" ? 8 : arg === "y" ? 16 : Number(arg.replace("#", "")))
    );
  });
}
export function shaderLine(word: number) {
  const src = (word >>> 3) & 3;
  return (
    instructions[(word >>> 5) & 3] + " " + (src === 1 ? "x" : src === 2 ? "y" : String(word & 7))
  );
}
export const defaultKernel = "mov y\nadd 2\nand 4\nadd 3";
export const hexWords = (words: number[]) => words.map((v) => v.toString(16)).join(" ");
export function readRom(p: Project, sheet: string, id: string) {
  const rom = p.circuits[sheet]?.parts.find((part) => part.id === id && part.kind === "rom");
  return String(rom?.props.data ?? "")
    .trim()
    .split(/[\s,]+/)
    .map((v) => parseInt(v, 16) >>> 0);
}
export function writeRom(p: Project, sheet: string, id: string, words: number[]) {
  const c = p.circuits[sheet]!;
  const parts = c.parts.map((part) =>
    part.id !== id || part.kind !== "rom"
      ? part
      : { ...part, props: { ...part.props, data: hexWords(words) } },
  );
  return { ...p, circuits: { ...p.circuits, [sheet]: { ...c, parts } } };
}
// A separate expected image catches faults in the hardware as well as the upload.
export function expectedFrame(
  program: number[],
  width: number,
  masks = waveform,
  initial?: Uint8Array,
) {
  // Register values survive masked pixels, reused tiles and frame interrupts.
  const registers = initial?.slice() ?? new Uint8Array(width);
  const pixels = new Uint8Array(256);
  const instructions = program.slice(0, 4);
  for (let index = 0; index < 256; index++) {
    const x = index % 16,
      y = index >> 4,
      lane = index % width;
    let r = registers[lane]!;
    for (const word of instructions) {
      const src = (word >>> 3) & 3;
      const v = src === 1 ? x : src === 2 ? y : word & 7;
      r = [v, r + v, r ^ v, r & v][(word >>> 5) & 3]! & 7;
    }
    registers[lane] = r;
    pixels[index] = masks[y]! & (1 << x) ? r : 0;
  }
  return { pixels, registers };
}

import { instruction } from "./mips";
import { iOps, rOps } from "./mipsCodes";
export function cpuLine(word: number) {
  const op = instruction(word);
  return op.mnemonic === ".word" ? ".word 0x" + word.toString(16) : op.mnemonic + " " + op.args;
}

export function assembleUpload(text: string) {
  const words: number[] = [];
  for (const [index, source] of text.split("\n").entries()) {
    const line = source.split(";")[0]!.trim().toLowerCase();
    if (!line) continue;
    const fail = (s: string): never => {
      throw Error("Line " + (index + 1) + ". " + s);
    };
    if (words.length >= 256) fail("Instruction ROM holds 256 words.");
    const [name = "", args = ""] = line.split(/\s(.*)/);
    const reg = (s: string) => {
      if (/^\$t[0-7]$/.test(s)) return Number(s[2]) + 8;
      if (/^\$\d+$/.test(s) && Number(s.slice(1)) <= 31) return Number(s.slice(1));
      return fail("Use $0–$31 or $t0–$t7.");
    };
    const imm = (s: string) => {
      if (!/^(?:-?\d+|0x[0-9a-f]{1,4})$/.test(s) || Number(s) < -32768 || Number(s) > 65535)
        fail("Expected a 16-bit immediate.");
      return Number(s) & 65535;
    };
    if (name === ".word" && /^0x[0-9a-f]{1,8}$/.test(args.trim())) {
      words.push(Number(args));
      continue;
    }
    const op = Number(Object.keys(iOps).find((k) => iOps[+k] === name));
    const fn = Number(Object.keys(rOps).find((k) => rOps[+k] === name));
    const fields = args.split(",").map((s) => s.trim());
    const [a = "", b = "", c = ""] = fields;
    let word: number;
    if (op === 35 || op === 43) {
      const m = /^([^()]+)\(([^()]+)\)$/.exec(b);
      if (fields.length !== 2 || !m) return fail("Use " + name + " $t0, 0($0).");
      word = (op << 26) | (reg(m[2]!) << 21) | (reg(a) << 16) | imm(m[1]!);
    } else if (fields.length === 3 && fn) {
      word = (reg(b) << 21) | (reg(c) << 16) | (reg(a) << 11) | fn;
    } else if (fields.length === 3 && op) {
      word = (op << 26) | (reg(op === 9 ? b : a) << 21) | (reg(op === 9 ? a : b) << 16) | imm(c);
    } else return fail("Check the instruction and operands.");
    words.push(word >>> 0);
  }
  if (!words.length) throw Error("Enter a MIPS program.");
  return words;
}
