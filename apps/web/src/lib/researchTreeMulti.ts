/**
 * Multi-ISA research nodes layered on the base tree.
 */
import {
  RESEARCH_NODES as BASE_NODES,
  type ResearchNode,
  type ResearchProgress,
  isNodeAvailable,
  isNodeResearched,
  loadResearchProgress,
  saveResearchProgress,
  researchNode as baseResearchNode,
  syncMissionsToResearch,
} from "./researchTree";

export type { ResearchNode, ResearchProgress };
export {
  isNodeAvailable,
  isNodeResearched,
  loadResearchProgress,
  saveResearchProgress,
  syncMissionsToResearch,
};

export const MULTI_ISA_NODES: ResearchNode[] = [
  {
    id: "arm-base",
    title: "ARM datapath",
    blurb: "Load/store, flags/NZCV, phone-class single-cycle story.",
    requires: ["arith", "fsm"],
    track: "isa",
    cost: 3,
    unlocks: "ARM factory templates",
  },
  {
    id: "arm-pipe",
    title: "ARM pipeline",
    blurb: "5-stage ARM-like stations and hazard labs.",
    requires: ["arm-base", "pipeline"],
    track: "isa",
    cost: 4,
  },
  {
    id: "x86-base",
    title: "x86 front-end",
    blurb: "Variable-length decode and µop intuition — teach CISC honestly.",
    requires: ["arith", "fsm"],
    track: "isa",
    cost: 3,
    unlocks: "x86 factory templates",
  },
  {
    id: "x86-pipe",
    title: "x86 pipeline sketch",
    blurb: "Fetch → decode → issue → exec → retire (not full OoO yet).",
    requires: ["x86-base", "pipeline"],
    track: "isa",
    cost: 4,
  },
  {
    id: "lc3",
    title: "LC-3 computer",
    blurb: "Classic intro ISA — tiny complete machine on one sheet.",
    requires: ["arith", "fsm"],
    track: "isa",
    cost: 2,
    unlocks: "LC-3 factory",
  },
  {
    id: "beta",
    title: "Beta datapath",
    blurb: "Jade/MIT lineage — keep Computation Structures alive.",
    requires: ["arith", "fsm"],
    track: "isa",
    cost: 2,
    unlocks: "Beta factory",
  },
];

/** Full tree including ARM/x86/LC-3/Beta. */
export const ALL_RESEARCH_NODES: ResearchNode[] = [...BASE_NODES, ...MULTI_ISA_NODES];

/** Drop-in alias so UI can import RESEARCH_NODES from this module. */
export const RESEARCH_NODES = ALL_RESEARCH_NODES;

export function researchNode(prog: ResearchProgress, id: string): ResearchProgress {
  const node = ALL_RESEARCH_NODES.find((n) => n.id === id);
  if (!node) return prog;
  if (!isNodeAvailable(node, prog, [])) return prog;
  if (prog.researched.includes(id) || prog.unlocked.includes(id)) return prog;
  const next = {
    unlocked: prog.unlocked,
    researched: [...prog.researched, id],
  };
  saveResearchProgress(next);
  return next;
}
