/**
 * Multi-ISA teaching factories (RISC-V, ARM, x86, LC-3, Beta).
 * Re-exports + extends the base RV32I templates without mutating locked files.
 *
 * Flat sheets are first-class. These are teaching floors, not tape-out cores.
 */

import {
  RV32I_SINGLE as RV32I_SINGLE_BASE,
  RV32I_PIPE5 as RV32I_PIPE5_BASE,
  type FactoryBlock,
  type FactoryWire,
} from "./cpuFactories";

export type { FactoryBlock, FactoryWire };

export type IsaFamily = "riscv" | "arm" | "x86" | "lc3" | "beta";

export type CpuFactory = {
  id: string;
  title: string;
  blurb: string;
  requiresResearch: string;
  isaFamily: IsaFamily;
  flatSheet?: boolean;
  blocks: FactoryBlock[];
  wires: FactoryWire[];
  cpiModel?: { baseCpi: number; hazardPenalty: number; label: string };
};

export const RV32I_SINGLE: CpuFactory = {
  ...RV32I_SINGLE_BASE,
  isaFamily: "riscv",
  flatSheet: true,
};

export const RV32I_PIPE5: CpuFactory = {
  ...RV32I_PIPE5_BASE,
  isaFamily: "riscv",
  flatSheet: true,
};

export const ARM_SINGLE: CpuFactory = {
  id: "arm-single",
  title: "ARM-like single-cycle",
  blurb: "PC · IMem · Reg · Barrel/ALU · DMem · Writeback — phone-class story on one sheet.",
  requiresResearch: "arm-base",
  isaFamily: "arm",
  flatSheet: true,
  blocks: [
    { typeId: "C-NOTE", x: 80, y: 40, label: "ARM-like single-cycle (teaching)" },
    { typeId: "C-REGISTER", x: 120, y: 120, label: "PC" },
    { typeId: "C-ADDER", x: 260, y: 120, label: "PC+4" },
    { typeId: "C-ROM256", x: 420, y: 100, label: "IMem" },
    { typeId: "C-NOTE", x: 580, y: 80, label: "Decode/Cond" },
    { typeId: "C-REGISTER_FILE", x: 580, y: 160, label: "R0–R14" },
    { typeId: "C-NOTE", x: 760, y: 100, label: "Barrel/Shifter" },
    { typeId: "C-ALU8", x: 900, y: 160, label: "ALU+NZCV" },
    { typeId: "C-RAM512", x: 1060, y: 160, label: "DMem" },
    { typeId: "C-MUX2", x: 1220, y: 160, label: "WB" },
    { typeId: "C-NOTE", x: 120, y: 280, label: "CPSR flags (teach)" },
    { typeId: "C-CLOCK", x: 120, y: 340, label: "CLK" },
  ],
  wires: [
    {
      points: [
        { x: 180, y: 140 },
        { x: 420, y: 140 },
      ],
    },
    {
      points: [
        { x: 500, y: 140 },
        { x: 580, y: 140 },
      ],
    },
    {
      points: [
        { x: 660, y: 200 },
        { x: 900, y: 200 },
      ],
    },
    {
      points: [
        { x: 980, y: 200 },
        { x: 1060, y: 200 },
      ],
    },
    {
      points: [
        { x: 1140, y: 200 },
        { x: 1220, y: 200 },
      ],
    },
  ],
};

