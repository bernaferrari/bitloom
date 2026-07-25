import { t, type LocaleId, configuredLocale } from "./i18n";
import { stageCopy } from "./stageCopy";
import { missionCopy } from "./missionCopy";
/**
 * Stage-locked curriculum spine.
 * Cert (stage 0) stays in CERTIFICATION_CAPSULE_IDS.
 * Post-cert content unlocks one stage at a time — not the whole path dump.
 */
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

export type CurriculumStageId =
  | "foundations"
  | "boolean"
  | "sequential"
  | "width"
  | "structure"
  | "rv32i_build"
  | "pipeline";

export type CurriculumStage = {
  id: CurriculumStageId;
  index: number;
  title: string;
  blurb: string;
  /** Capsules playable while this stage is current (and all prior complete). */
  capsuleIds: string[];
  /**
   * Subset that must be cleared to open the next stage.
   * Empty = stage is elective garnish (should not block).
   */
  requiredIds: string[];
  /** Continuous lab story for the stage (Quest banner). */
  narrative: string;
  /** Ordered “lab path” through required (and key) capsules. */
  labPath: string[];
  /** Boss capsule that caps the stage story. */
  bossId: string;
};

/** Ordered spine after certification. */
export const CURRICULUM_STAGES: CurriculumStage[] = [
  {
    id: "boolean",
    index: 1,
    title: "Boolean craft",
    blurb: "Mux, SOP/PLA, K-map, shifts — clean combinational thinking. Make Chip when a slice is reusable on Living Device. Hazard electives (static/dynamic) and. CMOS atoms stay optional desks on Living Device. Static discipline and four-state X/Z return as Gate-2 transfer after lamp mastery on Living Device.",
    narrative: "Lab 1 — Combinational craft on Living Device in three beats: (1) select→cover — ALU XOR/OR, OR-of-ANDs, K-map, PLA majority; (2) encode/decode/memory — priority encode, 2-to-4 one-hot, ROM/LUT; (3) compare & steer — 1-bit GT, IEEE float-order desk, then shift2 boss. Control a function, compress it, then steer bits — lamps stay the honesty check. Electives on this stage: static-1/static-0/dynamic hazard desks and CMOS inverter/NAND atoms (plus valid-levels) — closed-tool/living desks on purpose, still Living Device law Later. Mealy/Moore and bus electives wait on sequential/structure stages on Living Device. Bus electives (tri-state/open-drain) wait on structure stage on Living Device. Branch-predict waits on pipeline stage on Living Device. Maxterm/POS duals and two-level vs multi-level factoring stay honest on Living Device before optional Gate-2 electives. Prime implicants and essential primes stay honest on Living Device before optional Gate-2 covering depth. Quine–McCluskey tabular covering stays optional Gate-2 transfer after prime-implicant honesty on Living Device. Two's complement and parity/Hamming ECC intuition stay honest on Living Device before optional Gate-2 depth. BCD/excess-3 and CRC/LFSR checks stay optional Gate-2 transfer after boolean honesty on Living Device. Sign-magnitude and saturation arithmetic stay optional Gate-2 transfer after boolean honesty on Living Device. One-hot vs binary FSM area tradeoffs stay honest on Living Device before optional Gate-2 depth. Logical effort and charge-sharing honesty stay optional Gate-2 CMOS transfer on Living Device. FO4 delay yardsticks and fanout-of-4 path budgets stay optional Gate-2 transfer on Living Device. Antenna diodes and design-rule/via enclosure honesty stay optional Gate-2 CMOS transfer on Living Device. Current mirrors and Miller phase-margin intuition stay optional Gate-2 analog-digital transfer on Living Device.",
    labPath: ["sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop", "sf.pri-enc", "sf.dec24", "sf.rom-lut", "sf.cmp-gt", "sf.fp-order", "sf.shift2"],
    bossId: "sf.shift2",
    capsuleIds: [
      "sf.alu-bit",
      "sf.alu-or",
      "sf.mux21",
      "sf.kmap2",
      "sf.pla-sop",
      "sf.shift2",
      "sf.rom-lut",
      "sf.pri-enc",
      "sf.dec24",
      "sf.cmp-gt",
      "sf.cmp-eq",
      "sf.code-and",
      "sf.or-cover",
      "sf.static-hazard",
      "sf.static-0-hazard",
      "sf.dynamic-hazard",
      "sf.cmos-inv",
      "sf.cmos-nand",
      "sf.voltage",
      "sf.fp-order",
    ],
    requiredIds: ["sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop", "sf.pri-enc", "sf.dec24", "sf.rom-lut", "sf.cmp-gt", "sf.fp-order", "sf.shift2"],
  },
  {
    id: "sequential",
    index: 2,
    title: "Sequential & timing",
    blurb: "State, edges, counters, UART sample, timing contracts. Living Device still shows the clocks and lamps. Mealy/Moore elective deepens FSM output timing on Living Device. Hazard electives stay optional on Living Device. Tri-state/open-drain bus electives stay on structure stage on Living Device. Post-cert. Gate-2 path transfer stays optional depth after sequential honesty on Living Device.",
    narrative: "Lab 2 — Time on Living Device in four MIT beats: (1) count/encode — 2-bit→4-bit→Gray→one-hot ring; (2) edges & FSMs — rise detect, traffic, mutex SAFE, Mealy-10; (3) memory cells & timing — SR latch, JK, capture window, setup/hold desk; (4) CDC & off-chip — two-flop sync, metastability desk, UART sample shift. Clock is the contract lamps obey — finish a beat before rushing the boss Earlier. CMOS atoms stay inspectable in sealed guts; hazard desks remain optional closed-tool depth on Living Device. Bus electives stay on structure stage; Living Device lamps still decide. Branch-predict elective opens with pipeline pressure on Living Device. Clock gating, STA false paths, and multicycle exceptions stay optional Gate-2 transfer after sequential honesty on Living Device. Power gating and IR-drop awareness stay optional Gate-2 transfer after sequential honesty on Living Device. Switch debounce and ring/Johnson counters stay honest on Living Device before optional Gate-2 depth. MTBF synchronizer depth, setup/hold slack, and clock jitter/duty stay optional Gate-2 transfer on Living Device. Master-slave/SR/D latches, ICG gated clocks, clock-tree skew, and PLL lock stay optional Gate-2 transfer on Living Device. Time borrowing and decap/grid-noise awareness stay optional Gate-2 transfer on Living Device. OCV/CRPR, min/max delay, and contamination tcd stay optional Gate-2 STA transfer on Living Device. Metastability windows and POR/brownout gating stay optional Gate-2 transfer on Living Device. Sample-and-hold aperture jitter stays optional Gate-2 transfer on Living Device.",
    labPath: ["sf.counter2", "sf.counter4", "sf.gray2", "sf.ring3", "sf.edge-rise", "sf.traffic", "sf.mutex-light", "sf.seq-10", "sf.sr-nor", "sf.jk-ff", "sf.setup-live", "sf.setup-hold", "sf.two-ff", "sf.meta-sync", "sf.uart-shift"],
    bossId: "sf.uart-shift",
    capsuleIds: [
      "sf.reg-hold",
      "sf.mem-bit",
      "sf.jk-ff",
      "sf.sr-nor",
      "sf.counter2",
      "sf.counter4",
      "sf.gray2",
      "sf.ring3",
      "sf.shift-reg",
      "sf.uart-shift",
      "sf.edge-rise",
      "sf.setup-live",
      "sf.setup-hold",
      "sf.timing-delay",
      "sf.meta-sync",
      "sf.seq-10",
      "sf.traffic",
      "sf.mutex-light",
      "sf.fsm-toggle",
      "sf.fsm-door",
      "sf.mealy-moore",
      "sf.two-ff",
    ],
    requiredIds: ["sf.counter2", "sf.counter4", "sf.gray2", "sf.ring3", "sf.edge-rise", "sf.traffic", "sf.mutex-light", "sf.seq-10", "sf.sr-nor", "sf.jk-ff", "sf.setup-live", "sf.setup-hold", "sf.two-ff", "sf.meta-sync", "sf.uart-shift"],
  },
  {
    id: "width",
    index: 3,
    title: "N-bit datapath",
    blurb: "The same ideas at 4- and 8-bit width — stamp Make Chip slices, not new magic on Living Device. Electives stay optional — Living Device still enforces width honesty on lamps. Datapath width here; cache/AMAT and MESI stay post-cert Gate-2 transfer on Living Device.",
    narrative: "Lab 3 — Width on Living Device in three MIT beats: (1) bit→nibble — ALU bit-slice then 4-bit ALU; (2) add & speed — 2-bit ripple, 4-bit ripple, CLA vs ripple desk; (3) store & scale — 4-slot regfile, then 8-bit ALU boss. Stamp Make Chip slices — same laws, more wires, same lamp truth. Electives: open-drain/tri-state/noise-margin desks — fanout and bus honesty still decide at width on Living Device; CMOS atoms from earlier stages stay inspectable in sealed guts. Hazard electives from boolean remain optional closed-tool depth on Living Device. Mealy/Moore stays on sequential electives on Living Device. Branch-predict waits on pipeline on Living Device. Direct-mapped vs set-associative tag/valid hits stay honest on Living Device before optional Gate-2 replacement depth. Write buffers and critical-word-first fills stay honest on Living Device before optional Gate-2 VIPT alias depth. Carry-lookahead generate/propagate and barrel shifters stay honest on Living Device before optional Gate-2 depth. Booth/Wallace multiply and overflow detect stay honest on Living Device before optional Gate-2 depth. Seven-segment decode and restoring dividers stay optional Gate-2 transfer on Living Device. Directory MESI scaling stays optional Gate-2 transfer on Living Device. Latchup/guard-ring awareness stays optional Gate-2 transfer on Living Device. Elmore RC wire delay and repeater insertion stay honest on Living Device before optional Gate-2 depth. Soft-error/SEU and ECC scrub intuition stay optional Gate-2 transfer on Living Device. SAR/flash ADCs and R-2R DACs stay optional Gate-2 transfer on Living Device.",
    labPath: ["sf.alu-bit", "sf.alu-w4", "sf.add2", "sf.add-w4", "sf.cla-idea", "sf.reg-w4", "sf.alu-w8"],
    bossId: "sf.alu-w8",
    capsuleIds: [
      "sf.alu-bit",
      "sf.add2",
      "sf.alu-w4",
      "sf.add-w4",
      "sf.reg-w4",
      "sf.alu-w8",
      "sf.cla-idea",
      "sf.open-drain",
      "sf.noise-fanout",
      "sf.tri-state",
    ],
    requiredIds: ["sf.alu-bit", "sf.alu-w4", "sf.add2", "sf.add-w4", "sf.cla-idea", "sf.reg-w4", "sf.alu-w8"],
  },
  {
    id: "structure",
    index: 4,
    title: "Processor structure",
    blurb: "Single-cycle map, PC mux, regfile, handshakes, cache intuition. Seal blocks under Living Device demand. Bus electives (tri-state, open-drain, margins) keep four-state honesty on Living Device. Cache/AMAT and MESI/TLB transfer wait on post-cert Gate-2 after bus honesty on Living Device.",
    narrative: "Lab 4 — Processor structure on Living Device in three MIT beats: (1) name the cycle — WB mux, single-cycle map desk, next-PC branch; (2) memory hierarchy — WE bit cell, 2-slot regfile, tag-hit lamp, hit/miss desk; (3) flow control — ready/valid fire, handshake boss. Seal blocks under demand before pipeline pressure. Electives: tri-state/open-drain/noise-margin desks — four-state bus honesty on Living Device. CMOS pMOS/nMOS guts stay inspectable inside sealed chips on Living Device. Optional hazard/Mealy/Moore desks remain valid closed-tool depth before pipeline pressure on Living Device. Branch-predict elective opens next on the pipeline stage on Living Device. Write-through vs write-back and compulsory/conflict misses stay optional Gate-2 transfer after structure honesty on Living Device. Scan-chain DFT and stuck-at ATPG intuition stay optional Gate-2 transfer after structure honesty on Living Device. JTAG boundary-scan and LFSR BIST stay optional Gate-2 DFT transfer after structure honesty on Living Device. Virtual memory/TLB walks and ECC SECDED stay optional Gate-2 transfer after structure honesty on Living Device. I2C/SPI/PWM and unaligned byte-lane discipline stay optional Gate-2 transfer after structure honesty on Living Device. Open-collector/wired-OR bus rules stay honest on Living Device beside tri-state discipline. SerDes 8b/10b and AXI ready/valid stay optional Gate-2 transfer after structure honesty on Living Device. Termination and handshake-FSM protocols stay optional Gate-2 transfer after structure honesty on Living Device. LVDS differential pairs and TTL/LVCMOS level honesty stay optional Gate-2 transfer after structure on Living Device. March MBIST and transition/path-delay faults stay optional Gate-2 DFT transfer after structure honesty on Living Device. Row hammer and chipkill ECC stay optional Gate-2 memory-reliability transfer after structure honesty on Living Device.",
    labPath: ["sf.wb-mux", "sf.datapath1", "sf.branch-pc", "sf.mem-bit", "sf.regfile2", "sf.tag-hit", "sf.cache-hit", "sf.ready-valid", "sf.handshake"],
    bossId: "sf.handshake",
    capsuleIds: [
      "sf.datapath1",
      "sf.branch-pc",
      "sf.regfile2",
      "sf.ready-valid",
      "sf.handshake",
      "sf.tag-hit",
      "sf.cache-hit",
      "sf.path-synth",
      "sf.fp-order",
      "sf.wb-mux",
      "sf.mem-bit",
      "sf.tri-state",
      "sf.open-drain",
      "sf.noise-fanout",
    ],
    requiredIds: ["sf.wb-mux", "sf.datapath1", "sf.branch-pc", "sf.mem-bit", "sf.regfile2", "sf.tag-hit", "sf.cache-hit", "sf.ready-valid", "sf.handshake"],
  },
  {
    id: "rv32i_build",
    index: 5,
    title: "Build RV32I slice",
    blurb: "Assemble a single-cycle RV datapath on the board — not only run Core lab. Same Living Device fabric. Electives stay optional — Living Device still enforces RV datapath honesty on lamps. Branch-predict and hazard electives stay optional on Living Device. Memory hierarchy transfer (AMAT, 3C misses, TLB) opens with post-cert Gate-2 after the single-cycle spine on Living Device.",
    narrative: "Lab 5 — RV32I on Living Device in three MIT beats: (1) decode lanes — opcode/control on canvas; (2) assemble & defend — single-cycle spine scaffold, then explain desk; (3) ISA contrast & prove — x86 micro-op desk, Core lab Sum 1..3. Same fabric as earlier labs — lamps stay the honesty check. Electives: branch-predict, single-cycle map, CPI reflect, and forward-mux desks — control/data-hazard depth on Living Device after Core lab. CMOS guts stay inspectable inside sealed chips on Living Device. Mealy/Moore electives remain available from sequential on Living Device. Bus electives (tri-state/open-drain) remain available from structure on Living Device. CPI equation (ideal + stalls + memory) stays honest on Living Device before optional Gate-2 microarch depth. Safe FSM illegal-code recovery stays honest on Living Device beside the single-cycle spine. Sign-extend immediates and MMIO byte enables stay honest on Living Device beside the single-cycle spine. Schmitt hysteresis on async inputs stays honest on Living Device beside the single-cycle spine. Trap vector/mret and watchdog/NMI intuition stay optional Gate-2 transfer beside the single-cycle spine on Living Device. ICG and master-slave latch honesty stay available as Living Device electives beside the single-cycle spine. Macro/micro-fusion intuition stays optional Gate-2 transfer beside the single-cycle spine on Living Device. DIBL/stack-effect CMOS guts stay optional Gate-2 elective beside the single-cycle spine on Living Device. IDDQ and aging (NBTI/EM/TDDB) awareness stay optional Gate-2 electives beside the single-cycle spine on Living Device. SSTL/HSTL memory-class I/O stays optional Gate-2 elective beside the single-cycle spine on Living Device.",
    labPath: ["sf.rv-decode", "sf.rv32i-build", "sf.rv-explain", "sf.x86-micro", "sf.rv32i-sum"],
    bossId: "sf.rv32i-build",
    capsuleIds: [
      "sf.rv-decode",
      "sf.rv32i-build",
      "sf.rv-explain",
      "sf.x86-micro",
      "sf.rv32i-sum",
      "sf.branch-predict",
      "sf.datapath1",
      "sf.cpi-reflect",
      "sf.forward-mux",
    ],
    requiredIds: ["sf.rv-decode", "sf.rv32i-build", "sf.rv-explain", "sf.x86-micro", "sf.rv32i-sum"],
  },
  {
    id: "pipeline",
    index: 6,
    title: "Pipeline & systems",
    blurb: "Hazards, CPI, and what comes after a working single-cycle core. Factory pressure still rewards clean chips on Living Device. Tri-state/open-drain bus electives remain available from structure on Living Device. Post-cert Gate-2 transfer (scoreboard/Tomasulo, MESI, TLB, exception/EPC) stays optional depth after CPI honesty on Living Device Superscalar/RS/store-buffer transfer stays optional Gate-2 depth after CPI honesty on Living Device.",
    narrative: "Lab 6 — Pipeline honesty on Living Device in three MIT beats: (1) fix data hazards — forward mux, load-use stall; (2) name the cost — bubble desk, stall-tax lamp; (3) defend the path — CPI after the bubble, path-synthesis review boss. CPI is a living measurement, not a poster — finish a beat before claiming the factory. Elective: branch-predict desk — control-hazard CPI on Living Device Sealed. CMOS guts from earlier stages stay inspectable; bus electives still enforce four-state honesty on Living Device. Mealy/Moore electives remain available from sequential on Living Device. Bus electives remain available from structure on Living Device. ILP/SIMD/atomic transfer stays optional Gate-2 depth on Living Device. Load-to-use stalls, bypass/forwarding, structural hazards, and pipeline bubbles stay honest on Living Device before optional Gate-2 rename/store-queue depth. BTB vs RAS prediction and sequential consistency/TSO stay optional Gate-2 transfer on Living Device. True vs false sharing and loop-buffer/unroll depth stay optional Gate-2 transfer on Living Device. IEEE 754 rounding special cases stay optional Gate-2 transfer on Living Device. Thermometer codes stay optional Gate-2 transfer on Living Device. Store-to-load forwarding and issue-queue wakeup stay optional Gate-2 transfer on Living Device. gshare/TAGE predictors, mispredict recovery, and physical-register free lists stay optional Gate-2 transfer on Living Device. ROB/LSQ full stalls and move-elimination/zeroing idioms stay optional Gate-2 transfer on Living Device. Lockstep/TMR and windowed watchdogs stay optional Gate-2 reliability transfer on Living Device. FPGA bitstream scrub stays optional Gate-2 reliability transfer on Living Device.",
    labPath: ["sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax", "sf.cpi-reflect", "sf.path-synth"],
    bossId: "sf.path-synth",
    capsuleIds: ["sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.branch-predict", "sf.stall-tax", "sf.cpi-reflect", "sf.path-synth"],
    requiredIds: ["sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax", "sf.cpi-reflect", "sf.path-synth"],
  },
];

