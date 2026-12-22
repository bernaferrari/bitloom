import { buildUnit } from "./processor";
import type { Project } from "../model/types";
import { assembleUpload, cpuLine, hexWords, readRom, writeRom } from "./pixelProgram";

const ops = [
  { name: "and", code: 0, fn: 36 },
  { name: "eor", code: 1, fn: 38 },
  { name: "sub", code: 2, fn: 35 },
  { name: "add", code: 4, fn: 33 },
  { name: "orr", code: 12, fn: 37 },
];
export const mixedLoop = `addiu $1, $0, 5
addiu $2, $0, 0
arm.add r2, r2, r1
addiu $1, $1, -1
bne $1, $0, -3
sw $2, 0($0)
beq $0, $0, -1`;

// Only unconditional, unshifted A32 register operations without flag writes.
// R1–R12 share their numerical MIPS register indices. No PC, SP or link register.
export function translateWord(word: number) {
  if ((word & 0xfe100ff0) >>> 0 !== 0xe0000000) return;
  const op = ops.find((op) => op.code === ((word >>> 21) & 15));
  const d = (word >>> 12) & 15,
    a = (word >>> 16) & 15,
    b = word & 15;
  if (!op || [a, b, d].some((i) => !i || i > 12)) return;
  return {
    text: "arm." + op.name + " r" + d + ", r" + a + ", r" + b,
    word: (a << 21) | (b << 16) | (d << 11) | op.fn,
  };
}
export function assemblePipeline(source: string) {
  const text = source
    .split("\n")
    .map((s, i) => {
      const line = s.split(";")[0]!.trim().toLowerCase();
      if (!line.startsWith("arm.")) return line;
      const m = /^arm\.(\w+)\s+r(\d+)\s*,\s*r(\d+)\s*,\s*r(\d+)$/.exec(line);
      const op = ops.find((op) => op.name === m?.[1]);
      if (!m || !op || m.slice(2).some((reg) => +reg < 1 || +reg > 12))
        throw Error("Line " + (i + 1) + ". Try arm.add r3, r1, r2 with R1–R12.");
      const word = (0xe0000000 | (op.code << 21) | (+m[2]! << 12) | (+m[3]! << 16) | +m[4]!) >>> 0;
      return ".word 0x" + word.toString(16);
    })
    .join("\n");
  return assembleUpload(text);
}
export const pipelineWords = (p: Project) => readRom(p, "ifetch", "program");
export const listing = (words: number[]) =>
  words.map((w) => translateWord(w)?.text ?? cpuLine(w)).join("\n");

// Keep comments and formatting across saves, unless someone edited the ROM directly.
export function programSource(p: Project, words: number[]) {
  const source = p.circuits.ifetch?.parts.find((part) => part.id === "program")?.props.assembly;
  if (typeof source === "string") {
    try {
      const assembled = assemblePipeline(source);
      if (assembled.length === words.length && assembled.every((w, i) => w === words[i]))
        return source;
    } catch {
      /* Imported source may use a different assembler. */
    }
  }
  return listing(words);
}

