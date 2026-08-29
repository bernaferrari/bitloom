/**
 * shapez2-style campaign shape:
 * 1) Generic Certification (shared early tutorial)
 * 2) Choose an architecture path + difficulty
 *
 * Paths re-use ISA lab skins and gate further foundry capsules.
 */

import type { IsaFamilyId } from "./isaLab";
import { ISA_FAMILIES } from "./isaLab";
import { examPassed } from "./examGate";
import { stageUnlockedCapsuleIds } from "./curriculumStages";

/** Ordered certification capsule ids (must exist in SIGNAL_FOUNDRY). */
export const CERTIFICATION_CAPSULE_IDS = [
  "sf.blink",
  "sf.and",
  "sf.mux21",
  "sf.half-add",
  "sf.full-add",
  "sf.cmp-eq",
  "sf.code-and",
  "sf.cmos-inv",
  "sf.or-static",
  "sf.voltage",
  "sf.fsm-door",
  "sf.fsm-toggle",
  "sf.shift-reg",
  "sf.gate1-boss",
  "sf.reg-hold",
  "sf.timing-delay",
  "sf.rv32i-sum",
] as const;

export type CertificationId = (typeof CERTIFICATION_CAPSULE_IDS)[number];

export type PathDifficulty = "gentle" | "standard" | "hardline";

export type ArchitecturePathId = IsaFamilyId | "logic_only";

export type ArchitecturePath = {
  id: ArchitecturePathId;
  title: string;
  short: string;
  blurb: string;
  /** Relative hardness after certification (1 easy … 5 brutal). */
  hardness: number;
  /** Optional ISA family when this is a CPU path. */
  isaId?: IsaFamilyId;
  /** Capsule ids unlocked after picking this path (beyond cert). */
  unlockCapsuleIds: string[];
  topics: string[];
};

export const PATH_DIFFICULTIES: {
  id: PathDifficulty;
  title: string;
  blurb: string;
  /** Multiplier on path hardness for UI + future mission filters. */
  factor: number;
}[] = [
  {
    id: "gentle",
    title: "Gentle",
    blurb:
      "More hints, living scaffolds stay on, no timed pressure. Living Device demand still teaches growth.",
    factor: 0.75,
  },
  {
    id: "standard",
    title: "Standard",
    blurb:
      "Balanced foundry pace — predict, build, certify; Make Chip when slices hold on Living Device.",
    factor: 1,
  },
  {
    id: "hardline",
    title: "Hardline",
    blurb:
      "Blueprint-first, thinner hints, tighter truth tables. Demand Dial still exposes bottlenecks on Living Device.",
    factor: 1.35,
  },
];