export function stageById(id: CurriculumStageId): CurriculumStage | undefined {
  return CURRICULUM_STAGES.find((s) => s.id === id);
}

export function allStagedCapsuleIds(): Set<string> {
  const s = new Set<string>();
  for (const st of CURRICULUM_STAGES) for (const id of st.capsuleIds) s.add(id);
  return s;
}

export function stageRequiredComplete(stage: CurriculumStage, completed: string[]): boolean {
  const need =
    stage.requiredIds.length > 0
      ? stage.requiredIds
      : stage.labPath?.length
        ? stage.labPath
        : [];
  // Empty gate with no labPath (foundations) stays open; never freepass a lab stage.
  if (need.length === 0) return stage.id === "foundations" || stage.index === 0;
  const done = new Set(completed);
  return need.every((id) => done.has(id));
}

/** Highest stage index fully cleared; 0 = cert only / none of post-cert spine. */
export function teachingSpineComplete(completed: string[]): boolean {
  return CURRICULUM_STAGES.every((st) => stageRequiredComplete(st, completed));
}

export function highestClearedStageIndex(completed: string[]): number {
  let cleared = 0;
  for (const st of CURRICULUM_STAGES) {
    if (stageRequiredComplete(st, completed)) cleared = st.index;
    else break;
  }
  return cleared;
}

