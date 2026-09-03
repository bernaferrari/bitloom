import { PLAY_FIRST_LIGHT_MISSION_ID } from "./playOnboarding";

/**
 * When the Lab Coach dock may appear — keep first-hour canvas calm (Steam 90% hygiene).
 */

/** Missions that earn a dock even early (domain intro tools). */
const EARLY_DOCK_ALLOW = new Set([
  "sf.cmos-inv",
  "sf.cmos-nand",
  "sf.kmap2",
  "sf.setup-hold",
  "sf.setup-live",
  "sf.reg-hold",
  "sf.handshake",
  "sf.pipe-hazard",
  "sf.rv-decode",
  "sf.cache-hit",
  "sf.fsm-toggle",
  "sf.fsm-door",
  "sf.seq-10",
  "sf.traffic",
  "sf.gray2",
  "sf.counter2",
  "sf.meta-sync",
  "sf.pla-sop",
  "sf.timing-delay",
  "sf.voltage",
  "sf.cla-idea",
  "sf.mutex-light",
  "sf.dec24",
  "sf.pri-enc",
  "sf.sr-nor",
  "sf.jk-ff",
  "sf.rom-lut",
  "sf.ring3",
  "sf.uart-shift",
  "sf.fp-order",
  "sf.cpi-reflect",
  "sf.x86-micro",
  "sf.path-synth",
  "sf.rv-explain",
  "sf.datapath1",
  "sf.or-static",
  "sf.cmp-gt",
  "sf.cmp-eq",
  "sf.add2",
  "sf.full-add",
  "sf.half-add",
  "sf.regfile2",
  "sf.gate1-boss",
  "sf.alu-w4",
  "sf.alu-bit",
  "sf.alu-or",
  "sf.mem-bit",
  "sf.shift2",
  "sf.branch-pc",
  "sf.code-and",
  "sf.add-w4",
  "sf.cla-idea",
  "sf.reg-w4",
  "sf.edge-rise",
  "sf.shift-reg",
  "sf.counter4",
  "sf.alu-w8",
  "sf.rv32i-sum",
  "sf.rv32i-build",
]);

/** After this many clears, dock is free for any matching coach (standard path). */
export const LAB_COACH_OPEN_AFTER_CLEARS = 5;

/** Gentle: more coach earlier. Hardline: earn the dock. */
export function labCoachOpenAfterClears(
  difficulty?: "gentle" | "standard" | "hardline" | null,
): number {
  if (difficulty === "gentle") return 3;
  if (difficulty === "hardline") return 8;
  return LAB_COACH_OPEN_AFTER_CLEARS;
}

export function labCoachDockAllowed(
  missionId: string | null | undefined,
  completedCount: number,
  difficulty?: "gentle" | "standard" | "hardline" | null,
): boolean {
  if (!missionId) return false;
  if (completedCount >= labCoachOpenAfterClears(difficulty)) return true;
  if (EARLY_DOCK_ALLOW.has(missionId)) return true;
  // width / RV / heavy arch still mid-spine
  if (/w4|w8|rv32|datapath|alu-w|reg-w|branch-pc/i.test(missionId)) return true;
  return false;
}

export type PrimaryNextKind =
  "open_quest" | "predict" | "place_or_seed" | "test_structure" | "next_mission";

export type PrimaryNextAction = {
  id: PrimaryNextKind | string;
  label: string;
  detail: string;
  /** Stable verb for UI handlers / analytics */
  verb: "open_quest" | "focus_predict" | "arm_build" | "run_check" | "advance";
};

function primaryBuildAction(
  recommendedType?: string | null,
  missionId?: string | null,
): PrimaryNextAction {
  if (missionId === PLAY_FIRST_LIGHT_MISSION_ID) {
    return {
      id: "place_or_seed",
      label: "Wire A to Y",
      detail: "Connect A directly to Y, then run the machine.",
      verb: "arm_build",
    };
  }
  const part = recommendedType?.replace(/^C-/, "");
  return {
    id: "place_or_seed",
    label: part ? `Place ${part}` : "Wire the bridge",
    detail: part ? `Place ${part} between A and Y.` : "Connect A through the taught gate to Y.",
    verb: "arm_build",
  };
}

export function primaryNextVerb(id: string): PrimaryNextAction["verb"] {
  if (id === "open_quest") return "open_quest";
  if (id === "predict") return "focus_predict";
  if (id === "place_or_seed") return "arm_build";
  if (id === "test_structure") return "run_check";
  return "advance";
}

/**
 * One Steam-friendly next action for the HUD (not a wall of CTAs).
 */
