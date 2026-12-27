import type { Project } from "../model/types";
import { readRom, writeRom } from "./pixelProgram";

// The PC is byte-addressed in source and word-addressed on this teaching board.
// halt is a self-branch. The board reserves it as a drain marker.
export const rvLessons = [
  {
    name: "Cache conflicts",
    source: `addi x1, x0, 7
sw x1, 0(x0)
addi x1, x0, 3
sw x1, 16(x0)
addi x2, x0, 4
loop:
lw x3, 0(x0)
lw x4, 16(x0)
add x5, x3, x4
add x6, x6, x5
addi x2, x2, -1
bne x2, x0, loop
sw x6, 32(x0)
halt`,
    goal: "Bytes 0 and 16 compete for the same line in a four-word cache. Can you keep both words resident?",
  },
  {
    name: "Forwarding",
    source: `addi x7, x0, 3
loop:
addi x1, x1, 14
addi x2, x1, 5
add x3, x2, x1
addi x7, x7, -1
bne x7, x0, loop
sw x3, 0(x0)
halt`,
    goal: "x2 needs the new x1 before it reaches the register file. Choose 16 lines, then turn off Forward from Memory.",
  },
  {
    name: "Running total",
    source: `addi x1, x0, 8
loop:
add x2, x2, x1
addi x1, x1, -1
bne x1, x0, loop
sw x2, 0(x0)
halt`,
    goal: "Predict the sum when the counter starts at 9. Follow each pass through the loop.",
  },
  {
    name: "Byte checksum",
    source: `# Pack four bytes into one word, then sum them
lui t0, 0x80ff0
addi t0, t0, 0x201
sw t0, 0(zero)
addi a0, zero, 0
addi a1, zero, 4
jal ra, checksum
sh a0, 18(zero)
fence rw, rw
lhu a2, 18(zero)
halt
checksum:
addi t1, zero, 0
loop:
lbu t2, 0(a0)
add t1, t1, t2
addi a0, a0, 1
bltu a0, a1, loop
addi a0, t1, 0
ret`,
    goal: "The four bytes sum to 386. Change lbu to lb and inspect the sign bit of the last two bytes. What does the halfword store keep?",
  },
  {
    name: "Packed pixels",
    source: `# Unpack red, green and blue from RGB565
lui t0, 0xf
addi t0, t0, 0x41f
sh t0, 2(zero)
lhu a0, 2(zero)
srli t1, a0, 11
srli t2, a0, 5
andi t2, t2, 63
andi t3, a0, 31
sb t1, 16(zero)
sb t2, 17(zero)
sb t3, 18(zero)
lw a1, 16(zero)
ebreak`,
    goal: "Inspect x11 at the breakpoint. The three low bytes hold red, green and blue. Can you turn off just the green channel?",
  },
  {
    name: "Recursive sum",
    source: `# Four signed bytes, split into two halves recursively
addi sp, zero, 1024
lui t0, 0x7fc0
addi t0, t0, 0x305
sw t0, 0(zero)
addi a0, zero, 0
addi a1, zero, 4
jal ra, sum
sw a0, 32(zero)
halt
sum:
slti t0, a1, 2
beq t0, zero, split
lb a0, 0(a0)
ret
split:
addi sp, sp, -16
sw ra, 12(sp)
srli a1, a1, 1
sw a1, 8(sp)
add t0, a0, a1
sw t0, 4(sp)
jal ra, sum
sw a0, 0(sp)
lw a0, 4(sp)
lw a1, 8(sp)
jal ra, sum
lw t0, 0(sp)
add a0, a0, t0
lw ra, 12(sp)
addi sp, sp, 16
ret`,
    goal: "Seven calls share one function. Follow a return and check that the stack pointer recovers. What happens if you remove the save of ra?",
  },
];
export const isRV = (p: Project) =>
  p.circuits.ifetch?.parts.some((q) => q.id === "rv" && q.props.circuit === "rvDecode") ?? false;