/** Stage the learner should work on now (first incomplete). */
export function currentStage(completed: string[]): CurriculumStage | null {
  for (const st of CURRICULUM_STAGES) {
    if (!stageRequiredComplete(st, completed)) return st;
  }
  return CURRICULUM_STAGES[CURRICULUM_STAGES.length - 1] ?? null;
}

/**
 * Post-cert capsules available under stage locks.
 * Path unlock lists are an allowlist; stages are the pace gate.
 */
export function stageUnlockedCapsuleIds(
  completed: string[],
  pathAllow: Set<string> | null,
): Set<string> {
  const out = new Set<string>();
  const cleared = highestClearedStageIndex(completed);
  const openThrough = Math.min(
    cleared + 1,
    CURRICULUM_STAGES[CURRICULUM_STAGES.length - 1]?.index ?? 1,
  );
  for (const st of CURRICULUM_STAGES) {
    if (st.index > openThrough) continue;
    for (const id of st.capsuleIds) {
      if (pathAllow == null) {
        out.add(id);
        continue;
      }
      // Path skins may omit electives; required + lab-path spine always open with the stage
      if (
        pathAllow.has(id) ||
        st.requiredIds.includes(id) ||
        st.labPath.includes(id)
      ) {
        out.add(id);
      }
    }
  }
  return out;
}

