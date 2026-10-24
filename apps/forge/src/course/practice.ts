import { NODES, researchState, type NodeState, type ResearchNode } from "../game/research";
import type { Topic } from "./syllabus";

/*
 * Which puzzles practise which lesson. The course links to them ("Practise it") and the Progress
 * page counts them towards the same skill, so a lesson and its puzzles always read as one thing.
 */

/** The course topic each campaign level exercises. */
export const LEVEL_TOPIC: Record<string, string> = {
  wire: "digital",
  not: "cmos",
  and: "cmos",
  or: "comb",
  xor: "comb",
  mux: "comb",
  half: "comb",
  full: "comb",
  adder4: "perf",
  latch: "seq",
  dlatch: "seq",
  flipflop: "seq",
  counter: "fsm",
  checker: "parallel",
  blend: "info",
  alu: "isa",
  // Your own CPU
  decode: "isa",
  alu8: "isa",
  regfile8: "beta",
  pc8: "beta",
  breath: "beta",
  loops: "beta",
  memio: "beta",
  minibeta: "beta",
};

/** The course topic each programming puzzle exercises. */
export const PROGRAM_TOPIC: Record<string, string> = {
  echo: "asm",
  add2: "asm",
  countdown: "asm",
  sum: "asm",
  mul: "asm",
  max: "asm",
  fib: "asm",
  reverse: "beta",
  "double-call": "stacks",
};

export interface PracticeItem {
  node: ResearchNode;
  state: NodeState;
}

/**
 * The map puzzles that practise a topic, in map order, leaving out the ones a lesson step already
 * opens itself (those show up as the step's own "Open puzzle" card).
 */
export function practiceFor(topic: Topic, states: Map<string, NodeState> = researchState()): PracticeItem[] {
  const inLessons = new Set(topic.sections.map((s) => s.lab?.level).filter(Boolean));
  return NODES.filter(
    (n) =>
      (n.kind === "level" && LEVEL_TOPIC[n.ref] === topic.id && !inLessons.has(n.ref)) ||
      (n.kind === "program" && PROGRAM_TOPIC[n.ref] === topic.id),
  ).map((node) => ({ node, state: states.get(node.id) ?? "locked" }));
}