export const ARCHITECTURE_PATHS: ArchitecturePath[] = [
  {
    id: "logic_only",
    title: "Logic craft",
    short: "Gates",
    blurb:
      "Stay in Boolean + HDL without committing to a CPU ISA yet. Living Device + Make Chip still scale.",
    hardness: 1,
    unlockCapsuleIds: [
      "sf.alu-bit",
      "sf.setup-hold",
      "sf.two-ff",
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.stall-tax",
      "sf.cpi-reflect",
      "sf.rom-lut",
      "sf.counter2",
      "sf.seq-10",
      "sf.traffic",
      "sf.edge-rise",
      "sf.cmp-gt",
      "sf.setup-live",
      "sf.pri-enc",
      "sf.sr-nor",
      "sf.jk-ff",
      "sf.dec24",
      "sf.ring3",
      "sf.cla-idea",
      "sf.add2",
      "sf.mem-bit",
      "sf.path-synth",
      "sf.counter4",
      "sf.alu-or",
      "sf.or-cover",
      "sf.tag-hit",
      "sf.cache-hit",
      "sf.wb-mux",
      "sf.datapath1",
      "sf.branch-pc",
      "sf.mem-bit",
      "sf.regfile2",
      "sf.mutex-light",
      "sf.fp-order",
      "sf.uart-shift",
      "sf.kmap2",
      "sf.meta-sync",
      "sf.gray2",
      "sf.pla-sop",
      "sf.pri-enc",
      "sf.dec24",
      "sf.rom-lut",
      "sf.cmp-gt",
      "sf.fp-order",
      "sf.shift2",
      "sf.ready-valid",
      "sf.handshake",
      "sf.alu-bit",
      "sf.alu-w4",
      "sf.add2",
      "sf.add-w4",
      "sf.cla-idea",
      "sf.reg-w4",
      "sf.alu-w8",
      "sf.rv32i-build",
      "sf.rv-explain",
    ],
    topics: ["code blocks", "static transfer", "minimize"],
  },
  {
    id: "riscv",
    title: "RISC-V path",
    short: "RV32I",
    blurb: ISA_FAMILIES.find((f) => f.id === "riscv")!.blurb,
    hardness: 2,
    isaId: "riscv",
    unlockCapsuleIds: [
      "sf.alu-bit",
      "sf.setup-hold",
      "sf.two-ff",
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.stall-tax",
      "sf.cpi-reflect",
      "sf.rom-lut",
      "sf.counter2",
      "sf.seq-10",
      "sf.traffic",
      "sf.edge-rise",
      "sf.cmp-gt",
      "sf.setup-live",
      "sf.pri-enc",
      "sf.sr-nor",
      "sf.jk-ff",
      "sf.dec24",
      "sf.ring3",
      "sf.cla-idea",
      "sf.add2",
      "sf.mem-bit",
      "sf.path-synth",
      "sf.counter4",
      "sf.alu-or",
      "sf.or-cover",
      "sf.tag-hit",
      "sf.cache-hit",
      "sf.wb-mux",
      "sf.datapath1",
      "sf.branch-pc",
      "sf.mem-bit",
      "sf.regfile2",
      "sf.mutex-light",
      "sf.fp-order",
      "sf.uart-shift",
      "sf.kmap2",
      "sf.meta-sync",
      "sf.gray2",
      "sf.pla-sop",
      "sf.pri-enc",
      "sf.dec24",
      "sf.rom-lut",
      "sf.cmp-gt",
      "sf.fp-order",
      "sf.shift2",
      "sf.ready-valid",
      "sf.handshake",
      "sf.alu-bit",
      "sf.alu-w4",
      "sf.add2",
      "sf.add-w4",
      "sf.cla-idea",
      "sf.reg-w4",
      "sf.alu-w8",
      "sf.rv32i-build",
      "sf.rv-explain",
      "sf.rv-decode",
      "sf.rv32i-sum",
    ],
    topics: ISA_FAMILIES.find((f) => f.id === "riscv")!.topics,
  },
  {
    id: "lc3",
    title: "LC-3 path",
    short: "LC-3",
    blurb: "Tiny complete computer — gentler arch story after cert. Same Living Device fabric.",
    hardness: 2,
    isaId: "lc3",
    unlockCapsuleIds: [
      "sf.alu-bit",
      "sf.setup-hold",
      "sf.two-ff",
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.stall-tax",
      "sf.cpi-reflect",
      "sf.rom-lut",
      "sf.counter2",
      "sf.seq-10",
      "sf.traffic",
      "sf.edge-rise",
      "sf.cmp-gt",
      "sf.setup-live",
      "sf.pri-enc",
      "sf.sr-nor",
      "sf.jk-ff",
      "sf.dec24",
      "sf.ring3",
      "sf.cla-idea",
      "sf.add2",
      "sf.mem-bit",
      "sf.path-synth",
      "sf.counter4",
      "sf.alu-or",
      "sf.or-cover",
      "sf.tag-hit",
      "sf.cache-hit",
      "sf.wb-mux",
      "sf.datapath1",
      "sf.branch-pc",
      "sf.mem-bit",
      "sf.regfile2",
      "sf.mutex-light",
      "sf.fp-order",
      "sf.uart-shift",
      "sf.kmap2",
      "sf.meta-sync",
      "sf.gray2",
      "sf.pla-sop",
      "sf.pri-enc",
      "sf.dec24",
      "sf.rom-lut",
      "sf.cmp-gt",
      "sf.fp-order",
      "sf.shift2",
      "sf.ready-valid",
      "sf.handshake",
      "sf.alu-bit",
      "sf.alu-w4",
      "sf.add2",
      "sf.add-w4",
      "sf.cla-idea",
      "sf.reg-w4",
      "sf.alu-w8",
      "sf.rv32i-build",
      "sf.rv-explain",
    ],
    topics: ISA_FAMILIES.find((f) => f.id === "lc3")!.topics,
  },
  {
    id: "arm",
    title: "ARM path",
    short: "AArch",
    blurb: ISA_FAMILIES.find((f) => f.id === "arm")!.blurb,
    hardness: 3,
    isaId: "arm",
    unlockCapsuleIds: [
      "sf.alu-bit",
      "sf.setup-hold",
      "sf.two-ff",
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.stall-tax",
      "sf.cpi-reflect",
      "sf.rom-lut",
      "sf.counter2",
      "sf.seq-10",
      "sf.traffic",
      "sf.edge-rise",
      "sf.cmp-gt",
      "sf.setup-live",
      "sf.pri-enc",
      "sf.sr-nor",
      "sf.jk-ff",
      "sf.dec24",
      "sf.ring3",
      "sf.cla-idea",
      "sf.add2",
      "sf.mem-bit",
      "sf.path-synth",
      "sf.counter4",
      "sf.alu-or",
      "sf.or-cover",
      "sf.tag-hit",
      "sf.cache-hit",
      "sf.wb-mux",
      "sf.datapath1",
      "sf.branch-pc",
      "sf.mem-bit",
      "sf.regfile2",
      "sf.mutex-light",
      "sf.fp-order",
      "sf.uart-shift",
      "sf.kmap2",
      "sf.meta-sync",
      "sf.gray2",
      "sf.pla-sop",
      "sf.pri-enc",
      "sf.dec24",
      "sf.rom-lut",
      "sf.cmp-gt",
      "sf.fp-order",
      "sf.shift2",
      "sf.ready-valid",
      "sf.handshake",
      "sf.alu-bit",
      "sf.alu-w4",
      "sf.add2",
      "sf.add-w4",
      "sf.cla-idea",
      "sf.reg-w4",
      "sf.alu-w8",
      "sf.rv32i-build",
      "sf.rv-explain",
      "sf.rv-decode",
    ],
    topics: ISA_FAMILIES.find((f) => f.id === "arm")!.topics,
  },
  {
    id: "beta",
    title: "Beta path",
    short: "Beta",
    blurb: ISA_FAMILIES.find((f) => f.id === "beta")!.blurb,
    hardness: 3,
    isaId: "beta",
    unlockCapsuleIds: [
      "sf.alu-bit",
      "sf.setup-hold",
      "sf.two-ff",
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.stall-tax",
      "sf.cpi-reflect",
      "sf.rom-lut",
      "sf.counter2",
      "sf.seq-10",
      "sf.traffic",
      "sf.edge-rise",
      "sf.cmp-gt",
      "sf.setup-live",
      "sf.pri-enc",
      "sf.sr-nor",
      "sf.jk-ff",
      "sf.dec24",
      "sf.ring3",
      "sf.cla-idea",
      "sf.add2",
      "sf.mem-bit",
      "sf.path-synth",
      "sf.counter4",
      "sf.alu-or",
      "sf.or-cover",
      "sf.tag-hit",
      "sf.cache-hit",
      "sf.wb-mux",
      "sf.datapath1",
      "sf.branch-pc",
      "sf.mem-bit",
      "sf.regfile2",
      "sf.mutex-light",
      "sf.fp-order",
      "sf.uart-shift",
      "sf.kmap2",
      "sf.meta-sync",
      "sf.gray2",
      "sf.pla-sop",
      "sf.pri-enc",
      "sf.dec24",
      "sf.rom-lut",
      "sf.cmp-gt",
      "sf.fp-order",
      "sf.shift2",
      "sf.ready-valid",
      "sf.handshake",
      "sf.alu-bit",
      "sf.alu-w4",
      "sf.add2",
      "sf.add-w4",
      "sf.cla-idea",
      "sf.reg-w4",
      "sf.alu-w8",
      "sf.rv32i-build",
      "sf.rv-explain",
      "sf.rv-decode",
    ],
    topics: ISA_FAMILIES.find((f) => f.id === "beta")!.topics,
  },
  {
    id: "x86",
    title: "x86 path",
    short: "x86",
    blurb:
      "Harder decode story — variable-length, micro-ops mindset. Factory demand still forces clean seals on Living Device.",
    hardness: 4,
    isaId: "x86",
    unlockCapsuleIds: [
      "sf.alu-bit",
      "sf.setup-hold",
      "sf.two-ff",
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.stall-tax",
      "sf.cpi-reflect",
      "sf.rom-lut",
      "sf.counter2",
      "sf.seq-10",
      "sf.traffic",
      "sf.edge-rise",
      "sf.cmp-gt",
      "sf.setup-live",
      "sf.pri-enc",
      "sf.sr-nor",
      "sf.jk-ff",
      "sf.dec24",
      "sf.ring3",
      "sf.cla-idea",
      "sf.add2",
      "sf.mem-bit",
      "sf.path-synth",
      "sf.counter4",
      "sf.alu-or",
      "sf.or-cover",
      "sf.tag-hit",
      "sf.cache-hit",
      "sf.wb-mux",
      "sf.datapath1",
      "sf.branch-pc",
      "sf.mem-bit",
      "sf.regfile2",
      "sf.mutex-light",
      "sf.fp-order",
      "sf.uart-shift",
      "sf.kmap2",
      "sf.meta-sync",
      "sf.gray2",
      "sf.pla-sop",
      "sf.pri-enc",
      "sf.dec24",
      "sf.rom-lut",
      "sf.cmp-gt",
      "sf.fp-order",
      "sf.shift2",
      "sf.ready-valid",
      "sf.handshake",
      "sf.alu-bit",
      "sf.alu-w4",
      "sf.add2",
      "sf.add-w4",
      "sf.cla-idea",
      "sf.reg-w4",
      "sf.alu-w8",
      "sf.rv32i-build",
      "sf.rv-explain",
      "sf.x86-micro",
    ],
    topics: ISA_FAMILIES.find((f) => f.id === "x86")!.topics,
  },
];