export 
/** MIT lab-beat chunk sizes per post-cert stage (labPath index groups). */
const STAGE_BEAT_SIZES: Record<string, number[]> = {
  boolean: [4, 3, 3],
  sequential: [4, 4, 4, 3],
  width: [2, 3, 2],
  structure: [3, 4, 2],
  rv32i_build: [1, 2, 2],
  pipeline: [2, 2, 2],
};

/** Short MIT lab-beat themes for stranger pacing chips (EN). */
const STAGE_BEAT_HINTS_EN: Record<string, string[]> = {
  boolean: ["select → cover", "encode / decode / memory", "compare & branch"],
  sequential: ["count & encode", "edges & FSMs", "cells & timing", "CDC & off-chip"],
  width: ["bit → nibble", "add & speed", "store & scale"],
  structure: ["single-cycle map", "control & datapath", "handshakes"],
  rv32i_build: ["scaffold core", "wire the spine", "prove the program"],
  pipeline: ["forward & stall", "hazards & CPI", "close the book"],
};

/** Short MIT lab-beat themes for stranger pacing chips (pt-BR). */
const STAGE_BEAT_HINTS_PT: Record<string, string[]> = {
  boolean: ["selecionar → cobrir", "codificar / decodificar / memória", "comparar e desviar"],
  sequential: ["contar e codificar", "bordas e FSMs", "células e timing", "CDC e fora do chip"],
  width: ["bit → nibble (fatia)", "somar e velocidade", "guardar e escalar"],
  structure: ["mapa de ciclo único", "controle e datapath", "handshakes"],
  rv32i_build: ["esqueleto do core", "ligar a coluna", "provar o programa"],
  pipeline: ["forward e stall", "hazards e CPI", "fechar o livro"],
};



