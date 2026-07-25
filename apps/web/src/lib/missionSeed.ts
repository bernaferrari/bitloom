/** Resolve starter seed for a mission id when catalog omits seed. */
import type { StarterSpec } from "./starters";

/** Seeds implemented in editor/starterSeeds.ts (source of truth). */
const KNOWN = [
  "add-w4",
  "add2",
  "alu-bit",
  "alu-or", "or-cover",
  "alu-w4",
  "alu-w8",
  "and",
  "blink",
  "branch-pc", "wb-mux", "forward-mux", "load-use-stall", "stall-tax", "ready-valid", "tag-hit",
  "cmos-inv",
  "cmp-eq",
  "cmp-gt",
  "code-and",
  "counter2",
  "counter4",
  "dec24",
  "edge-rise",
  "fsm-toggle",
  "full-add",
  "gate1-boss",
  "gray2",
  "half-add",
  "inverter",
  "jk-ff",
  "mem-bit",
  "mutex-light",
  "mux21",
  "not",
  "or",
  "pla-sop",
  "pri-enc",
  "reg-hold",
  "reg-w4",
  "regfile2",
  "ring3",
  "rom-lut",
  "rv-decode",
  "rv32i-build",
  "rv32i-core",
  "seq-10",
  "setup-live", "two-ff",
  "shift-reg",
  "shift2",
  "sr",
  "sr-nor",
  "timing-not",
  "traffic",
  "uart-shift",
  "t-ff",
  "d-latch",
  "parity3",
  "majority3",
  "xor",
  "nand",
  "nor",
  "valid-stall",
  "sel-oe",
  "sipo",
  "piso",
  "demux12",
  "arbiter2",
  "glitch-filter",
  "pc-inc",
  "zero-detect",
  "imm-mux",
  "bin2gray",
  "byte-we",
  "aoi21",
  "cmos-nor",
  "push-pull",
  "lfsr3",
  "slt-bit",
  "cdc-pulse",
  "pwm2",
  "blank",
] as const;

export type MissionStarterSeed = (typeof KNOWN)[number] | StarterSpec["seed"];

/** Id suffix → starter seed when mission.seed is absent. */
const ALIAS: Record<string, MissionStarterSeed> = {
  aoi21: "aoi21",
  "cmos-nor": "cmos-nor",
  "push-pull": "push-pull",
  lfsr3: "lfsr3",
  "slt-bit": "slt-bit",
  "cdc-pulse": "cdc-pulse",
  pwm2: "pwm2",

  "pc-inc": "pc-inc",
  "zero-detect": "zero-detect",
  "imm-mux": "imm-mux",
  bin2gray: "bin2gray",
  "byte-we": "byte-we",

  sipo2: "sipo",
  piso2: "piso",
  sipo: "sipo",
  piso: "piso",
  demux12: "demux12",
  "demux-12": "demux12",
  arbiter2: "arbiter2",
  "glitch-filter": "glitch-filter",

  xor2: "xor",
  nand2: "nand",
  nor2: "nor",
  "valid-stall": "valid-stall",
  "sel-oe-drive": "sel-oe",

  blink: "inverter",
  "timing-delay": "timing-not",
  "rv32i-sum": "rv32i-core",
  kmap2: "pla-sop",
  "setup-hold": "setup-live",
  datapath1: "rv32i-core",
  handshake: "mutex-light",
  "code-and": "code-and",
  "cmos-inv": "cmos-inv",
  "cmos-nand": "cmos-inv", // I/O desk + NOT; forge is the lesson (same as cmos-inv)
  "gate1-boss": "gate1-boss",
  "fsm-door": "fsm-toggle",
  "or-static": "or",
  "voltage": "inverter",
  // Specialty electives (blueprint oral) — related living boards if seed resolved
  "tri-state": "and",
  "open-drain": "and",
  "noise-fanout": "inverter",
  "static-hazard": "or-cover",
  "static-0-hazard": "or-cover",
  "dynamic-hazard": "or-cover",
  "mealy-moore": "fsm-toggle",
  "branch-predict": "branch-pc",
};

export function seedForMissionId(
  missionId: string | undefined | null,
  catalogSeed?: string | null,
): MissionStarterSeed | undefined {
  if (catalogSeed && catalogSeed !== "blank") {
    if ((KNOWN as readonly string[]).includes(catalogSeed)) {
      return catalogSeed as MissionStarterSeed;
    }
  }
  if (!missionId) return undefined;
  const strip = missionId.startsWith("sf.") ? missionId.slice(3) : missionId;
  if (ALIAS[strip]) return ALIAS[strip];
  if ((KNOWN as readonly string[]).includes(strip)) return strip as MissionStarterSeed;
  return undefined;
}