export type CampaignProgress = {
  /** Completed capsule ids (mirrors mission progress). */
  completed: string[];
  activeId?: string;
  /** True once every certification capsule is done. */
  certificationComplete: boolean;
  /** Static Gate-1 floor (practice bank or boss capsule). */
  gate1StaticReady?: boolean;
  pathId?: ArchitecturePathId;
  difficulty?: PathDifficulty;
  /** When the player chose path+difficulty. */
  pathChosenAt?: number;
};

const KEY = "circuit-studio.campaign.v1";

export function pathById(id: ArchitecturePathId | null | undefined) {
  return ARCHITECTURE_PATHS.find((p) => p.id === id);
}

export function difficultyById(id: PathDifficulty | null | undefined) {
  return PATH_DIFFICULTIES.find((d) => d.id === id);
}

export function isCertificationCapsule(id: string): boolean {
  return (CERTIFICATION_CAPSULE_IDS as readonly string[]).includes(id);
}

export function certificationComplete(completed: string[]): boolean {
  return CERTIFICATION_CAPSULE_IDS.every((id) => completed.includes(id));
}

/** Full readiness badge: lab cert + held-out exam (not required to enter a path). */
export function fullCertificationReady(completed: string[]): boolean {
  return certificationComplete(completed) && examPassed();
}

