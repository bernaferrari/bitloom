import { layoutPipeline } from "./pipelineLayout";
import type { Project } from "../model/types";
import type { Words } from "./cpuSolutions";
import { buildMips, mipsExamples } from "./mips";
import { buildUnit } from "./processor";

// Fill RAM with 8..1, then replace each element with its inclusive prefix sum.
// Each load feeds the next add. Each add immediately feeds a store.
export const prefixProgram = [
  0x24080008, // addiu $t0, $0, 8
  0x24090000, // addiu $t1, $0, 0
  0xad280000, // sw    $t0, 0($t1)
  0x25290004, // addiu $t1, $t1, 4
  0x2508ffff, // addiu $t0, $t0, -1
  0x1500fffc, // bne   $t0, $0, -4
  0x24090000, // addiu $t1, $0, 0
  0x240c0020, // addiu $t4, $0, 32
  0x8d2a0000, // lw    $t2, 0($t1)
  0x016a5821, // addu  $t3, $t3, $t2
  0xad2b0000, // sw    $t3, 0($t1)
  0x25290004, // addiu $t1, $t1, 4
  0x152cfffb, // bne   $t1, $t4, -5
  0x1000ffff, // beq   $0, $0, -1
];
export const pipelineExamples = new WeakSet<Project>();
export const stageIds = ["ifetch", "decode", "alu", "memory", "commit"] as const;
export const isPipelineCpu = (p: Project) =>
  stageIds.every(
    (id) =>
      p.circuits[id] &&
      p.circuits[p.main]?.parts.some(
        (part) => part.kind === "chip" && part.id === id && part.props.circuit === id,
      ),
  );

const labels: Record<string, string> = {
  forwardA: "Forward A",
  forwardB: "Forward B",
  core: "ALU & branch",
  writeA: "Bypass A",
  writeB: "Bypass B",
  recent: "Memory match",
  older: "Write-back match",
  RSHit: "Match RS",
  RTHit: "Match RT",
};

function chip(n: Words, circuit: string, key: string, inputs: Record<string, string>) {
  n.add("chip", { circuit }, key);
  for (const [pin, src] of Object.entries(inputs)) n.wire(src, key + "." + pin);
}
function latch(n: Words, key: string, src: string, bits: number, clear?: string, enable?: string) {
  const id = n.add("reg", { bits }, key);
  n.wire(clear ? n.mux([src, n.k(0, bits)], clear, bits) : src, id + ".d");
  n.wire("CLK.o", id + ".clk");
  if (enable) n.wire(enable, id + ".en");
  return id + ".q";
}
function opcodeEquals(n: Words, value: number) {
  const code = n.add("const", { value, bits: 6, display: "bank", mipsField: "opcode" });
  return n.cmp("fields.OP", code + ".o", 6).eq;
}

