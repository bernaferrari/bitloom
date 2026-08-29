/**
 * Multi-ISA architecture lab registry.
 * Useful for people teaching RISC-V, ARM, or x86 — not RISC-V only.
 *
 * Factories are teaching floors (block diagrams you fill), not tape-out cores.
 * Flat single-sheet layouts are intentional and valid.
 */

export type IsaFamilyId = "riscv" | "arm" | "x86" | "lc3" | "beta";

export type IsaFamily = {
  id: IsaFamilyId;
  title: string;
  short: string;
  blurb: string;
  courses: string[];
  asm: string;
  xlen: number;
  factoryIds: string[];
  researchIds: string[];
  topics: string[];
};

export const ISA_FAMILIES: IsaFamily[] = [
  {
    id: "riscv",
    title: "RISC-V",
    short: "RV32I",
    blurb:
      "Open ISA; MIT 6.1910-style path. Clean single-cycle → pipeline story. Living Device demand still forces clean datapath seals.",
    courses: ["MIT 6.1910", "many undergrad arch courses"],
    asm: "RISC-V asm",
    xlen: 32,
    factoryIds: ["rv32i-single", "rv32i-pipe5"],
    researchIds: ["riscv-base", "riscv-pipe"],
    topics: ["RV32I base", "fetch/decode/exec", "pipeline hazards", "CSR later"],
  },
  {
    id: "arm",
    title: "ARM",
    short: "AArch32/64",
    blurb:
      "Phone-class mental model: load/store, flags/NZCV, A64 later. Same Make Chip factory under rising demand on Living Device.",
    courses: ["Cornell-style smartphone narrative", "embedded systems"],
    asm: "ARM asm",
    xlen: 32,
    factoryIds: ["arm-single", "arm-pipe"],
    researchIds: ["arm-base", "pipeline"],
    topics: ["register file", "load/store", "flags/NZCV", "exception levels later"],
  },
  {
    id: "x86",
    title: "x86",
    short: "IA-32/x64",
    blurb:
      "CISC teaching view: variable-length decode, micro-ops story, legacy + long mode. Living Device still scales the machine.",
    courses: ["systems courses", "compiler/arch electives"],
    asm: "x86 asm",
    xlen: 64,
    factoryIds: ["x86-front", "x86-pipe"],
    researchIds: ["x86-base", "pipeline"],
    topics: ["decode complexity", "µop view", "flags", "mem operand forms"],
  },
  {
    id: "lc3",
    title: "LC-3",
    short: "LC-3",
    blurb:
      "Teaching ISA from classic intro sequences — tiny, complete computer on the same Living Device fabric.",
    courses: ["Patt/Patel lineage", "intro computer systems"],
    asm: "LC-3 asm",
    xlen: 16,
    factoryIds: ["lc3-single"],
    researchIds: ["riscv-base"],
    topics: ["TRAPS", "PC-relative", "simple datapath"],
  },
  {
    id: "beta",
    title: "Beta",
    short: "Beta",
    blurb:
      "Historical MIT/Jade Beta — keep the lineage alive as a lab skin. Factory loop unchanged on Living Device.",
    courses: ["Computation Structures / Jade era"],
    asm: "Beta asm",
    xlen: 32,
    factoryIds: ["beta-single"],
    researchIds: ["riscv-base"],
    topics: ["Beta datapath", "cache labs later"],
  },
];

export function isaById(id: string): IsaFamily | undefined {
  return ISA_FAMILIES.find((i) => i.id === id);
}

const KEY = "cs:isaFamily:v1";

export function loadIsaFamily(): IsaFamilyId {
  try {
    const v = localStorage.getItem(KEY);
    if (v && ISA_FAMILIES.some((i) => i.id === v)) return v as IsaFamilyId;
  } catch {
    /* ignore */
  }
  return "riscv";
}

export function saveIsaFamily(id: IsaFamilyId) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* ignore */
  }
}

// touch