export function certificationProgress(completed: string[]): {
  done: number;
  total: number;
  nextId?: string;
  complete: boolean;
} {
  const done = CERTIFICATION_CAPSULE_IDS.filter((id) => completed.includes(id)).length;
  const nextId = CERTIFICATION_CAPSULE_IDS.find((id) => !completed.includes(id));
  const progress: {
    done: number;
    total: number;
    nextId?: string;
    complete: boolean;
  } = {
    done,
    total: CERTIFICATION_CAPSULE_IDS.length,
    complete: done >= CERTIFICATION_CAPSULE_IDS.length,
  };
  if (nextId !== undefined) progress.nextId = nextId;
  return progress;
}

/** Next incomplete Gate-1 cert capsule in spine order. */
export function nextCertificationId(completed: string[]): string | undefined {
  return certificationProgress(completed).nextId;
}

/** Effective difficulty score for UI badges. */
export function pathChallengeScore(pathId: ArchitecturePathId, difficulty: PathDifficulty): number {
  const path = pathById(pathId);
  const diff = difficultyById(difficulty);
  if (!path || !diff) return 1;
  return Math.round(path.hardness * diff.factor * 10) / 10;
}

export function defaultCampaign(): CampaignProgress {
  return {
    completed: [],
    activeId: CERTIFICATION_CAPSULE_IDS[0],
    certificationComplete: false,
    gate1StaticReady: false,
  };
}

export function loadCampaign(): CampaignProgress {
  if (typeof localStorage === "undefined") return defaultCampaign();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultCampaign();
    const p = JSON.parse(raw) as CampaignProgress;
    const completed = Array.isArray(p.completed) ? p.completed.map(String) : [];
    const next: CampaignProgress = {
      completed,
      certificationComplete: !!p.certificationComplete || certificationComplete(completed),
      gate1StaticReady:
        !!p.gate1StaticReady ||
        completed.includes("sf.gate1-boss") ||
        completed.includes("sf.or-static"),
    };
    if (p.activeId !== undefined) next.activeId = p.activeId;
    if (p.pathId !== undefined) next.pathId = p.pathId;
    if (p.difficulty !== undefined) next.difficulty = p.difficulty;
    if (p.pathChosenAt !== undefined) next.pathChosenAt = p.pathChosenAt;
    return next;
  } catch {
    return defaultCampaign();
  }
}