export function buildPipelineCpu(program = prefixProgram) {
  const p = buildMips();
  mipsExamples.delete(p);
  pipelineExamples.add(p);
  p.name = "Pipelined MIPS · 32-bit";
  const main = p.circuits[p.main]!;
  main.name = "Pipelined MIPS";
  main.parts = [];
  main.wires = [];
  delete p.circuits.fetch;
  function unit(
    id: string,
    name: string,
    inputs: Record<string, number>,
    outputs: Record<string, number>,
    build: (n: Words) => Record<string, string>,
  ) {
    buildUnit(p, id, name, "#5267ea", inputs, outputs, build);
    const c = p.circuits[id]!;
    for (const part of c.parts) {
      if (part.kind === "chip" && labels[part.id]) part.label = labels[part.id];
      if (part.kind === "reg") part.label = part.id;
      if (part.kind === "probe" && part.props.bits === 32) part.props.format = "hex";
    }
  }
  // Zero is the no-write marker. Mask RT for instructions where it is
  // a destination, so a pair of loads to the same register never stalls.
  unit("dependencies", "Operands", { IR: 32 }, { RS: 5, RT: 5, DST: 5, LOAD: 1 }, (n) => {
    chip(n, "indices", "fields", { IR: "IR.o" });
    chip(n, "permission", "rule", { OP: "fields.OP", FN: "fields.FN" });
    const load = opcodeEquals(n, 35);
    const zero = n.k(0, 5);
    const dest = n.mux(["fields.RT", "fields.RD"], "rule.USE_RD", 5);
    return {
      RS: "fields.RS",
      RT: n.mux(["fields.RT", zero], n.any([load, opcodeEquals(n, 9)]), 5),
      DST: n.mux([zero, dest], "rule.ENABLE", 5),
      LOAD: load,
    };
  });
  unit("match", "Match register", { SRC: 5, DST: 5 }, { HIT: 1 }, (n) => ({
    HIT: n.gate("and", [n.cmp("SRC.o", "DST.o", 5).eq, n.inv(n.cmp("DST.o", n.k(0, 5), 5).eq)]),
  }));
  unit(
    "bypass",
    "Forward",
    { SRC: 5, RAW: 32, MD: 5, MV: 32, WD: 5, WV: 32 },
    { VALUE: 32 },
    (n) => {
      chip(n, "match", "recent", { SRC: "SRC.o", DST: "MD.o" });
      chip(n, "match", "older", { SRC: "SRC.o", DST: "WD.o" });
      const old = n.mux(["RAW.o", "WV.o"], "older.HIT", 32);
      return { VALUE: n.mux([old, "MV.o"], "recent.HIT", 32) };
    },
  );
  // The existing register file takes an R-format command. Build it from
  // ID's two source indices and WB's independent destination index.
  unit("bankCmd", "Bank command", { RS: 5, RT: 5, WD: 5 }, { CMD: 32 }, (n) => {
    const z = n.k(0, 1),
      one = n.k(1, 1);
    return {
      CMD: n.merge([
        one,
        z,
        z,
        z,
        z,
        one,
        z,
        z,
        z,
        z,
        z,
        ...n.split("WD.o", 5),
        ...n.split("RT.o", 5),
        ...n.split("RS.o", 5),
        ...Array<string>(6).fill(n.k(0, 1)),
      ]),
    };
  });
  unit("interlock", "Load interlock", { RS: 5, RT: 5, LD: 5 }, { HOLD: 1 }, (n) => {
    for (const pin of ["RS", "RT"]) chip(n, "match", pin + "Hit", { SRC: pin + ".o", DST: "LD.o" });
    return { HOLD: n.any(["RSHit.HIT", "RTHit.HIT"]) };
  });
  unit("ifetch", "Fetch", { TAKE: 1, TARGET: 8, STALL: 1 }, { PC: 8, IR: 32, TICK: 1 }, (n) => {
    const clk = n.add("clock", {}, "clock") + ".o";
    const pc = n.add("reg", { bits: 8 }, "PCreg") + ".q";
    const rom = n.add(
      "rom",
      {
        bits: 32,
        addr: 8,
        data: program.map((w) => (w >>> 0).toString(16).padStart(8, "0")).join(" "),
      },
      "program",
    );
    n.wire(pc, rom + ".a");
    n.wire(n.mux([n.adder(pc, n.k(1, 8)), "TARGET.o"], "TAKE.o", 8), "PCreg.d");
    n.wire(clk, "PCreg.clk");
    n.wire(n.inv("STALL.o"), "PCreg.en");
    return { PC: pc, IR: rom + ".q", TICK: clk };
  });
  unit(
    "decode",
    "Decode",
    { CLEAR: 1, LD: 5, PC: 8, INST: 32, CLK: 1, WD: 5, WV: 32 },
    { A: 32, B: 32, PCout: 8, IR: 32, TICK: 1, STALL: 1 },
    (n) => {
      const en = n.inv("lock.HOLD");
      const word = latch(n, "IFID", "INST.o", 32, "CLEAR.o", en);
      const pc = latch(n, "Address", "PC.o", 8, "CLEAR.o", en);
      chip(n, "dependencies", "src", { IR: word });
      chip(n, "interlock", "lock", { RS: "src.RS", RT: "src.RT", LD: "LD.o" });
      chip(n, "bankCmd", "command", { RS: "src.RS", RT: "src.RT", WD: "WD.o" });
      chip(n, "bank", "regs", { IR: "command.CMD", WD: "WV.o", TICK: "CLK.o" });
      const read = (pin: string, src: string) => {
        chip(n, "match", "write" + pin, { SRC: src, DST: "WD.o" });
        return n.mux(["regs." + pin, "WV.o"], "write" + pin + ".HIT", 32);
      };
      return {
        A: read("A", "src.RS"),
        B: read("B", "src.RT"),
        PCout: pc,
        IR: word,
        TICK: "CLK.o",
        STALL: "lock.HOLD",
      };
    },
  );
  unit(
    "alu",
    "Execute",
    { MD: 5, MV: 32, A: 32, B: 32, PC: 8, INST: 32, CLK: 1, HOLD: 1, WD: 5, WV: 32 },
    { TAKE: 1, TARGET: 8, LD: 5, Y: 32, IR: 32, TICK: 1, DATA: 32 },
    (n) => {
      // Clear only the instruction on a bubble. Its zero control word
      // disables the write, store, redirect and hazard outputs.
      const word = latch(n, "IDEX", "INST.o", 32, n.any(["HOLD.o", "core.TAKE"]));
      const pc = latch(n, "Address", "PC.o", 8);
      chip(n, "dependencies", "src", { IR: word });
      chip(n, "offset", "offset", { WORD: word });
      const forward = (pin: string, src: string) => {
        const raw = latch(n, "Read" + pin, pin + ".o", 32);
        chip(n, "bypass", "forward" + pin, {
          SRC: src,
          RAW: raw,
          MD: "MD.o",
          MV: "MV.o",
          WD: "WD.o",
          WV: "WV.o",
        });
        return "forward" + pin + ".VALUE";
      };
      chip(n, "execute", "core", {
        A: forward("A", "src.RS"),
        B: forward("B", "src.RT"),
        WORD: word,
        CLK: "CLK.o",
      });
      return {
        TAKE: "core.TAKE",
        TARGET: n.adder(n.adder(pc, n.k(1, 8)), "offset.INDEX"),
        LD: n.mux([n.k(0, 5), "src.DST"], "src.LOAD", 5),
        Y: "core.Y",
        IR: word,
        TICK: "CLK.o",
        DATA: "core.DATA",
      };
    },
  );
  unit(
    "memory",
    "Memory",
    { Y: 32, INST: 32, CLK: 1, DATA: 32 },
    { DST: 5, IR: 32, TICK: 1, VALUE: 32, ADDR: 32, STORE: 1 },
    (n) => {
      const word = latch(n, "EXMEM", "INST.o", 32);
      const y = latch(n, "Result", "Y.o", 32);
      const data = latch(n, "Store", "DATA.o", 32);
      chip(n, "dependencies", "dest", { IR: word });
      chip(n, "fields", "control", { WORD: word });
      chip(n, "data", "mem", {
        Y: y,
        DATA: data,
        LOAD: "control.LOAD",
        STORE: "control.STORE",
        TICK: "CLK.o",
      });
      return {
        DST: "dest.DST",
        IR: word,
        TICK: "CLK.o",
        VALUE: "mem.WD",
        ADDR: y,
        STORE: "control.STORE",
      };
    },
  );
  unit(
    "commit",
    "Write back",
    { DST: 5, INST: 32, CLK: 1, VALUE: 32 },
    { WD: 5, IR: 32, WV: 32 },
    (n) => ({
      WD: latch(n, "Reg", "DST.o", 5),
      IR: latch(n, "MEMWB", "INST.o", 32),
      WV: latch(n, "Value", "VALUE.o", 32),
    }),
  );
  // The two selector inputs sit above the rule in Operands. Keep their leads nested.
  const rule = p.circuits.permission!;
  p.circuits.permission = {
    ...rule,
    pinOrder: { ...rule.pinOrder!, outputs: ["USE_RD", "ENABLE"] },
  };
  // Keep the instruction and clock lanes level between adjacent stages.
  p.circuits.alu!.pinOrder!.outputs = ["TAKE", "Y", "DATA", "IR", "TICK", "TARGET", "LD"];
  p.circuits.memory!.pinOrder = {
    inputs: ["Y", "DATA", "INST", "CLK"],
    outputs: ["ADDR", "VALUE", "DST", "IR", "TICK", "STORE"],
  };
  p.circuits.commit!.pinOrder!.inputs = ["VALUE", "DST", "INST", "CLK"];
  for (const [i, id] of stageIds.entries()) {
    p.circuits[id]!.face = (["code", "bank", "math", "memory", "bank"] as const)[i]!;
    main.parts.push({ kind: "chip", props: { circuit: id }, id, x: i * 33, y: 0, rot: 0 });
  }
  const connect = (a: string, pin: string, b: string, input: string) => {
    main.wires.push({
      id: "w" + main.wires.length,
      from: { part: a, pin },
      to: { part: b, pin: input },
    });
  };
  for (let i = 1; i < stageIds.length; i++) {
    connect(stageIds[i - 1]!, "IR", stageIds[i]!, "INST");
    connect(stageIds[i - 1]!, "TICK", stageIds[i]!, "CLK");
  }
  connect("ifetch", "PC", "decode", "PC");
  for (const pin of ["A", "B"]) connect("decode", pin, "alu", pin);
  connect("decode", "PCout", "alu", "PC");
  for (const pin of ["Y", "DATA"]) connect("alu", pin, "memory", pin);
  for (const pin of ["DST", "VALUE"]) connect("memory", pin, "commit", pin);
  connect("decode", "STALL", "alu", "HOLD");
  connect("decode", "STALL", "ifetch", "STALL");
  connect("alu", "LD", "decode", "LD");
  connect("alu", "TAKE", "decode", "CLEAR");
  for (const pin of ["TAKE", "TARGET"]) connect("alu", pin, "ifetch", pin);
  connect("memory", "DST", "alu", "MD");
  connect("memory", "VALUE", "alu", "MV");
  for (const id of ["decode", "alu"])
    for (const pin of ["WD", "WV"]) connect("commit", pin, id, pin);
  layoutPipeline(p);
  return p;
}
