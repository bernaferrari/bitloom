import type { Project, Circuit } from "../model/types";
import { buildPipelineCpu, isPipelineCpu, prefixProgram } from "./pipelineCpu";
import { changeDepth, stageLayout, type Depth } from "./depth";
import { buildDuo } from "./duo";
import { duoLessons, duoProgram, isDuo, type Side } from "./duoPrograms";
import { buildPixelComputer, isPixelComputer, hasBoardDevices } from "./pixelComputer";
import { isRV, rvSource, programRV, nativeRV } from "./rvProgram";
import { rvUpload } from "./rvGpu";
import { isStarCatch } from "./starCatch";
import { readRom, writeRom, referenceMasks } from "./pixelProgram";
import { frames, type PixelTrace } from "./pixelTrace";
import { pipelineWords } from "./isaBridge";

export type Machine = "pipeline" | "duo" | "gpu";
export function machineKind(p: Project): Machine | undefined {
  if (p.levelId || p.workshop) return;
  if (isDuo(p)) return "duo";
  if (isPixelComputer(p) && !isStarCatch(p)) return "gpu";
  if (isPipelineCpu(p) && !isRV(p)) return "pipeline";
}

// Derive the expected endpoints from the same builders as the examples.
// Only hold onto the top sheet, and use the user's actual pipeline depth.
const boards = new Map<string, Circuit>();
export function referenceBoard(p: Project) {
  const kind = machineKind(p);
  if (!kind) return;
  const depth = kind === "pipeline" ? (stageLayout(p.circuits[p.main]!).ids.length as Depth) : 5;
  const integrated = kind === "gpu" && !hasBoardDevices(p);
  const key = kind + depth + (integrated ? "-integrated" : "");
  let board = boards.get(key);
  if (!board) {
    const base =
      kind === "pipeline"
        ? changeDepth(buildPipelineCpu(), depth)
        : kind === "duo"
          ? buildDuo()
          : buildPixelComputer(true, undefined, 16, integrated);
    board = base.circuits[base.main]!;
    boards.set(key, board);
  }
  return board;
}

export const startInput = { pipeline: "memory.Y", duo: "ram.DATAA", gpu: "display.c" };
export const machineNames: Record<string, string> = {
  ifetch: "Fetch",
  decode: "Decode",
  alu: "Execute",
  memory: "Memory",
  commit: "Write back",
  fetchBuffer1: "Buffer 1",
  fetchBuffer2: "Buffer 2",
  fetchBuffer3: "Buffer 3",
  A: "Core A",
  B: "Core B",
  L1A: "Cache A",
  L1B: "Cache B",
  ram: "Shared RAM",
  main: "CPU",
  fabric: "Memory bus",
  sram: "Shared RAM",
  timing: "Clock divider",
  gpu: "GPU",
  display: "Display",
};
const pinLabels: Record<string, string> = {
  INST: "instruction",
  IR: "instruction",
  PC: "address",
  PCout: "address",
  Y: "result",
  A: "left input",
  B: "right input",
  WD: "register",
  WV: "register value",
  DST: "destination",
  MV: "forwarded value",
  MD: "forwarded register",
  VALUE: "result",
  CLK: "clock",
  TICK: "clock",
  SYS: "CPU clock",
  READ: "read value",
  ADDR: "address",
  WRITE: "write value",
  STORE: "write enable",
  D: "write value",
  GCLK: "GPU clock",
  HOLD: "pause",
  STALL: "wait",
  CLEAR: "discard",
  TAKE: "jump",
  TARGET: "jump address",
  LD: "load register",
  CMD: "request",
  SEND: "write value",
  REQ: "request",
  ACK: "acknowledge",
  SNOOP: "invalidate",
  WORD: "read value",
  Q: "read value",
  READY: "ready",
  DATA: "write value",
  ADDRESS: "address",
  RE: "read enable",
  WE: "write enable",
  RETURN: "read value",
  MASK: "visibility mask",
  ROW: "row",
  X: "column",
  RGB: "colour",
  x: "column",
  y: "row",
  c: "colour",
  we: "write enable",
  clk: "clock",
};
export function machinePin(part: string, pin: string) {
  if (part === "sram" && pin === "A") return "address";
  if (part === "gpu" && pin === "Y") return "row";
  if (part === "ram" && /[AB]$/.test(pin))
    return (pinLabels[pin.slice(0, -1)] ?? pin.slice(0, -1)) + " " + pin.slice(-1);
  return pinLabels[pin] ?? pin;
}