export const ARM_PIPE: CpuFactory = {
  id: "arm-pipe",
  title: "ARM-like 5-stage pipe",
  blurb: "IF–ID–EX–MEM–WB stations; fill hazards later.",
  requiresResearch: "pipeline",
  isaFamily: "arm",
  flatSheet: true,
  blocks: [
    { typeId: "C-NOTE", x: 80, y: 40, label: "ARM-like pipeline (flat sheet)" },
    { typeId: "C-REGISTER", x: 140, y: 160, label: "IF" },
    { typeId: "C-REGISTER", x: 320, y: 160, label: "ID" },
    { typeId: "C-REGISTER", x: 500, y: 160, label: "EX" },
    { typeId: "C-REGISTER", x: 680, y: 160, label: "MEM" },
    { typeId: "C-REGISTER", x: 860, y: 160, label: "WB" },
    { typeId: "C-NOTE", x: 140, y: 280, label: "Forward/hazard (lab)" },
    { typeId: "C-CLOCK", x: 140, y: 340, label: "CLK" },
  ],
  wires: [
    {
      points: [
        { x: 200, y: 180 },
        { x: 320, y: 180 },
      ],
    },
    {
      points: [
        { x: 380, y: 180 },
        { x: 500, y: 180 },
      ],
    },
    {
      points: [
        { x: 560, y: 180 },
        { x: 680, y: 180 },
      ],
    },
    {
      points: [
        { x: 740, y: 180 },
        { x: 860, y: 180 },
      ],
    },
  ],
};

export const X86_FRONT: CpuFactory = {
  id: "x86-front",
  title: "x86 front-end (teaching)",
  blurb: "Fetch → length-decode → µop view → RF/ALU — CISC story without gate soup.",
  requiresResearch: "x86-base",
  isaFamily: "x86",
  flatSheet: true,
  blocks: [
    { typeId: "C-NOTE", x: 80, y: 40, label: "x86 teaching front-end (flat)" },
    { typeId: "C-REGISTER", x: 120, y: 120, label: "RIP" },
    { typeId: "C-ROM256", x: 300, y: 100, label: "ICache/IMem" },
    { typeId: "C-NOTE", x: 480, y: 80, label: "Length decode" },
    { typeId: "C-NOTE", x: 480, y: 160, label: "µop crack" },
    { typeId: "C-REGISTER_FILE", x: 680, y: 140, label: "GPRs" },
    { typeId: "C-ALU8", x: 880, y: 140, label: "ALU/AGU" },
    { typeId: "C-RAM512", x: 1060, y: 140, label: "DMem" },
    { typeId: "C-NOTE", x: 120, y: 280, label: "Flags RFLAGS (teach)" },
    { typeId: "C-CLOCK", x: 120, y: 340, label: "CLK" },
  ],
  wires: [
    {
      points: [
        { x: 180, y: 140 },
        { x: 300, y: 140 },
      ],
    },
    {
      points: [
        { x: 380, y: 140 },
        { x: 480, y: 140 },
      ],
    },
    {
      points: [
        { x: 560, y: 180 },
        { x: 680, y: 180 },
      ],
    },
    {
      points: [
        { x: 760, y: 180 },
        { x: 880, y: 180 },
      ],
    },
    {
      points: [
        { x: 960, y: 180 },
        { x: 1060, y: 180 },
      ],
    },
  ],
};

export const X86_PIPE: CpuFactory = {
  id: "x86-pipe",
  title: "x86 pipe sketch",
  blurb: "Fetch | Decode | Rename/Issue | Exec | Retire — modern story, still one sheet.",
  requiresResearch: "pipeline",
  isaFamily: "x86",
  flatSheet: true,
  blocks: [
    { typeId: "C-NOTE", x: 80, y: 40, label: "x86 pipeline sketch (not full OoO)" },
    { typeId: "C-REGISTER", x: 120, y: 160, label: "Fetch" },
    { typeId: "C-REGISTER", x: 300, y: 160, label: "Decode" },
    { typeId: "C-REGISTER", x: 480, y: 160, label: "Issue" },
    { typeId: "C-REGISTER", x: 660, y: 160, label: "Exec" },
    { typeId: "C-REGISTER", x: 840, y: 160, label: "Retire" },
    { typeId: "C-NOTE", x: 120, y: 280, label: "ROB/RS = later specialist" },
    { typeId: "C-CLOCK", x: 120, y: 340, label: "CLK" },
  ],
  wires: [
    {
      points: [
        { x: 180, y: 180 },
        { x: 300, y: 180 },
      ],
    },
    {
      points: [
        { x: 360, y: 180 },
        { x: 480, y: 180 },
      ],
    },
    {
      points: [
        { x: 540, y: 180 },
        { x: 660, y: 180 },
      ],
    },
    {
      points: [
        { x: 720, y: 180 },
        { x: 840, y: 180 },
      ],
    },
  ],
};