// All decoding happens in ordinary editable parts between the ROM and IF/ID.
// The software decoder above is used for assembly, explanations and verification.
function buildBridge(p: Project) {
  const color = "#7652ac";
  buildUnit(p, "sharedRegister", "Shared register", color, { INDEX: 4 }, { VALID: 1 }, (n) => ({
    VALID: n.gate("and", [
      n.inv(n.cmp("INDEX.o", n.k(0, 4), 4).eq),
      n.cmp("INDEX.o", n.k(13, 4), 4).lt,
    ]),
  }));
  buildUnit(
    p,
    "armFields",
    "A32 fields",
    color,
    { WORD: 32 },
    { OP: 4, RN: 4, RD: 4, RM: 4, FORM: 1 },
    (n) => {
      const bits = n.split("WORD.o", 32);
      const field = (start: number) => n.merge(bits.slice(start, start + 4));
      const fixed = n.gate("and", ["WORD.o", n.k(0xfe100ff0, 32)], 32);
      return {
        OP: field(21),
        RN: field(16),
        RD: field(12),
        RM: field(0),
        FORM: n.cmp(fixed, n.k(0xe0000000, 32), 32).eq,
      };
    },
  );
  buildUnit(
    p,
    "armPack",
    "Pack R format",
    color,
    { FN: 6, RN: 4, RD: 4, RM: 4 },
    { OUT: 32 },
    (n) => {
      const z = n.k(0, 1);
      const index = (pin: string) => [...n.split(pin + ".o", 4), z];
      return {
        OUT: n.merge([
          ...n.split("FN.o", 6),
          ...Array<string>(5).fill(z),
          ...index("RD"),
          ...index("RM"),
          ...index("RN"),
          ...Array<string>(6).fill(z),
        ]),
      };
    },
  );
  buildUnit(p, "isaBridge", "A32 adapter", color, { WORD: 32 }, { OUT: 32, ARM: 1 }, (n) => {
    n.add("chip", { circuit: "armFields" }, "fields");
    n.wire("WORD.o", "fields.WORD");
    n.add(
      "rom",
      {
        addr: 4,
        bits: 6,
        data: hexWords(
          Array.from({ length: 16 }, (_, i) => ops.find((op) => op.code === i)?.fn ?? 0),
        ),
      },
      "opcode",
    );
    n.wire("fields.OP", "opcode.a");
    n.add("chip", { circuit: "armPack" }, "pack");
    n.wire("opcode.q", "pack.FN");
    const valid = ["fields.FORM", n.inv(n.cmp("opcode.q", n.k(0, 6), 6).eq)];
    for (const id of ["RN", "RD", "RM"]) {
      n.add("chip", { circuit: "sharedRegister" }, id);
      n.wire("fields." + id, id + ".INDEX");
      valid.push(id + ".VALID");
      n.wire("fields." + id, "pack." + id);
    }
    const active = n.gate("and", valid);
    return { OUT: n.mux(["WORD.o", "pack.OUT"], active, 32), ARM: active };
  });
  p.circuits.sharedRegister!.glyph = "1–12";
  p.circuits.armPack!.glyph = "PACK";
  p.circuits.armFields!.glyph = "A32";
  const adapter = p.circuits.isaBridge!;
  const grid: Record<string, [number, number]> = {
    WORD: [0, 5],
    fields: [15, 8],
    opcode: [38, 0],
    pack: [70, 7],
    RN: [42, 21],
    RD: [42, 31],
    RM: [42, 41],
    k0: [51, -3],
    k1: [61, -3],
    k2: [72, -2],
    k3: [74, 34],
    k4: [95, 6],
    OUT: [111, 7],
    ARM: [111, 37],
  };
  for (const q of adapter.parts) {
    const point = grid[q.id];
    if (point) [q.x, q.y] = point;
    if (["RN", "RD", "RM"].includes(q.id)) q.label = "Check " + q.id;
    if (q.id === "opcode") q.label = "Function";
  }
}
export function programPipeline(p: Project, source: string) {
  if (source.length > 65536) throw Error("Keep the program and comments under 65,536 characters.");
  const words = assemblePipeline(source);
  const next = writeRom(p, "ifetch", "program", words);
  const fetch = next.circuits.ifetch!;
  const feed = fetch.wires.find((w) => w.to.part === "IR" && w.to.pin === "i");
  const rom = fetch.parts.find((q) => q.id === "program" && q.kind === "rom");
  if (!rom) throw Error("Restore the instruction ROM first.");
  rom.props.assembly = source;
  if (!words.some(translateWord) || feed?.from.part === "adapter") return next;
  if (feed?.from.part !== "program" || feed.from.pin !== "q")
    throw Error("The ROM output is customized. Connect it directly to IR to install the adapter.");
  if (fetch.parts.some((part) => part.id === "adapter"))
    throw Error("Reconnect the adapter to IR before loading Arm instructions.");
  if (!next.circuits.isaBridge) {
    if (["armFields", "armPack", "sharedRegister"].some((id) => next.circuits[id]))
      throw Error("Rename the conflicting adapter chip first.");
    buildBridge(next);
  }
  fetch.parts = [
    ...fetch.parts,
    { id: "adapter", kind: "chip", props: { circuit: "isaBridge" }, rot: 0, x: 83, y: 6 },
  ];
  fetch.parts = fetch.parts.map((q) => (q.id === "IR" ? { ...q, x: 108 } : q));
  fetch.wires = [
    ...fetch.wires.map((w) =>
      w === feed ? { ...w, from: { part: "adapter", pin: "OUT" }, via: undefined } : w,
    ),
    { id: "adapterInput", from: feed.from, to: { part: "adapter", pin: "WORD" } },
  ];
  return next;
}
