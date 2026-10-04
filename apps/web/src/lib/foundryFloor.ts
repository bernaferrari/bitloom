/**
 * Persistent Foundry Floor — Factorio/Shapez-style artifact that outlives a capsule.
 *
 * - Ghost best costs per mission (Shenzhen iterate loop)
 * - Module inventory from folds (hierarchy as relief valve)
 * - Factory score: area · delay · reuse · fanout · modules
 * - Hierarchy walls: late jobs demand folded subcircuits
 * - Gut shame: reopen last clear and see how dirty it was
 */

export type CostSnap = {
  gates: number;
  wires: number;
  area: number;
  delay: number;
  /** subcircuit instances on the board at clear */
  modules: number;
};

export type GhostBest = CostSnap & {
  at: string;
  clears: number;
};

export type FoundryModule = {
  id: string;
  name: string;
  /** blueprint or child circuit id */
  ref: string;
  kind: "blueprint" | "subcircuit";
  gates: number;
  createdAt: string;
  /** missions that contributed this module */
  fromMissionId?: string;
  uses: number;
};

export type FoundryFloorState = {
  v: 1;
  /** missionId → best cost */
  ghosts: Record<string, GhostBest>;
  modules: FoundryModule[];
  /** last clear for gut-shame reopen */
  lastClear?: {
    missionId: string;
    title: string;
    cost: CostSnap;
    underBudget: boolean;
    at: string;
  };
  /** lifetime stats */
  stats: {
    clears: number;
    folds: number;
    perfects: number;
    spaghettiClears: number;
  };
};

const KEY = "circuit-foundry.floor.v1";

export function emptyFoundryFloor(): FoundryFloorState {
  return {
    v: 1,
    ghosts: {},
    modules: [],
    stats: { clears: 0, folds: 0, perfects: 0, spaghettiClears: 0 },
  };
}

export function loadFoundryFloor(): FoundryFloorState {
  if (typeof localStorage === "undefined") return emptyFoundryFloor();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyFoundryFloor();
    const p = JSON.parse(raw) as FoundryFloorState;
    if (!p || p.v !== 1) return emptyFoundryFloor();
    return {
      ...emptyFoundryFloor(),
      ...p,
      ghosts: p.ghosts || {},
      modules: Array.isArray(p.modules) ? p.modules : [],
      stats: { ...emptyFoundryFloor().stats, ...(p.stats || {}) },
    };
  } catch {
    return emptyFoundryFloor();
  }
}

export function saveFoundryFloor(s: FoundryFloorState): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* quota */
  }
}

export function costScore(c: CostSnap): number {
  // lower is better — modules discount (reuse)
  return c.gates * 10 + c.wires * 3 + c.area * 4 + c.delay * 12 - c.modules * 8;
}

export function isBetterCost(a: CostSnap, b: CostSnap): boolean {
  return costScore(a) < costScore(b);
}

/** Spaghetti = many gates, no hierarchy. */
export function isSpaghetti(c: CostSnap, gateThreshold = 6): boolean {
  return c.gates >= gateThreshold && c.modules === 0;
}

export function recordGhostClear(
  state: FoundryFloorState,
  missionId: string,
  cost: CostSnap,
  meta?: { title?: string; underBudget?: boolean },
): FoundryFloorState {
  const prev = state.ghosts[missionId];
  const nextGhost: GhostBest =
    prev && !isBetterCost(cost, prev)
      ? { ...prev, clears: (prev.clears || 1) + 1 }
      : {
          ...cost,
          at: new Date().toISOString(),
          clears: (prev?.clears || 0) + 1,
        };
  const spaghetti = isSpaghetti(cost);
  return {
    ...state,
    ghosts: { ...state.ghosts, [missionId]: nextGhost },
    lastClear: {
      missionId,
      title: meta?.title || missionId,
      cost,
      underBudget: !!meta?.underBudget,
      at: new Date().toISOString(),
    },
    stats: {
      ...state.stats,
      clears: state.stats.clears + 1,
      perfects: state.stats.perfects + (meta?.underBudget ? 1 : 0),
      spaghettiClears: state.stats.spaghettiClears + (spaghetti ? 1 : 0),
    },
  };
}

