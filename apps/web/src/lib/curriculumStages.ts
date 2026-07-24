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
    blurb: "Mux, SOP/PLA, K-map, shifts — clean combinational thinking. Make Chip when a slice is reusable on Living Device.",
    narrative: "Lab 1 — From select to cover: build an ALU mux (XOR/OR), simplify with a K-map, implement majority as PLA/SOP, priority-encode requests, 2-to-4 decode one-hot lines, ROM/LUT truth table, 1-bit greater-than flag, IEEE float-order desk, then a mux shift. One story: control a function, then compress logic, then steer bits on Living Device. Wire the simplified OR cover on Living Device before the K-map desk.",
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
    ],
    requiredIds: ["sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop", "sf.pri-enc", "sf.dec24", "sf.rom-lut", "sf.cmp-gt", "sf.fp-order", "sf.shift2"],
  },
  {
    id: "sequential",
    index: 2,
    title: "Sequential & timing",
    blurb: "State, edges, counters, UART sample, timing contracts. Living Device still shows the clocks and lamps.",
    narrative: "Lab 2 — Time is a wire: 2-bit then 4-bit binary count, Gray (one-bit flips), one-hot ring rotate, rising-edge pulse on Living Device, traffic-phase decode on Living Device, one-hot SAFE check, Mealy 10-detector, NOR SR latch, JK universal FF, capture window, setup/hold contract, two-flop async sync, metastability desk, then sample serial bits into a shift chain. State machines earn the right to talk off-chip on Living Device.",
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
    ],
    requiredIds: ["sf.counter2", "sf.counter4", "sf.gray2", "sf.ring3", "sf.edge-rise", "sf.traffic", "sf.mutex-light", "sf.seq-10", "sf.sr-nor", "sf.jk-ff", "sf.setup-live", "sf.setup-hold", "sf.two-ff", "sf.meta-sync", "sf.uart-shift"],
  },
  {
    id: "width",
    index: 3,
    title: "N-bit datapath",
    blurb: "The same ideas at 4- and 8-bit width — stamp Make Chip slices, not new magic on Living Device.",
    narrative: "Lab 3 — Width is a parameter: one ALU bit-slice on Living Device, then 4-bit ALU, 2-bit ripple add, 4-bit add, CLA vs ripple desk, 4-slot regfile, then 8-bit ALU to prove the pattern scales. Stamp Make Chip bit-slices — more wires, same laws on Living Device.",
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
    ],
    requiredIds: ["sf.alu-bit", "sf.alu-w4", "sf.add2", "sf.add-w4", "sf.cla-idea", "sf.reg-w4", "sf.alu-w8"],
  },
  {
    id: "structure",
    index: 4,
    title: "Processor structure",
    blurb: "Single-cycle map, PC mux, regfile, handshakes, cache intuition. Seal blocks under Living Device demand.",
    narrative: "Lab 4 — Walk the single-cycle path: (1) wire the WB mux on Living Device, (2) map IF→ID→EX→MEM→WB on paper, (3) PC mux for branch/jump, (4) write-enable memory bit cell, (5) 2-port-ish regfile writeback, (6) cache tag-hit lamp, (7) hit/miss hierarchy desk, (8) ready/valid handshake so stalls are structural. Boss is the handshake — structure without flow control is a lie on Living Device.",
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
    ],
    requiredIds: ["sf.wb-mux", "sf.datapath1", "sf.branch-pc", "sf.mem-bit", "sf.regfile2", "sf.tag-hit", "sf.cache-hit", "sf.ready-valid", "sf.handshake"],
  },
  {
    id: "rv32i_build",
    index: 5,
    title: "Build RV32I slice",
    blurb: "Assemble a single-cycle RV datapath on the board — not only run Core lab. Same Living Device fabric.",
    narrative:
      "Lab 5 — Decode a slice of RV32I, assemble the single-cycle datapath scaffold, defend the control table in writing, contrast x86 decode cost, then sum what you built. Decode and assemble on Living Device, then defend the spine in writing — boss remains the living build; oral defense is required before pipeline. Sum run stays on the path (often already certified).",
    labPath: ["sf.rv-decode", "sf.rv32i-build", "sf.rv-explain", "sf.x86-micro", "sf.rv32i-sum"],
    bossId: "sf.rv32i-build",
    capsuleIds: ["sf.rv-decode", "sf.rv32i-build", "sf.rv-explain", "sf.x86-micro", "sf.rv32i-sum"],
    requiredIds: ["sf.rv-decode", "sf.rv32i-build", "sf.rv-explain", "sf.x86-micro"],
  },
  {
    id: "pipeline",
    index: 6,
    title: "Pipeline & systems",
    blurb: "Hazards, CPI, and what comes after a working single-cycle core. Factory pressure still rewards clean chips on Living Device.",
    narrative: "Lab 6 — Speed has a bill: wire forward, load-use stall, and stall-tax OR on Living Device, then name the hazard and CPI on paper, then synthesize path hazards with a short written defense. Performance is part of digital design — factory pressure still rewards clean chips on Living Device.",
    labPath: ["sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax", "sf.cpi-reflect", "sf.path-synth"],
    bossId: "sf.cpi-reflect",
    capsuleIds: ["sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax", "sf.cpi-reflect", "sf.path-synth"],
    requiredIds: ["sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax", "sf.cpi-reflect"],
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
  if (stage.requiredIds.length === 0) return true;
  const done = new Set(completed);
  return stage.requiredIds.every((id) => done.has(id));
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
  const label = current
    ? locale === "pt-BR"
      ? `Estágio ${current.index}/${n}: ${stageCopy(current.id, locale, current).title}`
      : `Stage ${current.index}/${n}: ${current.title}`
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
): { id: string; title: string }[] {
  const cur = currentStage(completed);
  if (!cur) return [];
  const done = new Set(completed);
  return cur.requiredIds
    .filter((id) => !done.has(id))
    .map((id) => ({ id, title: capsuleTitle(id, locale) }));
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
  return loc === "pt-BR"
    ? `Cert ${certDone}/${certTotal} · Estágio ${s.current.index}/${n} · ${s.currentRequiredDone}/${s.currentRequiredTotal} obrigatórios · ${board}`
    : `Cert ${certDone}/${certTotal} · Stage ${s.current.index}/${n} · ${s.currentRequiredDone}/${s.currentRequiredTotal} required · ${board}`;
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