export function labBeatProgress(
  stage: CurriculumStage | null | undefined,
  completed: string[],
): { beat: number; beats: number; stepInBeat: number; beatSize: number } | null {
  if (!stage?.labPath?.length) return null;
  const sizes = STAGE_BEAT_SIZES[stage.id];
  if (!sizes?.length) return null;
  const done = new Set(completed);
  let idx = stage.labPath.findIndex((id) => !done.has(id));
  if (idx < 0) idx = stage.labPath.length; // complete
  let cursor = 0;
  for (let b = 0; b < sizes.length; b++) {
    const size = sizes[b]!;
    const end = cursor + size;
    if (idx < end || b === sizes.length - 1) {
      const stepInBeat = Math.min(Math.max(idx - cursor, 0), size);
      return {
        beat: Math.min(b + 1, sizes.length),
        beats: sizes.length,
        stepInBeat: idx >= stage.labPath.length ? size : stepInBeat,
        beatSize: size,
      };
    }
    cursor = end;
  }
  return { beat: sizes.length, beats: sizes.length, stepInBeat: sizes[sizes.length - 1]!, beatSize: sizes[sizes.length - 1]! };
}

/** Theme for the beat the learner just cleared (1-based beat index of completed beat). */
export function labBeatHint(
  stage: CurriculumStage | null | undefined,
  clearedBeat: number,
  locale: LocaleId = "en",
): string | null {
  if (!stage || clearedBeat < 1) return null;
  const table = locale === "pt-BR" ? STAGE_BEAT_HINTS_PT : STAGE_BEAT_HINTS_EN;
  const hints = table[stage.id];
  if (!hints?.length) return null;
  return hints[Math.min(clearedBeat, hints.length) - 1] ?? null;
}