export function primaryNextAction(opts: {
  onboardDone: string[];
  onboardDismissed?: boolean;
  missionId?: string | null | undefined;
  missionTitle?: string | null | undefined;
  needsPredict?: boolean;
  predictionLocked?: boolean;
  hasComponents?: boolean;
  /** False while a mission-specific structural prerequisite is still missing. */
  structureReady?: boolean;
  /** Mission-recommended part, used to keep the build step concrete. */
  recommendedType?: string | null;
}): PrimaryNextAction | null {
  if (opts.onboardDismissed) {
    // still guide predict if needed
    if (opts.needsPredict && !opts.predictionLocked) {
      return {
        id: "predict",
        label: "Predict Y",
        detail: "Lock your guess before Test structure.",
        verb: "focus_predict",
      };
    }
    if (opts.structureReady === false)
      return primaryBuildAction(opts.recommendedType, opts.missionId);
    return null;
  }
  const done = new Set(opts.onboardDone || []);
  const order = [
    "open_quest",
    "predict",
    "place_or_seed",
    "test_structure",
    "next_mission",
  ] as const;
  for (const id of order) {
    // First-light structure owns this step until the gate and both nets exist,
    // even if an older onboarding checklist already marked placement complete.
    if (id === "place_or_seed" && opts.structureReady === false) {
      return primaryBuildAction(opts.recommendedType, opts.missionId);
    }
    if (done.has(id)) continue;
    if (id === "open_quest") {
      return {
        id,
        label: "Open Mission",
        detail: "Mission brief is in the right rail.",
        verb: "open_quest",
      };
    }
    if (id === "predict") {
      if (opts.needsPredict === false) continue;
      return {
        id,
        label: "Predict first",
        detail: "Commit Y, then verify — MIT style.",
        verb: "focus_predict",
      };
    }
    if (id === "place_or_seed") {
      if (opts.hasComponents) continue;
      return {
        id,
        label: "Build the bridge",
        detail: "Place parts or use the seed I/O.",
        verb: "arm_build",
      };
    }
    if (id === "test_structure") {
      if (opts.structureReady === false) continue;
      return {
        id,
        label: "Test structure",
        detail: opts.missionTitle
          ? `Check ${opts.missionTitle} against the table.`
          : "Run the truth table under budget.",
        verb: "run_check",
      };
    }
    if (id === "next_mission") {
      return {
        id,
        label: "Advance",
        detail: "Clear this beat, then take the next capsule.",
        verb: "advance",
      };
    }
  }
  return null;
}

export type LabCoachTabId =
  | "seq"
  | "pipe"
  | "fsm"
  | "cache"
  | "bits"
  | "kmap"
  | "cmos"
  | "rv"
  | "hs"
  | "gray"
  | "meta"
  | "maj"
  | "delay"
  | "volt"
  | "cla"
  | "mutex"
  | "pri"
  | "sr"
  | "rom"
  | "ring"
  | "fp"
  | "cpi"
  | "isa"
  | "mux"
  | "add"
  | "rf"
  | "alu"
  | "mem"
  | "shl"
  | "npc"
  | "hdl"
  | "rip"
  | "edge"
  | "cnt"
  | "dp"
  | "su"
  | "run"
  | "syn"
  | "nand";

/** Prefer the coach that matches the mission domain (Steam: one teaching face). */
export function preferredLabCoachTab(missionId: string | null | undefined): LabCoachTabId | null {
  if (!missionId) return null;
  const id = missionId;
  if (/rv32i-build|datapath1|single-cycle/i.test(id)) return "dp";
  if (/path-synth/i.test(id)) return "syn";
  if (/x86|micro-?op|cisc|rv-explain/i.test(id)) return "isa";
  if (/rv32i-sum|core.?lab/i.test(id)) return "run";
  if (/cpi-reflect/i.test(id)) return "cpi";
  if (/fp-order|float|ieee|nan/i.test(id)) return "fp";
  if (/^sf\.shift2$|shift2/i.test(id) && !/uart|ring|shift-reg/i.test(id)) return "shl";
  if (/ring|uart-shift|shift-reg/i.test(id)) return "ring";
  if (/rom|lut/i.test(id)) return "rom";
  if (/sr-?nor|jk-?ff|latch/i.test(id)) return "sr";
  if (/pri-enc|priority|arbiter/i.test(id)) return "pri";
  if (/mutex|one-?hot|dec24/i.test(id)) return "mutex";
  if (/cla|lookahead/i.test(id)) return "cla";
  if (id === "sf.voltage") return "volt";
  if (/setup-live|setup-hold|capture.?window/i.test(id)) return "su";
  if (/timing-delay|contam|prop.?delay/i.test(id)) return "delay";
  if (/pla|majority/i.test(id)) return "maj";
  if (/meta|sync|metastab/i.test(id)) return "meta";
  if (/cmos-nand/i.test(id)) return "nand";
  if (/cmos|fet/i.test(id)) return "cmos";
  if (/mux21/i.test(id)) return "mux";
  if (/add-w4|ripple/i.test(id)) return "rip";
  if (/half-?add|full-?add|add2|cmp-eq|cmp-gt/i.test(id) && !/cla|w4|w8|alu/i.test(id))
    return "add";
  if (/or-static/i.test(id)) return "bits";
  if (/kmap|pla|sop|bool/i.test(id) && !/alu|add|xor/i.test(id)) return "kmap";
  if (/counter2|counter4|up-count/i.test(id) && !/gray/i.test(id)) return "cnt";
  if (/gray/i.test(id)) return "gray";
  if (/handshake|ready|valid|skid/i.test(id)) return "hs";
  if (/code-and|hdl|c-code/i.test(id)) return "hdl";
  if (/branch-pc|next-pc/i.test(id)) return "npc";
  if (/rv32i-build|datapath1/i.test(id)) return "dp";
  if (/rv32i-sum/i.test(id)) return "run";
  if (/rv|decode/i.test(id) && !/rv-explain|rv32i-sum/i.test(id)) return "rv";
  if (/pipe-hazard|pipe/i.test(id) && !/cpi/i.test(id)) return "pipe";
  if (/mem-bit/i.test(id)) return "mem";
  if (/cache/i.test(id)) return "cache";
  if (/fsm|seq-10|door/i.test(id) && !/mutex|toggle/i.test(id)) return "fsm";
  if (/toggle/i.test(id)) return "sr";
  if (/traffic/i.test(id)) return "mutex";
  if (/regfile|reg-w4/i.test(id)) return "rf";
  if (/edge-rise|rise.?detect/i.test(id)) return "edge";
  if (/setup-live|setup-hold/i.test(id)) return "su";
  if (/setup|hold|shift|reg-hold|edge|timing/i.test(id)) return "seq";
  if (/gate1-boss|cmos-nand|nand/i.test(id)) return "nand";
  if (/alu-?or|alu-?bit|alu-w/i.test(id)) return "alu";
  if (/w4|w8|add-w|bits|twos|sign|gray/i.test(id)) return "bits";
  return null;
}