export const LC3_SINGLE: CpuFactory = {
  id: "lc3-single",
  title: "LC-3 single-cycle",
  blurb: "Tiny complete computer — classic intro ISA on one pleasant sheet.",
  requiresResearch: "riscv-base",
  isaFamily: "lc3",
  flatSheet: true,
  blocks: [
    { typeId: "C-NOTE", x: 80, y: 40, label: "LC-3 teaching computer" },
    { typeId: "C-REGISTER", x: 140, y: 120, label: "PC" },
    { typeId: "C-ROM256", x: 320, y: 100, label: "Memory" },
    { typeId: "C-REGISTER_FILE", x: 520, y: 140, label: "R0–R7" },
    { typeId: "C-ALU8", x: 720, y: 140, label: "ALU" },
    { typeId: "C-NOTE", x: 900, y: 120, label: "IR/Decode" },
    { typeId: "C-NOTE", x: 140, y: 280, label: "TRAPS / I/O later" },
    { typeId: "C-CLOCK", x: 140, y: 340, label: "CLK" },
  ],
  wires: [
    {
      points: [
        { x: 200, y: 140 },
        { x: 320, y: 140 },
      ],
    },
    {
      points: [
        { x: 400, y: 160 },
        { x: 520, y: 160 },
      ],
    },
    {
      points: [
        { x: 600, y: 180 },
        { x: 720, y: 180 },
      ],
    },
  ],
};

export const BETA_SINGLE: CpuFactory = {
  id: "beta-single",
  title: "Beta single-cycle",
  blurb: "Jade/MIT lineage Beta datapath — one sheet, openable blocks.",
  requiresResearch: "riscv-base",
  isaFamily: "beta",
  flatSheet: true,
  blocks: [
    { typeId: "C-NOTE", x: 80, y: 40, label: "Beta teaching datapath" },
    { typeId: "C-REGISTER", x: 140, y: 120, label: "PC" },
    { typeId: "C-ROM256", x: 320, y: 100, label: "IMem" },
    { typeId: "C-REGISTER_FILE", x: 520, y: 140, label: "Regs" },
    { typeId: "C-ALU8", x: 720, y: 140, label: "ALU" },
    { typeId: "C-RAM512", x: 900, y: 140, label: "DMem" },
    { typeId: "C-CLOCK", x: 140, y: 300, label: "CLK" },
  ],
  wires: [
    {
      points: [
        { x: 200, y: 140 },
        { x: 320, y: 140 },
      ],
    },
    {
      points: [
        { x: 400, y: 160 },
        { x: 520, y: 160 },
      ],
    },
    {
      points: [
        { x: 600, y: 180 },
        { x: 720, y: 180 },
      ],
    },
    {
      points: [
        { x: 800, y: 180 },
        { x: 900, y: 180 },
      ],
    },
  ],
};

export const CPU_FACTORIES: CpuFactory[] = [
  RV32I_SINGLE,
  RV32I_PIPE5,
  ARM_SINGLE,
  ARM_PIPE,
  X86_FRONT,
  X86_PIPE,
  LC3_SINGLE,
  BETA_SINGLE,
];

export function factoryById(id: string): CpuFactory | undefined {
  return CPU_FACTORIES.find((f) => f.id === id);
}

export function factoriesForIsa(isa: IsaFamily): CpuFactory[] {
  return CPU_FACTORIES.filter((f) => f.isaFamily === isa);
}