export const nativeRV = (p: Project) => !!p.circuits.rvInteger;
const registers = "add sll slt sltu xor srl or and".split(" ");
const immediates = "addi slli slti sltiu xori srli ori andi".split(" ");
const loads = ["lb", "lh", "lw", "", "lbu", "lhu"];
const stores = ["sb", "sh", "sw"];
const branches = ["beq", "bne", "", "", "blt", "bge", "bltu", "bgeu"];
const aliases =
  "zero ra sp gp tp t0 t1 t2 s0 s1 a0 a1 a2 a3 a4 a5 a6 a7 s2 s3 s4 s5 s6 s7 s8 s9 s10 s11 t3 t4 t5 t6".split(
    " ",
  );
const fenceSet = (n: number) => [..."iorw"].filter((_, i) => n & (8 >> i)).join("") || "0";
export function rvDecode(raw: number) {
  const w = raw >>> 0,
    op = w & 127,
    f = (w >>> 12) & 7,
    top = w >>> 25;
  const d = (w >>> 7) & 31,
    a = (w >>> 15) & 31,
    b = (w >>> 20) & 31;
  const x = (r: number) => "x" + r;
  const rd = [3, 19, 23, 51, 55, 103, 111].includes(op) ? d : 0;
  const rs = [3, 19, 35, 51, 99, 103].includes(op) ? a : 0;
  const rt = [35, 51, 99].includes(op) ? b : 0;
  let imm = w >> 20,
    mnemonic: string | undefined,
    args = "";
  switch (op) {
    case 51:
      mnemonic =
        top === 0
          ? registers[f]
          : top === 32
            ? f === 0
              ? "sub"
              : f === 5
                ? "sra"
                : undefined
            : undefined;
      args = [x(d), x(a), x(b)].join(", ");
      break;
    case 19:
      mnemonic = immediates[f];
      if (f === 1 || f === 5) {
        if (top === 32 && f === 5) mnemonic = "srai";
        else if (top !== 0) return;
        imm = b;
      }
      args = [x(d), x(a), imm].join(", ");
      break;
    case 3:
    case 35:
    case 103:
      if (op === 35) imm = ((w >> 25) << 5) | d;
      mnemonic = op === 35 ? stores[f] : op === 3 ? loads[f] : f === 0 ? "jalr" : undefined;
      args = x(op === 35 ? b : d) + ", " + imm + "(" + x(a) + ")";
      break;
    case 99:
      imm = ((w >> 31) << 12) | (((w >> 7) & 1) << 11) | (((w >> 25) & 63) << 5) | (d & 30);
      mnemonic = w === 99 ? "halt" : branches[f];
      if (w !== 99) args = [x(a), x(b), imm].join(", ");
      break;
    case 111:
      imm = ((w >> 31) << 20) | (w & 0xff000) | ((w >> 9) & 2048) | ((w >> 20) & 2046);
      mnemonic = "jal";
      args = x(d) + ", " + imm;
      break;
    case 23:
    case 55:
      imm = w & -4096;
      mnemonic = op === 55 ? "lui" : "auipc";
      args = x(d) + ", " + (w >>> 12);
      break;
    case 15:
      if (f !== 0) return;
      if (w === 0x8330000f) {
        mnemonic = "fence.tso";
        break;
      }
      mnemonic = "fence";
      args = fenceSet(w >>> 24) + ", " + fenceSet(w >>> 20);
      break;
    case 115:
      mnemonic = w === 115 ? "ecall" : w === 0x100073 ? "ebreak" : undefined;
      break;
  }
  if (!mnemonic) return;
  const width = op === 3 || op === 35 ? 1 << (f & 3) : 0;
  return {
    word: w,
    op,
    rs,
    rt,
    rd,
    imm,
    mnemonic,
    args,
    fn: f,
    width,
    text: mnemonic + (args ? " " + args : ""),
  };
}
export function rvLine(w: number) {
  return rvDecode(w)?.text ?? ".word 0x" + (w >>> 0).toString(16);
}