// Couple the count and the loop's end address without replacing custom programs.
export function prefixSize(p: Project) {
  const words = pipelineWords(p);
  const n = words[0]! & 65535;
  return n >= 1 &&
    n <= 12 &&
    words.length === prefixProgram.length &&
    words.every(
      (word, i) =>
        word === (i === 0 ? 0x24080000 + n : i === 7 ? 0x240c0000 + 4 * n : prefixProgram[i]),
    )
    ? n
    : null;
}
export function resizeSum(p: Project, n: number) {
  if (!prefixSize(p) || !Number.isInteger(n) || n < 1 || n > 12)
    throw Error("Choose a count between 1 and 12 in the prefix sums program.");
  const words = pipelineWords(p);
  words[0] = 0x24080000 + n;
  words[7] = 0x240c0000 + 4 * n;
  return writeRom(p, "ifetch", "program", words);
}

type Counter = { A: number; B: number; ordered: boolean };
export function counterSource({ A, B, ordered }: Counter) {
  const base = duoLessons[ordered ? 1 : 0]!;
  const change = (side: Side, n: number) =>
    base[side].replace("addi t0, t0, 1", "addi t0, t0, " + n);
  return { A: change("A", A), B: change("B", B) };
}
export function counterSettings(source: Record<Side, string>): Counter | undefined {
  const amount = (side: Side) => Number(source[side].match(/addi t0, t0, ([1-9])\b/)?.[1]);
  const A = amount("A"),
    B = amount("B");
  if (!A || !B) return;
  for (const ordered of [false, true]) {
    const pair = counterSource({ A, B, ordered });
    if (source.A === pair.A && source.B === pair.B) return { A, B, ordered };
  }
}
export function editCounter(p: Project, values: Counter) {
  if (![values.A, values.B].every((n) => Number.isInteger(n) && n >= 1 && n <= 9))
    throw Error("Choose 1 through 9 for each core.");
  return duoProgram(p, counterSource(values));
}

// Edit only a literal proven to be the producer of this row. A computed
// or custom mask still has its trace, but must be edited at its source.
export function maskEdit(p: Project, px: PixelTrace) {
  const reference = referenceMasks(p);
  const bit = 1 << px.x;
  const state = {
    visible: !!(px.row.mask & bit),
    wrong: !!((reference[px.y]! ^ px.row.mask) & bit),
  };
  if (isRV(p)) {
    // RISC-V may need several instructions for a single mask. Regenerate
    // only a recognized upload and never overwrite custom assembly.
    const frame = frames.get(p);
    if (!frame || frame.fault || frame.pixels[px.y * 16 + px.x] !== px) return;
    const rows = reference.map((_, y) => frame.pixels[y * 16]!.row.mask & 65535);
    const native = nativeRV(p);
    if (rvSource(p) !== rvUpload(rows, native)) return;
    return {
      ...state,
      toggle: () =>
        programRV(
          p,
          rvUpload(
            rows.map((v, y) => (y === px.y ? v ^ bit : v)),
            native,
          ),
        ),
    };
  }
  const src = px.row.store?.producer;
  if (!src || src.word >>> 21 !== 0x24000000 >>> 21 || (src.word & 65535) !== (px.row.mask & 65535))
    return;
  const words = readRom(p, "ifetch", "program");
  if (words[src.pc / 4] !== src.word) return;
  return {
    ...state,
    toggle() {
      return writeRom(
        p,
        "ifetch",
        "program",
        words.map((w, i) => (i === src.pc / 4 ? (w ^ bit) >>> 0 : w)),
      );
    },
  };
}