/** Split a stage labPath into MIT lab-beat chunks with themes (1-based beat index). */
export function labPathBeatChunks(
  stage: CurriculumStage | null | undefined,
  locale: LocaleId = "en",
): { beat: number; beats: number; theme: string | null; ids: string[] }[] {
  if (!stage?.labPath?.length) return [];
  const sizes = STAGE_BEAT_SIZES[stage.id];
  if (!sizes?.length) {
    return [
      {
        beat: 1,
        beats: 1,
        theme: labBeatHint(stage, 1, locale),
        ids: [...stage.labPath],
      },
    ];
  }
  const out: { beat: number; beats: number; theme: string | null; ids: string[] }[] = [];
  let cursor = 0;
  for (let b = 0; b < sizes.length; b++) {
    const size = sizes[b]!;
    const ids = stage.labPath.slice(cursor, cursor + size);
    if (ids.length) {
      out.push({
        beat: b + 1,
        beats: sizes.length,
        theme: labBeatHint(stage, b + 1, locale),
        ids,
      });
    }
    cursor += size;
  }
  if (cursor < stage.labPath.length) {
    out.push({
      beat: sizes.length,
      beats: sizes.length,
      theme: labBeatHint(stage, sizes.length, locale),
      ids: stage.labPath.slice(cursor),
    });
  }
  return out;
}

/** Beat membership for a capsule on a stage labPath (MIT stranger pacing). */
export function labBeatForCapsule(
  stage: CurriculumStage | null | undefined,
  capsuleId: string | null | undefined,
  locale: LocaleId = "en",
): { beat: number; beats: number; theme: string | null } | null {
  if (!stage || !capsuleId) return null;
  for (const ch of labPathBeatChunks(stage, locale)) {
    if (ch.ids.includes(capsuleId)) {
      return { beat: ch.beat, beats: ch.beats, theme: ch.theme };
    }
  }
  return null;
}




export function stageProgressSummary(
  completed: string[],
  locale: LocaleId = configuredLocale() as LocaleId,
): {
  clearedIndex: number;
  current: CurriculumStage | null;
  currentRequiredDone: number;
  currentRequiredTotal: number;
  label: string;
} {
  const clearedIndex = highestClearedStageIndex(completed);
  const current = currentStage(completed);
  const done = new Set(completed);
  const req = current?.requiredIds ?? [];
  const currentRequiredDone = req.filter((id) => done.has(id)).length;
  const n = CURRICULUM_STAGES.length;
  const beat = labBeatProgress(current, completed);
  const themeEn = current ? labBeatHint(current, beat?.beat ?? 1, "en") : null;
  const themePt = current ? labBeatHint(current, beat?.beat ?? 1, "pt-BR") : null;
  const beatEn = beat
    ? beat.stepInBeat >= beat.beatSize &&
      current!.labPath.every((id) => done.has(id))
      ? ` · beats complete · Living Device`
      : themeEn
        ? ` · beat ${beat.beat}/${beat.beats} · ${themeEn} · Living Device`
        : ` · beat ${beat.beat}/${beat.beats} · Living Device`
    : "";
  const beatPt = beat
    ? beat.stepInBeat >= beat.beatSize &&
      current!.labPath.every((id) => done.has(id))
      ? ` · batidas ok · Dispositivo Vivo`
      : themePt
        ? ` · batida ${beat.beat}/${beat.beats} · ${themePt} · Dispositivo Vivo`
        : ` · batida ${beat.beat}/${beat.beats} · Dispositivo Vivo`
    : "";
  const label = current
    ? locale === "pt-BR"
      ? `Estágio ${current.index}/${n}: ${stageCopy(current.id, locale, current).title}${beatPt}`
      : `Stage ${current.index}/${n}: ${current.title}${beatEn}`
    : locale === "pt-BR"
      ? "Estágios concluídos"
      : "Stages complete";
  return {
    clearedIndex,
    current,
    currentRequiredDone,
    currentRequiredTotal: req.length,
    label,
  };
}