function assemblyRows(src: string) {
  if (src.length > 65536) throw Error("Keep source under 65,536 characters.");
  const labels = new Map<string, number>(),
    rows: { line: number; code: string }[] = [];
  for (const [i, row] of src.split("\n").entries()) {
    let code = row.split(/[;#]/)[0]!.trim().toLowerCase();
    const label = code.match(/^([a-z_]\w*):/);
    if (label) {
      if (labels.has(label[1]!))
        throw Error("Line " + (i + 1) + ". Duplicate label " + label[1] + ".");
      labels.set(label[1]!, rows.length);
      code = code.slice(label[0].length).trim();
    }
    if (code) rows.push({ line: i + 1, code });
  }
  if (!rows.length || rows.length > 256) throw new RangeError("Enter 1 to 256 instructions.");
  return { labels, rows };
}

// Use the assembler's instruction boundaries so labels, comments and
// blank lines never shift the debugger's source selection.
export function rvSourceLine(source: string, pc: number) {
  return assemblyRows(source).rows[pc / 4]?.line;
}

export function assembleRV(src: string) {
  const { labels, rows } = assemblyRows(src);
  return rows.map(({ line, code }, i) => {
    function fail(message: string): never {
      throw Error("Line " + line + ". " + message);
    }
    const reg = (s: string) => {
      if (s === "fp") return 8;
      if (aliases.includes(s)) return aliases.indexOf(s);
      if (/^x(?:[0-9]|[12][0-9]|3[01])$/.test(s)) return Number(s.slice(1));
      return fail("Use x0–x31 or a register name such as ra.");
    };
    const num = (s: string) => {
      if (!/^-?(?:\d+|0x[\da-f]+|0b[01]+)$/.test(s))
        return fail("Expected an integer or branch label.");
      return s.startsWith("-") ? -Number(s.slice(1)) : Number(s);
    };
    const range = (n: number, lo: number, hi: number) => {
      if (!Number.isInteger(n) || n < lo || n > hi)
        fail("Value must be between " + lo + " and " + hi + ".");
      return n;
    };
    const signed = (s: string) => range(num(s), -2048, 2047) & 4095;
    const offset = (s: string, bits: number) => {
      const v = labels.has(s) ? (labels.get(s)! - i) * 4 : num(s);
      if (v % 2) fail("Use an even byte offset.");
      return range(v, -(1 << bits), (1 << bits) - 2);
    };
    const [mn = "", args = ""] = code.split(/\s+(.+)/);
    const parts = args ? args.split(",").map((s) => s.trim()) : [];
    const [x = "", y = "", z = ""] = parts;
    const count = (n: number) => {
      if (parts.length !== n || parts.includes("")) fail(mn + " expects " + n + " operands.");
    };
    if (["halt", "ecall", "ebreak", "ret", "nop"].includes(mn)) {
      count(0);
      return (
        { halt: 99, ecall: 115, ebreak: 0x100073, ret: 0x8067, nop: 19 } as Record<string, number>
      )[mn]!;
    }
    if (mn === "fence.tso") {
      count(0);
      return 0x8330000f;
    }
    if (mn === "fence") {
      if (!parts.length) return 0xff0000f;
      count(2);
      const mask = (s: string) => {
        if (s === "0") return 0;
        if (!/^[iorw]+$/.test(s)) return fail("Use i, o, r, w or 0 for fence sets.");
        return [...s].reduce((v, c) => v | (8 >> "iorw".indexOf(c)), 0);
      };
      return (mask(x) << 24) | (mask(y) << 20) | 15;
    }
    if (mn === "lui" || mn === "auipc") {
      count(2);
      return (
        ((range(num(y), -524288, 1048575) << 12) | (reg(x) << 7) | (mn === "lui" ? 55 : 23)) >>> 0
      );
    }
    if (mn === "jal" || mn === "j") {
      const short = mn === "j" || parts.length === 1;
      count(short ? 1 : 2);
      const v = offset(short ? x : y, 20);
      return (
        (((v & 0x100000) << 11) |
          ((v & 2046) << 20) |
          ((v & 2048) << 9) |
          (v & 0xff000) |
          ((mn === "j" ? 0 : short ? 1 : reg(x)) << 7) |
          111) >>>
        0
      );
    }
    if (mn === "jalr" && parts.length === 3)
      return ((signed(z) << 20) | (reg(y) << 15) | (reg(x) << 7) | 103) >>> 0;
    if (loads.includes(mn) || stores.includes(mn) || mn === "jalr") {
      count(2);
      const m = y.match(/^([^()]*)\(\s*(\w+)\s*\)$/);
      if (!m) return fail("Try " + mn + " x3, 4(x1).");
      const v = signed(m[1]!.trim() || "0"),
        base = reg(m[2]!) << 15;
      if (stores.includes(mn))
        return (
          (((v >>> 5) << 25) |
            (reg(x) << 20) |
            base |
            (stores.indexOf(mn) << 12) |
            ((v & 31) << 7) |
            35) >>>
          0
        );
      return (
        ((v << 20) |
          base |
          (reg(x) << 7) |
          (mn === "jalr" ? 103 : (loads.indexOf(mn) << 12) | 3)) >>>
        0
      );
    }
    count(3);
    if (branches.includes(mn)) {
      const v = offset(z, 12);
      return (
        (((v & 4096) << 19) |
          ((v & 2016) << 20) |
          (reg(y) << 20) |
          (reg(x) << 15) |
          (branches.indexOf(mn) << 12) |
          ((v & 30) << 7) |
          ((v & 2048) >>> 4) |
          99) >>>
        0
      );
    }
    const base = (reg(y) << 15) | (reg(x) << 7);
    if (immediates.includes(mn) || mn === "srai") {
      const fn = mn === "srai" ? 5 : immediates.indexOf(mn);
      const v =
        fn === 1 || fn === 5 ? range(num(z), 0, 31) | (mn === "srai" ? 1024 : 0) : signed(z);
      return ((v << 20) | base | (fn << 12) | 19) >>> 0;
    }
    const fn = mn === "sra" ? 5 : mn === "sub" ? 0 : registers.indexOf(mn);
    if (fn < 0) return fail("Unknown RV32I instruction " + mn + ".");
    return (mn === "sra" || mn === "sub" ? 1 << 30 : 0) | (reg(z) << 20) | base | (fn << 12) | 51;
  });
}
export function rvSource(p: Project) {
  const words = readRom(p, "ifetch", "program");
  const source = p.circuits.ifetch!.parts.find((q) => q.id === "program")?.props.assembly;
  if (typeof source === "string") {
    try {
      const compiled = assembleRV(source);
      if (compiled.length === words.length && compiled.every((w, i) => w === words[i]))
        return source;
    } catch {
      /* A manually edited ROM wins. */
    }
  }
  return words.map(rvLine).join("\n");
}
export function programRV(p: Project, source: string) {
  const words = assembleRV(source);
  if (
    !nativeRV(p) &&
    words.some(
      (word) =>
        !["addi", "add", "sub", "xor", "or", "and", "lw", "sw", "beq", "bne", "halt"].includes(
          rvDecode(word)!.mnemonic,
        ),
    )
  )
    throw Error(
      "This saved CPU uses the original decoder. Open a new RV32I cache lab for this instruction.",
    );
  const next = writeRom(p, "ifetch", "program", words);
  const rom = next.circuits.ifetch!.parts.find((q) => q.id === "program" && q.kind === "rom");
  if (!rom) throw Error("Restore the Fetch ROM first.");
  rom.props.assembly = source;
  return next;
}
