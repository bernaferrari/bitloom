import { getProgress } from "../state/storage";
import { readDone, sectionDone } from "./progress";
import { TOPICS } from "./syllabus";

// Only the step IDs are needed to count progress before the interactive lessons
// load. Journey.test checks this index against the actual course, including labs.
export const deferredSteps: Record<string, string[]> = {
  isa: ["encode", "decode", "predict"],
  asm: ["first", "add", "loops", "mul", "arrays"],
  models: ["tm", "increment", "decide", "fsm-limit", "halting"],
  compilers: ["explorer", "beat"],
  stacks: ["call", "recursion"],
  beta: ["follow", "control", "rom", "traps"],
  memory: ["pyramid", "locality", "direct", "assoc", "write"],
  pipebeta: ["stages", "hazards", "bypass", "loaduse", "branches"],
  vm: ["mmu", "replace", "tlb", "protect"],
  os: ["timer", "switch", "schedule", "modes"],
  io: ["poll", "handler", "mmio", "prio"],
  sync: ["race", "semaphores", "deadlock", "buffer"],
  comm: ["bus", "topology", "handshake"],
  parallel: ["amdahl", "simd", "divergence", "coherence", "gpu"],
};

export function lessonStepTotals() {
  const completed = readDone();
  const solved = getProgress();
  let done = 0;
  let total = 0;
  for (const topic of TOPICS) {
    const steps = deferredSteps[topic.id]?.map((id) => ({ id })) ?? topic.sections;
    total += steps.length;
    done += steps.filter((step) => sectionDone(topic, step, completed, solved)).length;
  }
  return { done, total };
}