/** Collapsed dock shows one teaching face (Steam calm). Expand reveals the rest. */
export const LAB_COACH_TAB_CAP = 1;

/**
 * Active tab first, then mission-preferred, then stable order — cap for calm chrome.
 */

/** Coarse teaching domains — Steam expanded dock shows one domain strip, not 30 chips. */
export type LabCoachDomain = "bool" | "seq" | "arith" | "path" | "mem" | "hdl" | "abs";

export function labCoachDomain(id: string): LabCoachDomain {
  switch (id as LabCoachTabId) {
    case "kmap":
    case "maj":
    case "nand":
    case "mux":
    case "bits":
    case "pri":
    case "mutex":
      return "bool";
    case "seq":
    case "fsm":
    case "sr":
    case "edge":
    case "cnt":
    case "gray":
    case "ring":
    case "su":
    case "meta":
    case "delay":
      return "seq";
    case "add":
    case "alu":
    case "rip":
    case "cla":
    case "shl":
    case "fp":
      return "arith";
    case "pipe":
    case "cpi":
    case "dp":
    case "npc":
    case "rv":
    case "isa":
    case "run":
    case "syn":
    case "hs":
      return "path";
    case "cache":
    case "rom":
    case "rf":
    case "mem":
      return "mem";
    case "hdl":
      return "hdl";
    case "cmos":
    case "volt":
      return "abs";
    default:
      return "bool";
  }
}

export const LAB_COACH_DOMAIN_LABEL: Record<LabCoachDomain, string> = {
  bool: "Bool",
  seq: "Seq",
  arith: "Arith",
  path: "Path",
  mem: "Mem",
  hdl: "HDL",
  abs: "Abs",
};

/** Expanded dock: preferred domain first; still full list inside domain via tabs. */
export function filterLabCoachTabsByDomain<T extends { id: string }>(
  tabs: T[],
  domain: LabCoachDomain | null | undefined,
): T[] {
  if (!domain || !tabs.length) return tabs;
  const hit = tabs.filter((t) => labCoachDomain(t.id) === domain);
  return hit.length ? hit : tabs;
}

export function orderLabCoachTabs<T extends { id: string }>(opts: {
  tabs: T[];
  activeId?: string | null;
  missionId?: string | null;
  expanded?: boolean;
  cap?: number;
}): T[] {
  const tabs = opts.tabs.slice();
  if (!tabs.length) return tabs;
  const pref = preferredLabCoachTab(opts.missionId);
  const score = (id: string) => {
    if (id === opts.activeId) return 0;
    if (pref && id === pref) return 1;
    return 10;
  };
  tabs.sort((a, b) => score(a.id) - score(b.id) || a.id.localeCompare(b.id));
  if (opts.expanded) return tabs;
  // Collapsed: single face — active selection wins, else mission preferred, else first
  const cap = Math.max(1, opts.cap ?? LAB_COACH_TAB_CAP);
  if (cap === 1) {
    if (opts.activeId) {
      const active = tabs.find((t) => t.id === opts.activeId);
      if (active) return [active];
    }
    if (pref) {
      const p = tabs.find((t) => t.id === pref);
      if (p) return [p];
    }
    return tabs.slice(0, 1);
  }
  return tabs.slice(0, cap);
}