export function capsuleStage(capsuleId: string): CurriculumStage | null {
  for (const st of CURRICULUM_STAGES) {
    if (st.capsuleIds.includes(capsuleId)) return st;
  }
  return null;
}

export function capsuleLockedReason(
  capsuleId: string,
  completed: string[],
  certComplete: boolean,
  locale: LocaleId = configuredLocale() as LocaleId,
): string | null {
  if ((CERTIFICATION_CAPSULE_IDS as readonly string[]).includes(capsuleId)) return null;
  if (!certComplete) return t("lock.finishGate1", locale);
  const st = capsuleStage(capsuleId);
  if (!st) return null; // unstaged = legacy open if path says so
  const cleared = highestClearedStageIndex(completed);
  if (st.index <= cleared + 1) return null;
  const prev = CURRICULUM_STAGES.find((s) => s.index === st.index - 1);
  return prev
    ? t("lock.clearStageFirst", locale)
        .replace("{n}", String(prev.index))
        .replace("{title}", stageCopy(prev.id, locale, prev).title)
    : t("lock.curriculumStage", locale);
}

/** Titles still needed to clear the current stage. */
export function remainingRequiredInCurrentStage(
  completed: string[],
  locale: LocaleId = configuredLocale() as LocaleId,
): {
  id: string;
  title: string;
  beat: number | null;
  beats: number | null;
  beatTheme: string | null;
}[] {
  const cur = currentStage(completed);
  if (!cur) return [];
  const done = new Set(completed);
  const chunks = labPathBeatChunks(cur, locale);
  const beatOf = new Map<string, { beat: number; beats: number; theme: string | null }>();
  for (const ch of chunks) {
    for (const id of ch.ids) {
      beatOf.set(id, { beat: ch.beat, beats: ch.beats, theme: ch.theme });
    }
  }
  return cur.requiredIds
    .filter((id) => !done.has(id))
    .map((id) => {
      const b = beatOf.get(id);
      return {
        id,
        title: capsuleTitle(id, locale),
        beat: b?.beat ?? null,
        beats: b?.beats ?? null,
        beatTheme: b?.theme ?? null,
      };
    });
}

const CAPSULE_TITLES: Record<string, string> = {
  "sf.alu-or": "ALU: XOR or OR",
  "sf.kmap2": "K-map the OR-of-ANDs",
  "sf.pla-sop": "PLA covers majority",
  "sf.shift2": "2-bit left shift",
  "sf.counter4": "Four-bit up-count",
  "sf.gray2": "Gray nibble walk",
  "sf.setup-hold": "Setup & hold",
  "sf.uart-shift": "UART sample shift",
  "sf.alu-w4": "4-bit ALU slice",
  "sf.add-w4": "4-bit ripple add",
  "sf.reg-w4": "4-slot regfile",
  "sf.alu-w8": "8-bit ALU (CODE)",
  "sf.datapath1": "Single-cycle map",
  "sf.branch-pc": "Next-PC mux",
  "sf.regfile2": "Two-slot regfile",
  "sf.handshake": "Ready meets valid",
  "sf.rv32i-build": "Assemble RV datapath (scaffold)",
  "sf.rv-explain": "Explain your RV spine",
  "sf.rv32i-sum": "Run: Core lab sum",
  "sf.pipe-hazard": "Why the bubble?",
};

export function capsuleTitle(id: string, locale: LocaleId = configuredLocale() as LocaleId): string {
  const base = CAPSULE_TITLES[id] ?? id.replace(/^sf\./, "").replace(/-/g, " ");
  return missionCopy(id, locale, { title: base }).title || base;
}


/** If completing `justId` newly clears a stage, return that stage and the next. */
export function stageClearEvent(
  completedBefore: string[],
  completedAfter: string[],
  locale: LocaleId = configuredLocale() as LocaleId,
): {
  cleared: CurriculumStage;
  next: CurriculumStage | null;
  unlockedIds: string[];
  unlockedTitles: string[];
} | null {
  const b = highestClearedStageIndex(completedBefore);
  const a = highestClearedStageIndex(completedAfter);
  if (a <= b) return null;
  const cleared = CURRICULUM_STAGES.find((s) => s.index === a) ?? null;
  if (!cleared) return null;
  const next = CURRICULUM_STAGES.find((s) => s.index === a + 1) ?? null;
  const unlockedIds = next ? [...next.labPath, ...next.requiredIds].filter((v, i, arr) => arr.indexOf(v) === i) : [];
  // Prefer newly opened stage capsules (lab path first)
  const uniq = next
    ? [...next.labPath, ...next.capsuleIds.filter((id) => !next.labPath.includes(id))].slice(0, 6)
    : [];
  return {
    cleared,
    next,
    unlockedIds: uniq,
    unlockedTitles: uniq.map((id) => capsuleTitle(id, locale)),
  };
}

