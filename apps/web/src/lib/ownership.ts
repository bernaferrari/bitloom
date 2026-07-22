/**
 * Living pocket computer — modules move through ownership states.
 * Borrowed reference implementations keep the world running.
 */

export type ModuleState =
  | "borrowed"
  | "observed"
  | "understood"
  | "repaired"
  | "authored"
  | "proven"
  | "optimized";

export const MODULE_STATES: { id: ModuleState; title: string; blurb: string }[] = [
  { id: "borrowed", title: "Borrowed", blurb: "Trusted reference implementation." },
  { id: "observed", title: "Observed", blurb: "You’ve watched representative behavior." },
  { id: "understood", title: "Understood", blurb: "You can predict important cases." },
  { id: "repaired", title: "Repaired", blurb: "You fixed an unfamiliar defect." },
  { id: "authored", title: "Authored", blurb: "You built an implementation." },
  { id: "proven", title: "Proven", blurb: "Tests and properties hold." },
  { id: "optimized", title: "Optimized", blurb: "Meets a chosen constraint target." },
];

export type PocketModule = {
  id: string;
  title: string;
  blurb: string;
  gate: 1 | 2 | 3;
  /** Capsule ids that advance ownership. */
  unlocksVia: string[];
};

export const POCKET_MODULES: PocketModule[] = [
  {
    id: "input_ctrl",
    title: "Input controller",
    blurb: "Buttons and digital levels into the machine.",
    gate: 1,
    unlocksVia: ["sf.blink"],
  },
  {
    id: "display_ctrl",
    title: "Display controller",
    blurb: "Lights and simple pixel contracts.",
    gate: 1,
    unlocksVia: ["sf.blink", "sf.and"],
  },
  {
    id: "alu_bit",
    title: "1-bit ALU slice",
    blurb: "Sum and carry — arithmetic begins.",
    gate: 1,
    unlocksVia: ["sf.half-add"],
  },
  {
    id: "logic_fabric",
    title: "Logic fabric",
    blurb: "Reusable Boolean structure and code blocks.",
    gate: 1,
    unlocksVia: ["sf.and", "sf.code-and", "sf.or-static", "sf.cmos-inv", "sf.cmos-nand"],
  },
  {
    id: "timer",
    title: "Timer",
    blurb: "Timebase for animations and deadlines.",
    gate: 2,
    unlocksVia: ["sf.gate1-boss", "sf.half-add"],
  },
  {
    id: "cpu_core",
    title: "Processor",
    blurb: "Instruction-driven control of the pocket world.",
    gate: 2,
    unlocksVia: ["sf.half-add", "sf.code-and", "sf.gate1-boss"],
  },
  {
    id: "cache",
    title: "Cache",
    blurb: "Local warehouse for memory streams.",
    gate: 2,
    unlocksVia: ["sf.gate1-boss"],
  },
  {
    id: "mmu",
    title: "MMU",
    blurb: "Virtual addresses, real storage.",
    gate: 3,
    unlocksVia: [],
  },
];

export type OwnershipState = {
  modules: Record<string, ModuleState>;
};

const KEY = "circuit-foundry.ownership.v1";

export function defaultOwnership(): OwnershipState {
  const modules: Record<string, ModuleState> = {};
  for (const m of POCKET_MODULES) modules[m.id] = "borrowed";
  return { modules };
}

export function loadOwnership(): OwnershipState {
  if (typeof localStorage === "undefined") return defaultOwnership();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultOwnership();
    const p = JSON.parse(raw) as OwnershipState;
    const base = defaultOwnership();
    return { modules: { ...base.modules, ...(p.modules ?? {}) } };
  } catch {
    return defaultOwnership();
  }
}

export function saveOwnership(s: OwnershipState): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
}

const RANK: ModuleState[] = [
  "borrowed",
  "observed",
  "understood",
  "repaired",
  "authored",
  "proven",
  "optimized",
];

export function advanceModule(
  state: OwnershipState,
  moduleId: string,
  atLeast: ModuleState,
): OwnershipState {
  const cur = state.modules[moduleId] ?? "borrowed";
  if (RANK.indexOf(atLeast) <= RANK.indexOf(cur)) return state;
  const next = { modules: { ...state.modules, [moduleId]: atLeast } };
  saveOwnership(next);
  return next;
}

/** After a capsule completes, bump related pocket modules. */
export function applyCapsuleToOwnership(
  state: OwnershipState,
  capsuleId: string,
  opts?: { hadPrediction?: boolean; staticOk?: boolean },
): OwnershipState {
  let s = state;
  for (const m of POCKET_MODULES) {
    if (!m.unlocksVia.includes(capsuleId)) continue;
    s = advanceModule(s, m.id, "observed");
    if (opts?.hadPrediction) s = advanceModule(s, m.id, "understood");
    s = advanceModule(s, m.id, "authored");
    if (opts?.staticOk) s = advanceModule(s, m.id, "proven");
  }
  return s;
}

export function ownershipFrontier(state: OwnershipState): {
  borrowed: number;
  owned: number;
  total: number;
} {
  let borrowed = 0;
  let owned = 0;
  for (const m of POCKET_MODULES) {
    const st = state.modules[m.id] ?? "borrowed";
    if (st === "borrowed" || st === "observed") borrowed++;
    if (RANK.indexOf(st) >= RANK.indexOf("authored")) owned++;
  }
  return { borrowed, owned, total: POCKET_MODULES.length };
}


/** Board seeds when dropping a pocket module onto the SoC sheet. */
export function pocketModuleSeed(moduleId: string): {
  typeId: string;
  label: string;
  code?: string;
} | null {
  switch (moduleId) {
    case "input_ctrl":
      return { typeId: "C-INPUT", label: "BTN" };
    case "display_ctrl":
      return { typeId: "C-LED", label: "PIX" };
    case "alu_bit":
      return { typeId: "C-CODE", label: "ALU1", code: "sum = a ^ b\ncarry = a & b\n" };
    case "logic_fabric":
      return { typeId: "C-CODE", label: "LOGIC", code: "y = a and b\n" };
    case "timer":
      return { typeId: "C-CLOCK", label: "TICK" };
    case "cpu_core":
      return { typeId: "C-NOTE", label: "CORE (place RV32I factory)" };
    case "cache":
      return { typeId: "C-REGISTER", label: "LINE" };
    default:
      return null;
  }
}