export function saveCampaign(p: CampaignProgress): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(
    KEY,
    JSON.stringify({
      completed: [...new Set(p.completed)],
      activeId: p.activeId,
      certificationComplete: p.certificationComplete,
      gate1StaticReady: p.gate1StaticReady,
      pathId: p.pathId,
      difficulty: p.difficulty,
      pathChosenAt: p.pathChosenAt,
    }),
  );
}

/** Merge mission completion into campaign + recompute cert flag. */
export function syncCampaignFromMissions(completed: string[], activeId?: string): CampaignProgress {
  const prev = loadCampaign();
  const next: CampaignProgress = {
    ...prev,
    completed: [...new Set([...prev.completed, ...completed])],
  };
  const nextActive = activeId ?? prev.activeId;
  if (nextActive !== undefined) next.activeId = nextActive;
  next.certificationComplete = certificationComplete(next.completed);
  saveCampaign(next);
  return next;
}

export function chooseArchitecturePath(
  pathId: ArchitecturePathId,
  difficulty: PathDifficulty,
): CampaignProgress {
  const prev = loadCampaign();
  const next: CampaignProgress = {
    ...prev,
    certificationComplete: prev.certificationComplete || certificationComplete(prev.completed),
    pathId,
    difficulty,
    pathChosenAt: Date.now(),
  };
  if (!next.certificationComplete) {
    // Choosing early is allowed for blank labs, but mark incomplete.
    next.certificationComplete = false;
  }
  saveCampaign(next);
  return next;
}

/** Capsules available given campaign state. */
/** Change difficulty without re-picking architecture path (Steam soft-escape). */
export function setCampaignDifficulty(difficulty: PathDifficulty): CampaignProgress {
  const prev = loadCampaign();
  const next: CampaignProgress = {
    ...prev,
    difficulty,
  };
  saveCampaign(next);
  return next;
}

export function unlockedCapsuleIds(camp: CampaignProgress): Set<string> {
  const set = new Set<string>(CERTIFICATION_CAPSULE_IDS);
  // Always keep early gate1 extras that live on the cert track
  const gate1Extra = [
    "sf.code-and",
    "sf.or-static",
    "sf.cmos-inv",
    "sf.cmos-nand",
    "sf.voltage",
    "sf.fsm-door",
    "sf.gate1-boss",
    "sf.reg-hold",
    "sf.timing-delay",
  ];
  for (const id of gate1Extra) set.add(id);

  if (!camp.certificationComplete && !certificationComplete(camp.completed)) {
    return set;
  }

  // Path allowlist (null = logic_only opens full staged spine)
  let pathAllow: Set<string> | null = null;
  if (camp.pathId && camp.pathId !== "logic_only") {
    const path = pathById(camp.pathId);
    pathAllow = new Set(path?.unlockCapsuleIds ?? []);
  } else if (camp.pathId === "logic_only") {
    pathAllow = new Set(pathById("logic_only")?.unlockCapsuleIds ?? []);
  } else {
    // Cert done, path not chosen — stage graph alone (stage 1 open)
    pathAllow = null;
  }

  const staged = stageUnlockedCapsuleIds(camp.completed, pathAllow);
  for (const id of staged) set.add(id);

  return set;
}

export function needsPathChoice(camp: CampaignProgress): boolean {
  // After Gate-1 capsule spine is complete, player picks an architecture path.
  // Held-out exam remains a separate readiness badge (fullCertificationReady), not a softlock.
  const certDone = camp.certificationComplete || certificationComplete(camp.completed || []);
  return certDone && !camp.pathId;
}

/** Stronger gate: ready for architecture path with static evidence. */
export function readyForArchitecturePath(camp: CampaignProgress): boolean {
  // Static transfer floor tip only — exam is optional readiness badge
  const certDone = camp.certificationComplete || certificationComplete(camp.completed || []);
  const staticOk =
    !!camp.gate1StaticReady ||
    camp.completed.includes("sf.gate1-boss") ||
    camp.completed.includes("sf.or-static") ||
    camp.completed.includes("sf.voltage");
  return certDone && staticOk;
}

export function markGate1StaticReady(): CampaignProgress {
  const prev = loadCampaign();
  const next = { ...prev, gate1StaticReady: true };
  saveCampaign(next);
  return next;
}
