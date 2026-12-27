import type { Project } from "../model/types";
import { partGeom } from "../model/library";
import type { Words } from "./cpuSolutions";
import { buildUnit } from "./processor";
import { hexWords } from "./pixelProgram";

export function chip(n: Words, id: string, circuit: string, inputs: Record<string, string>) {
  n.add("chip", { circuit }, id);
  for (const [pin, src] of Object.entries(inputs)) n.wire(src, id + "." + pin);
}
export function unit(
  p: Project,
  id: string,
  name: string,
  inputs: Record<string, number>,
  outputs: Record<string, number>,
  build: (n: Words) => Record<string, string>,
) {
  const old = p.circuits[id];
  buildUnit(p, id, name, id.startsWith("rv") ? "#7550a3" : "#365dd6", inputs, outputs, build);
  const c = p.circuits[id]!;
  c.face = old?.face;
  // Make room for the actual widths of child packages and their labels.
  let x = 0;
  for (const parts of [...new Set(c.parts.map((q) => q.x))]
    .sort((a, b) => a - b)
    .map((col) => c.parts.filter((q) => q.x === col))) {
    let width = 0,
      y = 0;
    for (const q of parts) {
      if (q.kind === "reg") q.label = q.id;
      if (q.kind === "probe" && q.props.bits === 32) q.props.format = "hex";
      const geom = partGeom(q, p);
      width = Math.max(width, geom.w);
      // Classic Logisim places splitter taps above the anchor. Reserve that
      // clearance too when a wide splitter follows a narrower one.
      if (y && (q.kind === "split" || q.kind === "merge")) y += Math.ceil(Number(q.props.bits) / 2);
      q.x = x;
      q.y = y;
      y += geom.h + 5;
    }
    x += width + 9;
  }
}
export const eq = (n: Words, s: string, v: number, w: number) => n.cmp(s, n.k(v, w), w).eq;
const pad = (s: string, count: number) => Array<string>(count).fill(s);
const control = {
  RS: [3, 19, 35, 51, 99, 103],
  RT: [35, 51, 99],
  RD: [3, 19, 23, 51, 55, 103, 111],
  LOAD: [3],
  STORE: [35],
  BRANCH: [99],
  JUMP: [103, 111],
  INDIRECT: [103],
  UPPER: [23, 55],
  RELATIVE: [23],
  INTEGER: [19, 51],
  REG: [51],
};
export function executionUnits(p: Project, integerAdder?: string) {
  // Index the legality table by opcode and funct3. A row selects the
  // remaining check on funct7, or the exact SYSTEM word.
  unit(p, "rvCheck", "Encoding rules", { WORD: 32 }, { RULE: 3, TOP: 7 }, (n) => {
    const w = n.split("WORD.o", 32);
    const rows = Array.from({ length: 1024 }, (_, i) => {
      const op = i & 127,
        fn = i >>> 7;
      if (op === 51) return fn === 0 || fn === 5 ? 3 : 2;
      if (op === 19) return fn === 1 ? 2 : fn === 5 ? 3 : 1;
      if (op === 115) return 4;
      if (op === 3) return Number([0, 1, 2, 4, 5].includes(fn));
      if (op === 35) return Number(fn < 3);
      if (op === 99) return Number(fn !== 2 && fn !== 3);
      if (op === 103 || op === 15) return Number(fn === 0);
      return Number([23, 55, 111].includes(op));
    });
    n.add("rom", { bits: 3, addr: 10, data: hexWords(rows) }, "rules");
    n.wire(n.merge([...w.slice(0, 7), ...w.slice(12, 15)]), "rules.a");
    return { RULE: "rules.q", TOP: n.merge(w.slice(25)) };
  });
  unit(p, "rvDecode", "Instruction check", { WORD: 32 }, { OUT: 32, VALID: 1 }, (n) => {
    chip(n, "check", "rvCheck", { WORD: "WORD.o" });
    const ordinary = eq(n, "check.TOP", 0, 7),
      alt = eq(n, "check.TOP", 32, 7);
    const system = n.any([eq(n, "WORD.o", 115, 32), eq(n, "WORD.o", 0x100073, 32)]);
    const zero = n.k(0, 1);
    const valid = n.mux(
      [zero, n.k(1, 1), ordinary, n.any([ordinary, alt]), system, zero, zero, zero],
      "check.RULE",
      1,
    );
    // Zero is a pipeline bubble. Keep an illegal instruction distinct from a bubble.
    return { OUT: n.mux([n.k(0xffffffff, 32), "WORD.o"], valid, 32), VALID: valid };
  });
  unit(
    p,
    "rvControl",
    "Opcode table",
    { WORD: 32 },
    Object.fromEntries(Object.keys(control).map((key) => [key, 1])),
    (n) => {
      const table = Array.from({ length: 128 }, (_, op) =>
        Object.values(control).reduce(
          (mask, set, i) => (set.includes(op) ? mask | (1 << i) : mask),
          0,
        ),
      );
      const bits = Object.keys(control).length;
      n.add("rom", { addr: 7, bits, data: hexWords(table) }, "table");
      n.wire(n.merge(n.split("WORD.o", 32).slice(0, 7)), "table.a");
      const flags = n.split("table.q", bits);
      return Object.fromEntries(Object.keys(control).map((k, i) => [k, flags[i]!]));
    },
  );
  unit(p, "dependencies", "Register use", { IR: 32 }, { RS: 5, RT: 5, DST: 5, LOAD: 1 }, (n) => {
    chip(n, "op", "rvControl", { WORD: "IR.o" });
    const w = n.split("IR.o", 32),
      zero = n.k(0, 5);
    const field = (i: number, key: string) =>
      n.mux([zero, n.merge(w.slice(i, i + 5))], "op." + key, 5);
    return { RS: field(15, "RS"), RT: field(20, "RT"), DST: field(7, "RD"), LOAD: "op.LOAD" };
  });
  for (const fmt of ["I", "S", "B", "U", "J"]) {
    unit(p, "rv" + fmt, fmt + " immediate", { WORD: 32 }, { VALUE: 32 }, (n) => {
      const w = n.split("WORD.o", 32);
      const zero = fmt === "S" || fmt === "I" ? "" : n.k(0, 1);
      const low =
        fmt === "I"
          ? w.slice(20)
          : fmt === "S"
            ? [...w.slice(7, 12), ...w.slice(25)]
            : fmt === "U"
              ? [...pad(zero, 12), ...w.slice(12)]
              : fmt === "J"
                ? [zero, ...w.slice(21, 31), w[20]!, ...w.slice(12, 20)]
                : [zero, ...w.slice(8, 12), ...w.slice(25, 31), w[7]!];
      return { VALUE: n.merge([...low, ...pad(w[31]!, 32 - low.length)]) };
    });
  }
  unit(p, "rvImmediate", "Immediate", { WORD: 32 }, { VALUE: 32 }, (n) => {
    chip(n, "op", "rvControl", { WORD: "WORD.o" });
    for (const fmt of ["I", "S", "B", "U", "J"]) chip(n, fmt, "rv" + fmt, { WORD: "WORD.o" });
    const jal = n.gate("and", ["op.JUMP", n.inv("op.INDIRECT")]);
    const sel = n.merge([n.any(["op.STORE", "op.UPPER"]), n.any(["op.BRANCH", "op.UPPER"])]);
    return {
      VALUE: n.mux(
        [n.mux(["I.VALUE", "S.VALUE", "B.VALUE", "U.VALUE"], sel, 32), "J.VALUE"],
        jal,
        32,
      ),
    };
  });
  unit(p, "rvCompare", "Signed and unsigned", { A: 32, B: 32 }, { EQ: 1, LT: 1, LTU: 1 }, (n) => {
    const cmp = n.cmp("A.o", "B.o", 32);
    const bias = n.k(0x80000000, 32);
    const ordered = (v: string) => n.gate("xor", [v, bias], 32);
    return { EQ: cmp.eq, LT: n.cmp(ordered("A.o"), ordered("B.o"), 32).lt, LTU: cmp.lt };
  });
  // Five stages of a barrel shifter. Reverse before and after for left shifts.
  for (let i = 0; i < 5; i++) {
    unit(p, "rvShift" + i, "Shift by " + (1 << i), { A: 32, EN: 1, SIGN: 1 }, { Y: 32 }, (n) => {
      const bits = n.split("A.o", 32);
      const shifted = n.merge([...bits.slice(1 << i), ...pad("SIGN.o", 1 << i)]);
      return { Y: n.mux(["A.o", shifted], "EN.o", 32) };
    });
  }
  unit(p, "rvReverse", "Reverse bits", { A: 32 }, { Y: 32 }, (n) => ({
    Y: n.merge(n.split("A.o", 32).reverse()),
  }));
  unit(p, "rvShift", "Barrel shifter", { A: 32, B: 32, RIGHT: 1, ARITH: 1 }, { Y: 32 }, (n) => {
    chip(n, "before", "rvReverse", { A: "A.o" });
    const sign = n.gate("and", ["RIGHT.o", "ARITH.o", n.split("A.o", 32)[31]!]);
    const count = n.split("B.o", 32);
    let value = n.mux(["before.Y", "A.o"], "RIGHT.o", 32);
    for (let i = 0; i < 5; i++) {
      chip(n, "by" + (1 << i), "rvShift" + i, { A: value, EN: count[i]!, SIGN: sign });
      value = "by" + (1 << i) + ".Y";
    }
    chip(n, "after", "rvReverse", { A: value });
    return { Y: n.mux(["after.Y", value], "RIGHT.o", 32) };
  });
  unit(p, "rvFunction", "ALU function", { WORD: 32 }, { FN: 3, RIGHT: 1, ALT: 1 }, (n) => {
    const w = n.split("WORD.o", 32);
    return { FN: n.merge(w.slice(12, 15)), RIGHT: w[14]!, ALT: w[30]! };
  });
  unit(p, "rvInteger", "Integer ALU", { A: 32, B: 32, WORD: 32, REG: 1 }, { Y: 32 }, (n) => {
    chip(n, "function", "rvFunction", { WORD: "WORD.o" });
    const sub = n.gate("and", ["REG.o", "function.ALT"]);
    const right = n.mux(["B.o", n.inv("B.o", 32)], sub, 32);
    // ADD, ADDI and SUB share the same physical carry chain. SUB selects ~B and Cin=1.
    let sum: string;
    if (integerAdder) {
      const adder = n.add("chip", { circuit: integerAdder });
      n.wire("A.o", adder + ".a");
      n.wire(right, adder + ".b");
      n.wire(sub, adder + ".cin");
      sum = adder + ".sum";
    } else {
      sum = n.adder("A.o", right, 32, sub);
    }
    chip(n, "shift", "rvShift", {
      A: "A.o",
      B: "B.o",
      RIGHT: "function.RIGHT",
      ARITH: "function.ALT",
    });
    chip(n, "compare", "rvCompare", { A: "A.o", B: "B.o" });
    const off = n.k(0, 32),
      on = n.k(1, 32);
    const flag = (s: string) => n.mux([off, on], s, 32);
    const bitwise = (kind: string) => n.gate(kind, ["A.o", "B.o"], 32);
    return {
      Y: n.mux(
        [
          sum,
          "shift.Y",
          flag("compare.LT"),
          flag("compare.LTU"),
          bitwise("xor"),
          "shift.Y",
          bitwise("or"),
          bitwise("and"),
        ],
        "function.FN",
        32,
      ),
    };
  });
  unit(
    p,
    "rvFlow",
    "Branch and link",
    { A: 32, B: 32, WORD: 32, PC: 32, IMM: 32 },
    { TAKE: 1, TARGET: 32, LINK: 32 },
    (n) => {
      chip(n, "op", "rvControl", { WORD: "WORD.o" });
      chip(n, "cmp", "rvCompare", { A: "A.o", B: "B.o" });
      const w = n.split("WORD.o", 32);
      const condition = n.mux(
        ["cmp.EQ", "cmp.EQ", "cmp.LT", "cmp.LTU"],
        n.merge(w.slice(13, 15)),
        1,
      );
      const jump = n.gate("and", ["op.BRANCH", n.gate("xor", [condition, w[12]!])]);
      const target = n.adder(n.mux(["PC.o", "A.o"], "op.INDIRECT", 32), "IMM.o", 32);
      return {
        TAKE: n.any(["op.JUMP", jump]),
        TARGET: n.gate("and", [target, n.k(0xfffffffe, 32)], 32),
        LINK: n.adder("PC.o", n.k(4, 32), 32),
      };
    },
  );
  unit(
    p,
    "rvGuard",
    "Alignment and traps",
    { WORD: 32, Y: 32, TAKE: 1, TARGET: 32 },
    { TRAP: 1 },
    (n) => {
      chip(n, "op", "rvControl", { WORD: "WORD.o" });
      const w = n.split("WORD.o", 32),
        a = n.split("Y.o", 32);
      const invalid = (key: string, mask: number) =>
        n.inv(eq(n, n.gate("and", [key, n.k(mask, 32)], 32), 0, 32));
      const badData = n.gate("and", [
        n.any(["op.LOAD", "op.STORE"]),
        n.any([
          invalid("Y.o", 0xfffffc00),
          n.gate("and", [w[12]!, a[0]!]),
          n.gate("and", [w[13]!, n.any(a.slice(0, 2))]),
        ]),
      ]);
      return {
        TRAP: n.any([
          badData,
          n.gate("and", ["TAKE.o", invalid("TARGET.o", 0xfffffc03)]),
          eq(n, "WORD.o", 0xffffffff, 32),
          eq(n, "WORD.o", 0xfffffffe, 32),
          eq(n, n.merge(w.slice(0, 7)), 115, 7),
        ]),
      };
    },
  );
  unit(
    p,
    "execute",
    "Execute RV32I",
    { A: 32, B: 32, WORD: 32, PC: 8 },
    { Y: 32, DATA: 32, TAKE: 1, TARGET: 8, TRAP: 1 },
    (n) => {
      const pc = n.merge([...pad(n.k(0, 1), 2), ...n.split("PC.o", 8), ...pad(n.k(0, 1), 22)]);
      chip(n, "op", "rvControl", { WORD: "WORD.o" });
      chip(n, "offset", "rvImmediate", { WORD: "WORD.o" });
      chip(n, "branch", "rvFlow", {
        A: "A.o",
        B: "B.o",
        WORD: "WORD.o",
        PC: pc,
        IMM: "offset.VALUE",
      });
      chip(n, "integer", "rvInteger", {
        A: "A.o",
        B: n.mux(["offset.VALUE", "B.o"], "op.REG", 32),
        WORD: "WORD.o",
        REG: "op.REG",
      });
      const addr = n.adder(n.mux(["A.o", pc], "op.RELATIVE", 32), "offset.VALUE", 32);
      const y = n.mux([n.mux([addr, "integer.Y"], "op.INTEGER", 32), "branch.LINK"], "op.JUMP", 32);
      chip(n, "guard", "rvGuard", {
        WORD: "WORD.o",
        Y: y,
        TAKE: "branch.TAKE",
        TARGET: "branch.TARGET",
      });
      const dest = n.merge(n.split("branch.TARGET", 32).slice(2, 10));
      return {
        Y: y,
        DATA: "B.o",
        TAKE: n.any(["guard.TRAP", "branch.TAKE"]),
        TARGET: n.mux([dest, "PC.o"], "guard.TRAP", 8),
        TRAP: "guard.TRAP",
      };
    },
  );
}
