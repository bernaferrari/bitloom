export type ResearchNode = {
  id: string;
  title: string;
  blurb: string;
  requires: string[];
  missionIds?: string[];
  track: "foundations" | "microarch" | "isa" | "systems" | "hdl";
  cost: number;
  unlocks?: string;
};

export const RESEARCH_NODES: ResearchNode[] = [
  {
    id: "bits",
    title: "Bits",
    blurb: "Wires and levels",
    requires: [],
    missionIds: ["sf.blink"],
    track: "foundations",
    cost: 1,
  },
  {
    id: "gates",
    title: "Gates",
    blurb: "Boolean fabric",
    requires: ["bits"],
    missionIds: ["sf.and", "sf.code-and"],
    track: "foundations",
    cost: 1,
  },
  {
    id: "arith",
    title: "Arithmetic",
    blurb: "Adders and sum/carry",
    requires: ["gates"],
    missionIds: ["sf.half-add"],
    track: "foundations",
    cost: 2,
  },
  {
    id: "fsm",
    title: "FSM",
    blurb: "State and time",
    requires: ["gates"],
    missionIds: ["sf.fsm-door", "sf.gate1-boss"],
    track: "foundations",
    cost: 2,
  },
  {
    id: "riscv-base",
    title: "RISC-V",
    blurb: "RV32I single-cycle path",
    requires: ["arith", "fsm"],
    missionIds: ["sf.gate1-boss"],
    track: "isa",
    cost: 3,
    unlocks: "RV32I factory",
  },
  {
    id: "riscv-pipe",
    title: "Pipeline",
    blurb: "5-stage RV32I",
    requires: ["riscv-base"],
    track: "isa",
    cost: 4,
  },
  {
    id: "pipeline",
    title: "Pipelining",
    blurb: "Hazards and CPI",
    requires: ["fsm", "arith"],
    missionIds: ["sf.gate1-boss"],
    track: "microarch",
    cost: 3,
  },
  {
    id: "arm-base",
    title: "ARM",
    blurb: "ARM-like path",
    requires: ["arith", "fsm"],
    track: "isa",
    cost: 3,
  },
  {
    id: "x86-base",
    title: "x86",
    blurb: "x86 path",
    requires: ["arith", "fsm"],
    track: "isa",
    cost: 3,
  },
];

export type ResearchProgress = { unlocked: string[]; researched: string[] };

const KEY = "circuit-studio.research.v1";

export function loadResearchProgress(): ResearchProgress {
  const base: ResearchProgress = { unlocked: ["bits"], researched: [] };
  if (typeof localStorage === "undefined") return base;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const p = JSON.parse(raw) as ResearchProgress;
    return {
      unlocked: [...new Set([...(p.unlocked ?? []), "bits"])],
      researched: [...new Set(p.researched ?? [])],
    };
  } catch {
    return base;
  }
}

export function saveResearchProgress(p: ResearchProgress): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function isNodeAvailable(node: ResearchNode, prog: ResearchProgress, _m: string[]): boolean {
  if (prog.unlocked.includes(node.id) || prog.researched.includes(node.id)) return true;
  return node.requires.every((r) => prog.unlocked.includes(r) || prog.researched.includes(r));
}

export function isNodeResearched(node: ResearchNode, prog: ResearchProgress): boolean {
  return prog.unlocked.includes(node.id) || prog.researched.includes(node.id);
}

export function syncMissionsToResearch(
  prog: ResearchProgress,
  completed: string[],
): ResearchProgress {
  const unlocked = new Set(prog.unlocked);
  const researched = new Set(prog.researched);
  for (const n of RESEARCH_NODES) {
    if (n.missionIds?.some((m) => completed.includes(m))) {
      unlocked.add(n.id);
      // auto-crystallize foundation nodes tied to cleared capsules
      if (n.track === "foundations" || n.id === "riscv-base" || n.id === "pipeline") {
        researched.add(n.id);
      }
    }
  }
  // cascade unlock only when parent nodes are researched (not merely unlocked)
  let changed = true;
  while (changed) {
    changed = false;
    for (const n of RESEARCH_NODES) {
      if (researched.has(n.id) || unlocked.has(n.id)) continue;
      if (n.requires.length && n.requires.every((r) => researched.has(r))) {
        unlocked.add(n.id);
        changed = true;
      }
    }
  }
  const next = { unlocked: [...unlocked], researched: [...researched] };
  saveResearchProgress(next);
  return next;
}

export function researchNode(prog: ResearchProgress, id: string): ResearchProgress {
  if (prog.researched.includes(id) || prog.unlocked.includes(id)) {
    const next = {
      unlocked: prog.unlocked.includes(id) ? prog.unlocked : [...prog.unlocked, id],
      researched: prog.researched.includes(id) ? prog.researched : [...prog.researched, id],
    };
    saveResearchProgress(next);
    return next;
  }
  const next = {
    unlocked: prog.unlocked.includes(id) ? prog.unlocked : [...prog.unlocked, id],
    researched: [...prog.researched, id],
  };
  saveResearchProgress(next);
  return next;
}