export function registerFoldedModule(
  state: FoundryFloorState,
  mod: Omit<FoundryModule, "uses" | "createdAt" | "id"> & { id?: string },
): FoundryFloorState {
  const id = mod.id || `fm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const entry: FoundryModule = {
    id,
    name: mod.name,
    ref: mod.ref,
    kind: mod.kind,
    gates: mod.gates,
    createdAt: new Date().toISOString(),
    uses: 0,
  };
  if (mod.fromMissionId !== undefined) entry.fromMissionId = mod.fromMissionId;
  return {
    ...state,
    modules: [entry, ...state.modules].slice(0, 80),
    stats: { ...state.stats, folds: state.stats.folds + 1 },
  };
}

export function touchModuleUse(state: FoundryFloorState, ref: string): FoundryFloorState {
  return {
    ...state,
    modules: state.modules.map((m) =>
      m.ref === ref || m.id === ref ? { ...m, uses: m.uses + 1 } : m,
    ),
  };
}

export type FactoryScore = {
  /** 0..100 composite — higher is more "factory-like" */
  total: number;
  area: number;
  delay: number;
  reuse: number;
  hierarchy: number;
  clears: number;
  /** Demand Dial readiness from sealed inventory (0..100). */
  capacity: number;
  label: string;
  blurb: string;
};

export function scoreFactory(state: FoundryFloorState): FactoryScore {
  const ghosts = Object.values(state.ghosts);
  const avgGates =
    ghosts.length === 0 ? 0 : ghosts.reduce((s, g) => s + g.gates, 0) / ghosts.length;
  const avgDelay =
    ghosts.length === 0 ? 0 : ghosts.reduce((s, g) => s + g.delay, 0) / ghosts.length;
  const moduleUses = state.modules.reduce((s, m) => s + m.uses, 0);
  const reuse =
    state.modules.length === 0 ? 0 : Math.min(100, moduleUses * 12 + state.modules.length * 8);
  const hierarchy = Math.min(100, state.stats.folds * 15 + state.modules.length * 5);
  // lean boards score higher on area/delay axes
  const area = Math.max(0, Math.min(100, 100 - avgGates * 6));
  const delay = Math.max(0, Math.min(100, 100 - avgDelay * 10));
  const clears = Math.min(100, state.stats.clears * 3);
  // Capacity axis: sealed defs + uses map to Demand Dial stamp fantasy
  const capacity = Math.min(
    100,
    state.modules.length * 14 + moduleUses * 8 + state.stats.folds * 4,
  );
  const total = Math.round(
    area * 0.15 + delay * 0.1 + reuse * 0.28 + hierarchy * 0.22 + capacity * 0.15 + clears * 0.1,
  );
  let label = "Workbench";
  let blurb = "Clear jobs. Make Chip what repeats. Beat your ghost on Living Device.";
  if (total >= 75) {
    label = "Foundry";
    blurb =
      "Chips ship between jobs. Demand Dial can climb because inventory has width on Living Device.";
  } else if (total >= 45) {
    label = "Pilot shop";
    blurb = "You're sealing under pressure. Stamp copies so higher demand tiers can flow.";
  } else if (state.stats.spaghettiClears > state.stats.folds) {
    label = "Spaghetti lab";
    blurb = "It works — until width and timing walls arrive. Make Chip early on Living Device.";
  }
  return { total, area, delay, reuse, hierarchy, clears, capacity, label, blurb };
}

/**
 * Hierarchy walls — missions that refuse flat spaghetti.
 * requireModules: minimum C-SUBCIRCUIT count on the living board.
 * requireFoldedInventory: must have folded at least N modules ever (foundry progress).
 * maxFlatGates: if modules===0, gates above this fail with hierarchy coach.
 */
export type HierarchyWall = {
  missionId: string;
  requireModules?: number;
  requireFoldedInventory?: number;
  maxFlatGates?: number;
  /** Critical-path delay budget (boardCostSnap.delay). Forces cleaner topology. */
  maxDelay?: number;
  /** Area budget — width jobs shouldn't sprawl forever. */
  maxArea?: number;
  jobTitle: string;
  wallBlurb: string;
};

/** Late-spine / width / structure / sequential jobs that should force abstraction. */
export const HIERARCHY_WALLS: HierarchyWall[] = [
  {
    missionId: "sf.full-add",
    maxFlatGates: 14,
    maxDelay: 8,
    jobTitle: "Full-adder cell fab",
    wallBlurb:
      "If the board balloons past 14 gates flat, Make Chip the half-adder and stamp it on Living Device.",
  },
  {
    missionId: "sf.counter4",
    requireModules: 1,
    maxFlatGates: 12,
    maxDelay: 10,
    jobTitle: "Nibble counter line",
    wallBlurb:
      "A toggle cell sealed once with Make Chip beats four copy-pasted FF messes on Living Device.",
  },
  {
    missionId: "sf.counter2",
    requireModules: 1,
    maxFlatGates: 10,
    jobTitle: "Two-bit counter cell",
    wallBlurb: "Make Chip a toggle/FF slice before you widen the counter on Living Device.",
  },
  {
    missionId: "sf.mux-chain",
    maxFlatGates: 12,
    jobTitle: "Mux tree assembly",
    wallBlurb:
      "Make Chip a 2:1 mux leaf; grow the tree by stamping, not redrawing on Living Device.",
  },
  {
    missionId: "sf.add-w4",
    requireModules: 1,
    maxFlatGates: 10,
    maxDelay: 10,
    maxArea: 48,
    jobTitle: "Nibble adder contract",
    wallBlurb:
      "Width jobs demand a Make Chip bit-slice — not one giant flat adder on Living Device.",
  },
  {
    missionId: "sf.reg-w4",
    requireModules: 1,
    maxFlatGates: 10,
    maxDelay: 8,
    maxArea: 40,
    jobTitle: "Nibble register bay",
    wallBlurb: "Make Chip a FF/register cell, then stamp width on Living Device.",
  },
  {
    missionId: "sf.alu-w4",
    requireModules: 1,
    maxFlatGates: 10,
    maxDelay: 12,
    maxArea: 56,
    jobTitle: "Nibble ALU contract",
    wallBlurb: "Flat 4-bit spaghetti won't ship — Make Chip a bit-slice first on Living Device.",
  },
  {
    missionId: "sf.alu-w8",
    requireModules: 2,
    requireFoldedInventory: 1,
    maxFlatGates: 14,
    maxDelay: 14,
    maxArea: 80,
    jobTitle: "Byte ALU production",
    wallBlurb:
      "Reuse two stamped bit-slice chips. Width is a factory problem now on Living Device.",
  },
  {
    missionId: "sf.regfile2",
    requireModules: 1,
    maxFlatGates: 12,
    jobTitle: "Register file cell",
    wallBlurb: "Make Chip a storage cell; stamp instances, don't redraw on Living Device.",
  },
  {
    missionId: "sf.datapath1",
    requireModules: 1,
    maxDelay: 16,
    maxArea: 72,
    jobTitle: "Datapath stage-1 bay",
    wallBlurb: "Stage blocks as sealed chips before you wire the highway on Living Device.",
  },
  {
    missionId: "sf.datapath",
    requireModules: 1,
    jobTitle: "Datapath assembly",
    wallBlurb: "Stage blocks as sealed chips — the path is a pipeline of chips on Living Device.",
  },
  {
    missionId: "sf.cache-hit",
    requireModules: 1,
    jobTitle: "Cache compare tile",
    wallBlurb: "Make Chip compare/mux before scaling sets and ways on Living Device.",
  },
  {
    missionId: "sf.cache-sense",
    requireModules: 1,
    jobTitle: "Cache tile job",
    wallBlurb: "Compare/mux tile should be a sealed chip before you scale sets on Living Device.",
  },
  {
    missionId: "sf.handshake",
    maxFlatGates: 14,
    jobTitle: "Link bay · ready/valid",
    wallBlurb: "A sealed handshake chip keeps control from drowning in gates on Living Device.",
  },
  {
    missionId: "sf.rv32i-sum",
    requireFoldedInventory: 1,
    maxFlatGates: 18,
    jobTitle: "Core sum bring-up",
    wallBlurb:
      "Bring at least one sealed chip into inventory before core sum chaos on Living Device.",
  },
  {
    missionId: "sf.rv32i-build",
    requireModules: 2,
    requireFoldedInventory: 2,
    jobTitle: "Core integration bay",
    wallBlurb:
      "A core is composed chips — ALU/decode blocks, not one flat netlist on Living Device.",
  },
  {
    missionId: "sf.fsm-toggle",
    maxFlatGates: 10,
    maxDelay: 8,
    jobTitle: "Toggle cell bay",
    wallBlurb:
      "Edge-triggered toggle is a sealed FF chip — not a pile of gates without a clock on Living Device.",
  },
  {
    missionId: "sf.fsm-door",
    maxFlatGates: 14,
    requireModules: 1,
    jobTitle: "Door FSM bay",
    wallBlurb:
      "Make Chip the state cell; the door is a machine with a clocked core on Living Device.",
  },
  {
    missionId: "sf.shift-reg",
    requireModules: 1,
    maxFlatGates: 12,
    maxDelay: 10,
    jobTitle: "Shift chain fab",
    wallBlurb: "Stamp FF chips and chain Q→D — shift is width in time on Living Device.",
  },
  {
    missionId: "sf.shift2",
    requireModules: 1,
    maxFlatGates: 10,
    jobTitle: "Two-bit shift bay",
    wallBlurb: "Two stamped FF chips beat redrawing the chain on Living Device.",
  },
  {
    missionId: "sf.reg-hold",
    maxFlatGates: 8,
    maxDelay: 6,
    jobTitle: "Hold register bay",
    wallBlurb:
      "One clocked register chip — prove hold with edge, not combo loops on Living Device.",
  },
  {
    missionId: "sf.setup-hold",
    maxFlatGates: 8,
    maxDelay: 6,
    jobTitle: "Setup/hold lab",
    wallBlurb:
      "D must be stable around the clock edge — budget the path, don't race the edge on Living Device.",
  },
  {
    missionId: "sf.jk-ff",
    maxFlatGates: 10,
    jobTitle: "JK cell fab",
    wallBlurb: "JK is a sealed sequential chip; keep the clock sacred on Living Device.",
  },
  {
    missionId: "sf.seq-10",
    requireModules: 1,
    maxFlatGates: 14,
    jobTitle: "Sequence detector bay",
    wallBlurb: "State chip first, then the recognizer around it on Living Device.",
  },
  {
    missionId: "sf.traffic",
    requireModules: 1,
    maxFlatGates: 16,
    jobTitle: "Traffic controller bay",
    wallBlurb:
      "Controller = clocked state chip + output decode — Make Chip the state core on Living Device.",
  },
  {
    missionId: "sf.uart-shift",
    requireModules: 1,
    maxFlatGates: 14,
    jobTitle: "UART shift bay",
    wallBlurb:
      "Serial is a stamped shift chain under a clock — Make Chip the FF leaf on Living Device.",
  },
];

/** Soft coach when a wall is upcoming but not yet failed. */
export function foreshadowHierarchyWall(
  missionId: string | null | undefined,
  board: { gates: number; modules: number; delay?: number; area?: number },
  floor: FoundryFloorState,
): string | null {
  const wall = hierarchyWallFor(missionId);
  if (!wall) return null;
  const hard = checkHierarchyWall(missionId || "", board, floor);
  if (!hard.ok) return hard.message;
  // approaching flat cap
  if (wall.maxFlatGates != null && board.modules === 0 && board.gates >= wall.maxFlatGates - 3) {
    return `${wall.jobTitle}: ${board.gates}/${wall.maxFlatGates} flat gates — Make Chip a slice soon. ${wall.wallBlurb}`;
  }
  if (wall.requireModules != null && board.modules < wall.requireModules) {
    return `${wall.jobTitle}: wants ${wall.requireModules} chip(s) on the board (have ${board.modules}). ${wall.wallBlurb}`;
  }
  if (wall.requireFoldedInventory != null && floor.stats.folds < wall.requireFoldedInventory) {
    return `${wall.jobTitle}: foundry inventory ${floor.stats.folds}/${wall.requireFoldedInventory} folds. ${wall.wallBlurb}`;
  }
  if (
    wall.maxDelay != null &&
    board.delay != null &&
    board.delay >= wall.maxDelay - 1 &&
    board.delay <= wall.maxDelay
  ) {
    return `${wall.jobTitle}: τ${board.delay}/${wall.maxDelay} — path is tight; Make Chip before it blows.`;
  }
  if (
    wall.maxArea != null &&
    board.area != null &&
    board.area >= wall.maxArea - 8 &&
    board.area <= wall.maxArea
  ) {
    return `${wall.jobTitle}: area ${board.area}/${wall.maxArea} — Make Chip repeated structure soon.`;
  }
  return null;
}

export function hierarchyWallFor(missionId: string | null | undefined): HierarchyWall | undefined {
  if (!missionId) return undefined;
  return HIERARCHY_WALLS.find((w) => w.missionId === missionId);
}

export type HierarchyGateResult =
  | { ok: true }
  | {
      ok: false;
      code: "need_modules" | "need_inventory" | "flat_cap" | "delay_cap" | "area_cap";
      message: string;
      wall: HierarchyWall;
      /** Primary relief action for UI */
      relief: "fold" | "place_module" | "inventory";
    };

export function checkHierarchyWall(
  missionId: string,
  board: { gates: number; modules: number; delay?: number; area?: number },
  floor: FoundryFloorState,
): HierarchyGateResult {
  const wall = hierarchyWallFor(missionId);
  if (!wall) return { ok: true };
  if (wall.requireFoldedInventory != null && floor.stats.folds < wall.requireFoldedInventory) {
    return {
      ok: false,
      code: "need_inventory",
      wall,
      relief: "fold",
      message: `${wall.jobTitle}: Make Chip ${wall.requireFoldedInventory}+ sealed chips into inventory first. ${wall.wallBlurb}`,
    };
  }
  if (wall.requireModules != null && board.modules < wall.requireModules) {
    return {
      ok: false,
      code: "need_modules",
      wall,
      relief: floor.modules.length > 0 ? "place_module" : "fold",
      message: `${wall.jobTitle}: place ${wall.requireModules}+ sealed chip(s) on the board (have ${board.modules}). ${wall.wallBlurb}`,
    };
  }
  if (wall.maxFlatGates != null && board.modules === 0 && board.gates > wall.maxFlatGates) {
    return {
      ok: false,
      code: "flat_cap",
      wall,
      relief: "fold",
      message: `${wall.jobTitle}: ${board.gates} gates with zero chips (cap ${wall.maxFlatGates} flat). Make Chip a slice, then stamp instances. ${wall.wallBlurb}`,
    };
  }
  if (wall.maxDelay != null && board.delay != null && board.delay > wall.maxDelay) {
    return {
      ok: false,
      code: "delay_cap",
      wall,
      relief: board.modules === 0 ? "fold" : "fold",
      message: `${wall.jobTitle}: critical path τ${board.delay} > budget τ${wall.maxDelay}. Make Chip deep logic and shorten the path. ${wall.wallBlurb}`,
    };
  }
  if (wall.maxArea != null && board.area != null && board.area > wall.maxArea) {
    return {
      ok: false,
      code: "area_cap",
      wall,
      relief: "fold",
      message: `${wall.jobTitle}: area ${board.area} > budget ${wall.maxArea}. Make Chip repeated structure — width is a stamp problem. ${wall.wallBlurb}`,
    };
  }
  return { ok: true };
}

export function hierarchyReliefLabel(result: HierarchyGateResult): string {
  if (result.ok) return "Make Chip · Living Device";
  if (result.relief === "place_module") return "Stamp chip from inventory · Living Device";
  return "Make Chip from selection · Living Device";
}

export function hierarchyReliefHint(result: HierarchyGateResult): string {
  if (result.ok) return "";
  if (result.relief === "place_module") {
    return "Stamp a chip from your inventory on Living Device, then recheck. Support FAQ → hierarchy if stuck.";
  }
  if (result.relief === "inventory") {
    return "Make Chip anything solid into inventory, then stamp it on this job on Living Device. Support FAQ → hierarchy if stuck.";
  }
  return "Select the repeated slice → Make Chip → stamp instances on Living Device. Support FAQ → hierarchy if stuck.";
}

export function ghostDelta(
  ghost: GhostBest | undefined,
  cost: CostSnap,
): { beat: boolean; text: string } | null {
  if (!ghost) return { beat: true, text: "First clear — ghost recorded" };
  if (isBetterCost(cost, ghost)) {
    return {
      beat: true,
      text: `New ghost · ${cost.gates}g/${cost.wires}n/τ${cost.delay} (was ${ghost.gates}g/${ghost.wires}n/τ${ghost.delay})`,
    };
  }
  if (costScore(cost) === costScore(ghost)) {
    return { beat: false, text: `Matched ghost · ${ghost.gates}g/${ghost.wires}n/τ${ghost.delay}` };
  }
  return {
    beat: false,
    text: `Ghost leads · ${ghost.gates}g/${ghost.wires}n/τ${ghost.delay} — you: ${cost.gates}g/${cost.wires}n/τ${cost.delay}`,
  };
}

export function countSubcircuits(components: { typeId: string }[]): number {
  return components.filter((c) => String(c.typeId) === "C-SUBCIRCUIT").length;
}

/** Job-site identity — engineer on a contract, not "Module 4.2". */
export function jobTitleForMission(missionId: string, fallback: string): string {
  const wall = hierarchyWallFor(missionId);
  if (wall) return wall.jobTitle;
  const JOBS: Record<string, string> = {
    "sf.blink": "Bring-up · first light",
    "sf.and": "Logic bay · AND qualification",
    "sf.or-static": "Logic bay · OR qualification",
    "sf.half-add": "Arithmetic cell · half-adder",
    "sf.full-add": "Arithmetic cell · full-adder",
    "sf.mux21": "Select bay · 2:1 mux",
    "sf.mux-chain": "Select bay · mux tree",
    "sf.latch-sr": "Storage bay · SR latch",
    "sf.dff": "Storage bay · D flip-flop",
    "sf.counter4": "Sequential bay · nibble counter",
    "sf.fsm-toggle": "Control bay · toggle FSM",
    "sf.cmos-inv": "Device lab · CMOS inverter",
    "sf.cmos-nand": "Device lab · CMOS NAND",
    "sf.code-and": "HDL bay · AND in code",
    "sf.handshake": "Link bay · ready/valid",
    "sf.alu-or": "ALU lane · OR path",
    "sf.gate1-boss": "Gate-1 fab tapeout",
    "sf.rv32i-sum": "Core sum bring-up",
    "sf.cache-hit": "Cache compare tile",
    "sf.datapath1": "Datapath stage-1 bay",
    "sf.reg-w4": "Nibble register bay",
    "sf.add-w4": "Nibble adder contract",
  };
  return JOBS[missionId] || fallback;
}

/** Canonical name for the persistent factory board inside a project. */
export const FOUNDRY_FLOOR_NAME = "Foundry Floor";
export const FOUNDRY_FLOOR_META_KEY = "foundryFloorId";

export function isFoundryFloorCircuit(
  circuitId: string | null | undefined,
  project:
    | { circuits: { id: string; name: string }[]; metadata?: Record<string, string> }
    | null
    | undefined,
): boolean {
  if (!circuitId || !project) return false;
  const meta = project.metadata?.[FOUNDRY_FLOOR_META_KEY];
  if (meta && meta === circuitId) return true;
  const c = project.circuits.find((x) => x.id === circuitId);
  return !!c && c.name === FOUNDRY_FLOOR_NAME;
}

/**
 * Ensure project has a Foundry Floor sheet. Does not force it active unless missing.
 * Returns floor circuit id.
 */
export function ensureFoundryFloorCircuit(
  projectId: string,
  deps: {
    loadProject: (id: string) => {
      id: string;
      circuits: { id: string; name: string }[];
      metadata?: Record<string, string>;
      activeCircuitId?: string | null;
      circuitDocuments?: Record<string, unknown>;
      updatedAt?: string;
      [k: string]: unknown;
    } | null;
    saveProject: (p: never) => void;
    addCircuitToProject: (
      projectId: string,
      name: string,
    ) => {
      project: {
        id: string;
        circuits: { id: string; name: string }[];
        metadata?: Record<string, string>;
        activeCircuitId?: string | null;
      };
      circuitId: string;
    } | null;
  },
): { circuitId: string; created: boolean } | null {
  const p = deps.loadProject(projectId);
  if (!p) return null;
  const meta = p.metadata?.[FOUNDRY_FLOOR_META_KEY];
  if (meta && p.circuits.some((c) => c.id === meta)) {
    return { circuitId: meta, created: false };
  }
  const byName = p.circuits.find((c) => c.name === FOUNDRY_FLOOR_NAME);
  if (byName) {
    const next = {
      ...p,
      metadata: { ...(p.metadata || {}), [FOUNDRY_FLOOR_META_KEY]: byName.id },
      updatedAt: new Date().toISOString(),
    };
    deps.saveProject(next as never);
    return { circuitId: byName.id, created: false };
  }
  const added = deps.addCircuitToProject(projectId, FOUNDRY_FLOOR_NAME);
  if (!added) return null;
  // restore previous active circuit — floor is persistent, not always focused
  const prevActive = p.activeCircuitId ?? added.project.activeCircuitId;
  const stamped: typeof added.project & { updatedAt: string; metadata: Record<string, string> } = {
    ...added.project,
    metadata: { ...(added.project.metadata || {}), [FOUNDRY_FLOOR_META_KEY]: added.circuitId },
    updatedAt: new Date().toISOString(),
  };
  if (prevActive !== undefined) stamped.activeCircuitId = prevActive;
  deps.saveProject(stamped as never);
  return { circuitId: added.circuitId, created: true };
}

/**
 * True when this mission should run on the persistent floor (not a wiped capsule desk).
 * First-hour / early boolean labs stay on disposable sheets so seeds stay calm.
 * Floor engages once hierarchy pressure or a folded inventory exists.
 */
export function missionUsesFoundryFloor(
  m:
    | {
        id?: string;
        scaffold?: string | null;
        kind?: string | null;
        seed?: string | null;
      }
    | null
    | undefined,
  opts?: {
    foldedCount?: number;
    completedCount?: number;
    force?: boolean;
  },
): boolean {
  if (!m) return false;
  if (m.scaffold === "blueprint" || m.kind === "static_cert") return false;
  if (opts?.force) return true;
  if ((opts?.foldedCount ?? 0) > 0) return true;
  if ((opts?.completedCount ?? 0) >= 8) return true;
  // hierarchy-walled jobs always attach to the factory base
  if (m.id && hierarchyWallFor(m.id)) return true;
  return false;
}

/** Axis-aligned board bounds (component centers). */
export type BoardBounds = { minX: number; minY: number; maxX: number; maxY: number };

export function boundsOfPoints(pts: readonly { x: number; y: number }[]): BoardBounds | null {
  if (!pts.length) return null;
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY };
}

/**
 * When the factory floor keeps modules, slide the fresh job seed into a clear bay
 * to the right (or below if the row is already packed). Pure — no DOM.
 */
export function computeFloorJobBayDelta(opts: {
  moduleBounds: BoardBounds | null;
  jobBounds: BoardBounds | null;
  /** gap between module max and job min */
  margin?: number;
  /** treat as clear if already this far past modules */
  clearGap?: number;
  /** if bay would start past this x, stack below instead */
  maxRowX?: number;
}): { dx: number; dy: number; placed: "right" | "below" | "stay" } {
  const job = opts.jobBounds;
  const mod = opts.moduleBounds;
  if (!job) return { dx: 0, dy: 0, placed: "stay" };
  if (!mod) return { dx: 0, dy: 0, placed: "stay" };

  const margin = opts.margin ?? 180;
  const clearGap = opts.clearGap ?? 80;
  const maxRowX = opts.maxRowX ?? 2200;

  // Already parked in a clear right bay?
  if (job.minX >= mod.maxX + clearGap) {
    return { dx: 0, dy: 0, placed: "stay" };
  }

  const jobW = job.maxX - job.minX;
  const rightOriginX = mod.maxX + margin;
  if (rightOriginX + jobW <= maxRowX) {
    return {
      dx: rightOriginX - job.minX,
      dy: mod.minY - job.minY,
      placed: "right",
    };
  }
  // Stack a new row under the whole factory
  const belowOriginY = mod.maxY + margin;
  return {
    dx: mod.minX - job.minX,
    dy: belowOriginY - job.minY,
    placed: "below",
  };
}

export function translateFlatPoints(points: number[], dx: number, dy: number): number[] {
  if (!dx && !dy) return points.slice();
  const out = points.slice();
  for (let i = 0; i + 1 < out.length; i += 2) {
    const x = out[i];
    const y = out[i + 1];
    if (x === undefined || y === undefined) continue;
    out[i] = x + dx;
    out[i + 1] = y + dy;
  }
  return out;
}

export function floorBayStatusLine(
  jobTitle: string,
  placed: "right" | "below" | "stay",
  moduleCount: number,
): string {
  if (moduleCount <= 0) return jobTitle + " · Living Device floor";
  if (placed === "stay")
    return jobTitle + " · Living Device floor bay ready · " + moduleCount + " chip(s)";
  if (placed === "below")
    return jobTitle + " · new row under Living Device factory · wire chips up";
  return jobTitle + " · Living Device job bay right of chips · wire them in";
}

export type WallBudgetMeter = {
  missionId: string;
  jobTitle: string;
  /** Short HUD chips */
  chips: { id: string; label: string; ok: boolean; warn: boolean }[];
  /** Overall: ok | warn | blocked */
  level: "ok" | "warn" | "blocked";
  /** Width-stamp coach when modules required */
  stamp?: {
    need: number;
    have: number;
    inventory: number;
    canStamp: boolean;
    blurb: string;
  };
};

/**
 * Live hierarchy/timing pressure for the HUD — pure, no DOM.
 */
export function wallBudgetMeter(
  missionId: string | null | undefined,
  board: { gates: number; modules: number; delay?: number; area?: number },
  floor: FoundryFloorState,
): WallBudgetMeter | null {
  const wall = hierarchyWallFor(missionId);
  if (!wall || !missionId) return null;
  const hard = checkHierarchyWall(missionId, board, floor);
  const chips: WallBudgetMeter["chips"] = [];

  if (wall.requireModules != null) {
    const ok = board.modules >= wall.requireModules;
    const warn = !ok && board.modules > 0;
    chips.push({
      id: "mod",
      label: `chips ${board.modules}/${wall.requireModules}`,
      ok,
      warn,
    });
  }
  if (wall.maxFlatGates != null && board.modules === 0) {
    const ok = board.gates <= wall.maxFlatGates;
    const warn = board.gates >= wall.maxFlatGates - 3 && ok;
    chips.push({
      id: "flat",
      label: `flat ${board.gates}/${wall.maxFlatGates}`,
      ok,
      warn: warn || !ok,
    });
  }
  if (wall.maxDelay != null && board.delay != null) {
    const ok = board.delay <= wall.maxDelay;
    const warn = ok && board.delay >= wall.maxDelay - 1;
    chips.push({
      id: "delay",
      label: `τ${board.delay}/${wall.maxDelay}`,
      ok,
      warn: warn || !ok,
    });
  }
  if (wall.maxArea != null && board.area != null) {
    const ok = board.area <= wall.maxArea;
    const warn = ok && board.area >= wall.maxArea - 8;
    chips.push({
      id: "area",
      label: `A${board.area}/${wall.maxArea}`,
      ok,
      warn: warn || !ok,
    });
  }
  if (wall.requireFoldedInventory != null) {
    const ok = floor.stats.folds >= wall.requireFoldedInventory;
    chips.push({
      id: "inv",
      label: `chips ${floor.stats.folds}/${wall.requireFoldedInventory}`,
      ok,
      warn: !ok,
    });
  }

  let level: WallBudgetMeter["level"] = "ok";
  if (!hard.ok) level = "blocked";
  else if (chips.some((c) => c.warn || !c.ok)) level = "warn";

  let stamp: WallBudgetMeter["stamp"] | undefined;
  if (wall.requireModules != null && board.modules < wall.requireModules) {
    const need = wall.requireModules - board.modules;
    const inv = floor.modules.length;
    stamp = {
      need,
      have: board.modules,
      inventory: inv,
      canStamp: inv > 0,
      blurb:
        inv > 0
          ? `Stamp ${need}× chip from inventory — width is copy, not redraw.`
          : `Make Chip a bit-slice first, then stamp ×${need} for width.`,
    };
  }

  const meter: WallBudgetMeter = {
    missionId,
    jobTitle: wall.jobTitle,
    chips,
    level,
  };
  if (stamp) meter.stamp = stamp;
  return meter;
}

/**
 * Lay out N module stamps in a horizontal row (width pedagogy).
 * Prefer right of existing modules / job bay; snap-friendly integers.
 */
export function stampRowOrigins(opts: {
  count: number;
  /** Existing factory modules on the floor */
  moduleBounds: BoardBounds | null;
  /** Optional job I/O bay to avoid */
  jobBounds?: BoardBounds | null;
  pitch?: number;
  originY?: number;
  grid?: number;
}): { x: number; y: number }[] {
  const n = Math.max(0, Math.floor(opts.count));
  if (n <= 0) return [];
  const pitch = opts.pitch ?? 140;
  const grid = opts.grid ?? 10;
  const snap = (v: number) => Math.round(v / grid) * grid;

  let startX = 200;
  let y = opts.originY ?? 200;

  if (opts.moduleBounds) {
    startX = opts.moduleBounds.maxX + 180;
    y = opts.originY ?? opts.moduleBounds.minY;
  }
  // if job bay sits to the right, stamp below modules instead of colliding job I/O
  if (opts.jobBounds && opts.moduleBounds) {
    const job = opts.jobBounds;
    const mod = opts.moduleBounds;
    if (job.minX < startX + n * pitch && job.maxX > startX) {
      // stack stamp row under the lower of mod/job
      y = Math.max(mod.maxY, job.maxY) + 160;
      startX = mod.minX;
    }
  } else if (opts.jobBounds && !opts.moduleBounds) {
    // stamp left of job bay
    startX = opts.jobBounds.minX - pitch * n - 40;
    y = opts.originY ?? opts.jobBounds.minY;
    if (startX < 40) {
      startX = opts.jobBounds.maxX + 120;
    }
  }

  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    out.push({ x: snap(startX + i * pitch), y: snap(y) });
  }
  return out;
}

export function stampStatusLine(name: string, placed: number, need: number): string {
  if (placed <= 0) return "Stamp failed — Make Chip first, then stamp from inventory";
  if (placed >= need) return `Stamped ${placed}× “${name}” — wire width slices, then Check`;
  return `Stamped ${placed}/${need}× “${name}” — stamp again or wire what you have`;
}

export type StampModulePos = { id?: string; x: number; y: number };

/**
 * Width pedagogy: after stamping bit-slices, chain neighbor modules
 * (carry / q-next / stage link) left→right along mid ports.
 */
export function needsStampChain(opts: {
  moduleCount: number;
  /** wires currently on board */
  wireCount: number;
  /** hierarchy wants modules (width job) */
  widthJob?: boolean;
}): boolean {
  if (!opts.widthJob) return false;
  if (opts.moduleCount < 2) return false;
  // need at least one link per gap
  return opts.wireCount < opts.moduleCount - 1;
}

export function stampChainSegments(
  modules: StampModulePos[],
  box: { w: number; h: number } = { w: 120, h: 80 },
): { x: number; y: number }[][] {
  const sorted = modules.slice().sort((a, b) => a.x - b.x || a.y - b.y);
  if (sorted.length < 2) return [];
  const segs: { x: number; y: number }[][] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (!a || !b) continue;
    const from = { x: a.x + box.w, y: a.y + box.h / 2 };
    const to = { x: b.x, y: b.y + box.h / 2 };
    if (Math.abs(from.y - to.y) < 1) {
      segs.push([from, to]);
    } else {
      const midX = Math.round((from.x + to.x) / 2);
      segs.push([from, { x: midX, y: from.y }, { x: midX, y: to.y }, to]);
    }
  }
  return segs;
}

/** Optional: tie job inputs into first stamp and last stamp into outputs (by y-nearest). */
export function stampIoFanSegments(
  modules: StampModulePos[],
  inputs: StampModulePos[],
  outputs: StampModulePos[],
  box: { w: number; h: number } = { w: 120, h: 80 },
): { x: number; y: number }[][] {
  const sorted = modules.slice().sort((a, b) => a.x - b.x || a.y - b.y);
  if (!sorted.length) return [];
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (!first || !last) return [];
  const segs: { x: number; y: number }[][] = [];
  const pinIn = (c: StampModulePos) => ({ x: c.x + 28, y: c.y + 14 });
  const pinOut = (c: StampModulePos) => ({ x: c.x + 0, y: c.y + 14 });
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 1 ? [from, to] : [from, { x: to.x, y: from.y }, to];

  const ins = inputs.slice().sort((a, b) => a.y - b.y);
  ins.slice(0, 4).forEach((inp, i) => {
    const target = {
      x: first.x,
      y: first.y + 20 + i * 18,
    };
    segs.push(elbow(pinIn(inp), target));
  });
  const outs = outputs.slice().sort((a, b) => a.y - b.y);
  outs.slice(0, 4).forEach((out, i) => {
    const from = {
      x: last.x + box.w,
      y: last.y + 20 + i * 18,
    };
    segs.push(elbow(from, pinOut(out)));
  });
  return segs;
}

export function chainStatusLine(links: number): string {
  if (links <= 0) return "No chain links placed — stamp chips in a row first";
  return `Chained ${links} carry/link wire(s) — finish bit I/O, then Check`;
}

/** Missions that teach edge-triggered / timed sequential discipline. */
export const SEQUENTIAL_MISSION_IDS = new Set([
  "sf.fsm-toggle",
  "sf.fsm-door",
  "sf.shift-reg",
  "sf.shift2",
  "sf.reg-hold",
  "sf.reg-w4",
  "sf.regfile2",
  "sf.counter2",
  "sf.counter4",
  "sf.score-controls",
  "sf.setup-hold",
  "sf.jk-ff",
  "sf.seq-10",
  "sf.traffic",
  "sf.uart-shift",
]);

const SEQ_TYPE_IDS = new Set(["C-REGISTER", "C-DFF", "C-TFF", "C-JKFF", "C-LATCH", "C-SR"]);

export type SeqCoach = {
  missionId: string;
  hasClock: boolean;
  hasSeqCell: boolean;
  seqCells: number;
  level: "ok" | "warn" | "blocked";
  chips: { id: string; label: string; ok: boolean }[];
  blurb: string;
  /** Primary next action */
  cta: "add_clock" | "add_seq" | "fold_seq" | "check_edge" | "ok";
};

export function isSequentialMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (SEQUENTIAL_MISSION_IDS.has(missionId)) return true;
  return /fsm|shift|reg|counter|latch|ff|seq|setup|hold|traffic|uart/i.test(missionId);
}

export function sequentialCoach(
  missionId: string | null | undefined,
  components: { typeId: string; label?: string }[],
  opts?: { modules?: number },
): SeqCoach | null {
  if (!isSequentialMission(missionId)) return null;
  const mid = missionId || "";
  const hasClock = components.some((c) => String(c.typeId) === "C-CLOCK" || (String(c.typeId) === "C-INPUT" && c.label === "CLK"));
  const seqCells = components.filter((c) => SEQ_TYPE_IDS.has(String(c.typeId))).length;
  const hasSeqCell = seqCells > 0 || (opts?.modules ?? 0) > 0;
  const chips: SeqCoach["chips"] = [
    { id: "clk", label: hasClock ? "clk ✓" : "clk ✗", ok: hasClock },
    {
      id: "seq",
      label: hasSeqCell ? `seq ${seqCells || opts?.modules || 0}` : "seq ✗",
      ok: hasSeqCell,
    },
  ];
  if (mid === "sf.setup-hold") {
    chips.push({
      id: "edge",
      label: hasClock && hasSeqCell ? "edge path" : "edge?",
      ok: hasClock && hasSeqCell,
    });
  }

  let level: SeqCoach["level"] = "ok";
  let cta: SeqCoach["cta"] = "ok";
  let blurb = "Clocked discipline: change state only on the active edge.";

  if (!hasClock && !hasSeqCell) {
    level = "blocked";
    cta = "add_clock";
    blurb = "Sequential lab: place a clock and a register/FF chip (or stamp a sealed one).";
  } else if (!hasClock) {
    level = "blocked";
    cta = "add_clock";
    blurb = "No clock on the board — edge-triggered state needs a clock source.";
  } else if (!hasSeqCell) {
    level = "warn";
    cta = "add_seq";
    blurb = "Clock is live but no sequential cell yet — place/stamp a register or FF.";
  } else if (
    hierarchyWallFor(mid)?.requireModules &&
    (opts?.modules ?? 0) < (hierarchyWallFor(mid)?.requireModules ?? 0)
  ) {
    level = "warn";
    cta = "fold_seq";
    blurb = "Make Chip the FF/toggle cell, then stamp width in time (shift/counter).";
  } else if (mid === "sf.setup-hold") {
    level = "ok";
    cta = "check_edge";
    blurb = "Setup/hold: keep D stable through the edge; budget combo delay into the FF.";
  } else {
    blurb = "Edge path looks armed — toggle inputs between edges and read Q.";
  }

  return {
    missionId: mid,
    hasClock,
    hasSeqCell,
    seqCells,
    level,
    chips,
    blurb,
    cta,
  };
}

const SEQ_CELL_TYPES = new Set([
  "C-REGISTER",
  "C-DFF",
  "C-TFF",
  "C-JKFF",
  "C-LATCH",
  "C-SR",
  "C-SUBCIRCUIT",
]);

export type ClockTreeComp = { id?: string; typeId: string; x: number; y: number };

/**
 * Fan clock source to every sequential cell / stamped module (CLK pin left-bottomish).
 */
export function clockTreeSegments(components: ClockTreeComp[]): { x: number; y: number }[][] {
  const clocks = components.filter((c) => String(c.typeId) === "C-CLOCK");
  if (!clocks.length) return [];
  const clk = clocks.slice().sort((a, b) => a.x - b.x || a.y - b.y)[0]!;
  // C-CLOCK out pin ~ (36,18)
  const src = { x: clk.x + 36, y: clk.y + 18 };
  const targets = components.filter((c) => SEQ_CELL_TYPES.has(String(c.typeId)));
  const segs: { x: number; y: number }[][] = [];
  for (const t of targets) {
    const tid = String(t.typeId);
    // C-REGISTER clk at (0,28); subcircuit approx left mid-low
    const dst = tid === "C-SUBCIRCUIT" ? { x: t.x, y: t.y + 56 } : { x: t.x, y: t.y + 28 };
    if (Math.abs(src.y - dst.y) < 1) {
      segs.push([src, dst]);
    } else {
      const midX = Math.round((src.x + dst.x) / 2);
      segs.push([src, { x: midX, y: src.y }, { x: midX, y: dst.y }, dst]);
    }
  }
  return segs;
}

export function needsClockTree(opts: {
  hasClock: boolean;
  seqTargets: number;
  wireCount: number;
}): boolean {
  if (!opts.hasClock || opts.seqTargets < 1) return false;
  // heuristic: fewer wires than targets → clock likely not fanned
  return opts.wireCount < opts.seqTargets;
}

export function clockTreeStatusLine(links: number): string {
  if (links <= 0) return "Clock tree empty — place a clock and FF/register cells first";
  return `Clock tree · ${links} branch(es) — shared edge to every cell`;
}

/** One rising edge pedagogy line after step. */
export function edgeStepStatusLine(opts: {
  phaseBefore: string;
  phaseAfter: string;
  qSummary?: string;
}): string {
  const edge =
    opts.phaseBefore === "0" && opts.phaseAfter === "1"
      ? "rising edge"
      : opts.phaseBefore === "1" && opts.phaseAfter === "0"
        ? "falling edge"
        : "clock tick";
  const q = opts.qSummary ? ` · Q ${opts.qSummary}` : "";
  return `${edge}${q} — state updates on the active edge only`;
}

export type EdgeWaveSample = {
  t: number;
  edge: "rise" | "fall" | "tick";
  values: Record<string, string>;
};

const WAVE_MAX = 12;

export function edgeKind(before: string, after: string): EdgeWaveSample["edge"] {
  if (before === "0" && after === "1") return "rise";
  if (before === "1" && after === "0") return "fall";
  return "tick";
}

/** Prefer CLK, D*, Q*, then short labels — max `limit` keys. */
export function selectWaveSignalKeys(values: Record<string, string>, limit = 4): string[] {
  const keys = Object.keys(values || {});
  const score = (k: string) => {
    const u = k.toUpperCase();
    if (u === "CLK" || u.endsWith(".CLK") || u.includes("CLOCK")) return 0;
    if (/^Q\d*$/i.test(u) || u.endsWith(".Q") || /(^|[._])Q\d*$/i.test(u)) return 1;
    if (/^D\d*$/i.test(u) || u.endsWith(".D") || /(^|[._])D\d*$/i.test(u)) return 2;
    if (u.includes("Q")) return 3;
    if (u.includes("D")) return 4;
    return 9;
  };
  return keys
    .slice()
    .sort((a, b) => score(a) - score(b) || a.localeCompare(b))
    .slice(0, limit);
}

export function pushEdgeWaveSample(
  prev: EdgeWaveSample[],
  sample: EdgeWaveSample,
  max = WAVE_MAX,
): EdgeWaveSample[] {
  const next = prev.concat([sample]);
  return next.length > max ? next.slice(next.length - max) : next;
}

/** Compact multi-row text/bit strip for HUD (pure). */
export function formatEdgeWaveStrip(
  samples: EdgeWaveSample[],
  keys?: string[],
): { keys: string[]; rows: { key: string; cells: string[] }[]; edges: string[] } {
  if (!samples.length) return { keys: [], rows: [], edges: [] };
  const last = samples[samples.length - 1]!;
  const useKeys =
    keys && keys.length
      ? keys
      : selectWaveSignalKeys(
          samples.reduce<Record<string, string>>((acc, s) => ({ ...acc, ...s.values }), {}),
          4,
        );
  // ensure keys present in any sample
  const keysFinal = useKeys.filter(Boolean);
  const edges = samples.map((s) => (s.edge === "rise" ? "↑" : s.edge === "fall" ? "↓" : "·"));
  const rows = keysFinal.map((key) => ({
    key,
    cells: samples.map((s) => {
      const v = s.values[key];
      if (v === "1") return "█";
      if (v === "0") return "▁";
      if (v == null) return "·";
      return v;
    }),
  }));
  return { keys: keysFinal, rows, edges };
}

export function waveStripAriaLabel(strip: ReturnType<typeof formatEdgeWaveStrip>): string {
  if (!strip.rows.length) return "No edge samples yet";
  const parts = strip.rows.map((r) => `${r.key} ${r.cells.join("")}`);
  return `Edge wave ${strip.edges.join("")} · ${parts.join(" · ")}`;
}

export type TimingCoach = {
  level: "ok" | "warn" | "blocked";
  code: "ok" | "setup" | "hold" | "need_edges" | "need_signals" | "capture_ok";
  blurb: string;
  chips: { id: string; label: string; ok: boolean }[];
};

function dataKeys(values: Record<string, string>): string[] {
  return Object.keys(values || {}).filter((k) => {
    const u = k.toUpperCase();
    if (u === "CLK" || u.includes("CLOCK")) return false;
    if (/^Q\d*$/i.test(u) || u.endsWith(".Q")) return false;
    return /^D\d*$/i.test(u) || u.endsWith(".D") || u.includes("D");
  });
}

function qKeys(values: Record<string, string>): string[] {
  return Object.keys(values || {}).filter((k) => {
    const u = k.toUpperCase();
    return /^Q\d*$/i.test(u) || u.endsWith(".Q") || /(^|[._])Q\d*$/i.test(u);
  });
}

function dSignature(values: Record<string, string>, keys: string[]): string {
  return keys.map((k) => `${k}=${values[k] ?? "X"}`).join(",");
}

/**
 * Pedagogical setup/hold detector from discrete edge/data samples.
 * Not SPICE — teaches: don't slam D into the edge; watch hold after rise.
 */
export function analyzeEdgeTiming(samples: EdgeWaveSample[]): TimingCoach {
  const chips: TimingCoach["chips"] = [];
  if (!samples.length) {
    return {
      level: "warn",
      code: "need_edges",
      blurb: "Step Edge a few times on Living Device (toggle D between edges) to judge setup/hold.",
      chips: [{ id: "need", label: "need edges", ok: false }],
    };
  }
  const rises = samples.filter((s) => s.edge === "rise").length;
  if (rises < 1) {
    return {
      level: "warn",
      code: "need_edges",
      blurb: "Need a rising edge sample on Living Device — press Edge (0→1) with D driven.",
      chips: [{ id: "rise", label: "need ↑", ok: false }],
    };
  }

  if (
    !samples.some(
      (sample) =>
        sample.edge === "rise" &&
        dataKeys(sample.values).some((key) => /^[01]$/.test(sample.values[key] ?? "")) &&
        qKeys(sample.values).some((key) => /^[01]$/.test(sample.values[key] ?? "")),
    )
  ) {
    return {
      level: "warn",
      code: "need_signals",
      blurb: "Timing needs measured D and Q signals.",
      chips: [{ id: "signals", label: "D/Q unavailable", ok: false }],
    };
  }

  let setupHits = 0;
  let holdHits = 0;
  let captureOk = 0;

  for (let i = 0; i < samples.length; i++) {
    const s = samples[i]!;
    const dks = dataKeys(s.values);
    const qks = qKeys(s.values);
    if (s.edge === "rise") {
      // setup: D changed on the immediately previous sample (late arrival)
      if (i > 0) {
        const prev = samples[i - 1]!;
        const prevD = dataKeys({ ...prev.values, ...s.values });
        const keys = prevD.length ? prevD : dks;
        if (keys.length && dSignature(prev.values, keys) !== dSignature(s.values, keys)) {
          // Only flag when D was slammed on a data tick immediately before the edge
          if (prev.edge === "tick") {
            setupHits++;
          }
        }
      }
      // capture pedagogy: Q should equal D after rise when both present
      if (dks[0] && qks[0]) {
        const d0 = s.values[dks[0]!];
        const q0 = s.values[qks[0]!];
        if (d0 === "0" || d0 === "1") {
          if (q0 === d0) captureOk++;
        }
      }
    }
    // hold: data tick while CLK is 1 (between rise and fall)
    if (s.edge === "tick") {
      const clk = s.values["CLK"] ?? s.values["clk"];
      if (clk === "1" && dks.length) {
        // look back for nearest rise without fall in between
        let armed = false;
        for (let j = i - 1; j >= 0; j--) {
          if (samples[j]!.edge === "fall") break;
          if (samples[j]!.edge === "rise") {
            armed = true;
            break;
          }
        }
        if (armed) holdHits++;
      }
    }
  }

  chips.push({
    id: "setup",
    label: setupHits ? `setup!${setupHits}` : "setup ok",
    ok: setupHits === 0,
  });
  chips.push({ id: "hold", label: holdHits ? `hold!${holdHits}` : "hold ok", ok: holdHits === 0 });
  if (captureOk > 0) {
    chips.push({ id: "cap", label: `cap ${captureOk}`, ok: true });
  }

  if (holdHits > 0 && holdHits >= setupHits) {
    return {
      level: "blocked",
      code: "hold",
      blurb:
        "Hold risk on Living Device: D moved while CLK still high after a rise. Keep D stable through the hold window.",
      chips,
    };
  }
  if (setupHits > 0) {
    return {
      level: "warn",
      code: "setup",
      blurb:
        "Setup risk on Living Device: D changed immediately before a rising edge. Stabilize D, then Edge.",
      chips,
    };
  }
  if (captureOk > 0) {
    return {
      level: "ok",
      code: "capture_ok",
      blurb: "Clean edges on Living Device — Q follows D on rise. That's the capture window.",
      chips,
    };
  }
  return {
    level: "ok",
    code: "ok",
    blurb: "No setup/hold red flags on Living Device wave yet. Toggle D between edges, then Edge.",
    chips,
  };
}