export function isCapsuleUnlocked(
  capsuleId: string,
  completed: string[],
  unlocked: Set<string>,
): boolean {
  return unlocked.has(capsuleId) || (CERTIFICATION_CAPSULE_IDS as readonly string[]).includes(capsuleId);
}


/** Single line: Cert done · Stage i/n · required a/b */
export function spineProgressLine(
  completed: string[],
  certDone: number,
  certTotal: number,
  opts?: { certificationComplete?: boolean; locale?: "en" | "pt-BR" | LocaleId },
): string {
  const certDoneAll =
    opts?.certificationComplete === true ||
    certDone >= certTotal;
  const loc = (opts?.locale ?? "en") as "en" | "pt-BR";
  const board = loc === "pt-BR" ? "Dispositivo Vivo" : "Living Device";
  if (!certDoneAll) {
    return loc === "pt-BR"
      ? `Cert ${certDone}/${certTotal} · termine Gate-1 antes dos labs · ${board}`
      : `Cert ${certDone}/${certTotal} · finish Gate-1 before lab stages · ${board}`;
  }
  const s = stageProgressSummary(completed, loc);
  if (!s.current) {
    return loc === "pt-BR"
      ? `Cert ${certDone}/${certTotal} · Estágios concluídos · ${board}`
      : `Cert ${certDone}/${certTotal} · Stages complete · ${board}`;
  }
  const n = CURRICULUM_STAGES.length;
  const beat = labBeatProgress(s.current, completed);
  const theme =
    beat == null ? null : labBeatHint(s.current, beat.beat, loc === "pt-BR" ? "pt-BR" : "en");
  const beatBit =
    beat == null
      ? ""
      : loc === "pt-BR"
        ? theme
          ? ` · batida ${beat.beat}/${beat.beats} · ${theme}`
          : ` · batida ${beat.beat}/${beat.beats}`
        : theme
          ? ` · beat ${beat.beat}/${beat.beats} · ${theme}`
          : ` · beat ${beat.beat}/${beat.beats}`;
  return loc === "pt-BR"
    ? `Cert ${certDone}/${certTotal} · Estágio ${s.current.index}/${n} · ${s.currentRequiredDone}/${s.currentRequiredTotal} obrigatórios${beatBit} · ${board}`
    : `Cert ${certDone}/${certTotal} · Stage ${s.current.index}/${n} · ${s.currentRequiredDone}/${s.currentRequiredTotal} required${beatBit} · ${board}`;
}

/** Next incomplete lab-path step for the current stage, or null if done/none. */
export function nextLabPathStep(completed: string[], fromId?: string | null): string | null {
  // Lab path is post-cert only — cert capsules must not jump to alu-or
  const certDone = CERTIFICATION_CAPSULE_IDS.every((id) => completed.includes(id));
  if (!certDone) return null;
  const done = new Set(completed);
  // Prefer the stage that owns the just-cleared mission so lab stories finish
  // even when requiredIds already advanced currentStage (e.g. RV build before explain).
  const owner = fromId
    ? CURRICULUM_STAGES.find((s) => s.labPath.includes(fromId))
    : null;
  if (owner?.labPath?.length && fromId) {
    const i = owner.labPath.indexOf(fromId);
    for (let j = i + 1; j < owner.labPath.length; j++) {
      const id = owner.labPath[j]!;
      if (!done.has(id)) return id;
    }
    // If an earlier stage is still open (e.g. just finished cert's rv32i-sum),
    // do not leap from a later lab owner into pipeline.
    const cur = currentStage(completed);
    if (cur?.labPath?.length && cur.index < owner.index) {
      return cur.labPath.find((id) => !done.has(id)) ?? null;
    }
    // Finished this stage's lab story — hand off to the next stage's first open lab step
    const nxt = CURRICULUM_STAGES.find((s) => s.index === owner.index + 1);
    if (nxt?.labPath?.length) {
      const step = nxt.labPath.find((id) => !done.has(id));
      if (step) return step;
    }
    return null;
  }
  const st = currentStage(completed);
  if (!st?.labPath?.length) return null;
  return st.labPath.find((id) => !done.has(id)) ?? null;
}

/** First lab-path step of a stage (for handoff after clearing previous). */
export function firstLabPathStep(stage: CurriculumStage | null | undefined): string | null {
  return stage?.labPath?.[0] ?? null;
}
