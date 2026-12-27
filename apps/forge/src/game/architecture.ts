import { instructionPaths } from "./instructionPath";
import { buildPipelineCpu, prefixProgram } from "./pipelineCpu";
import { calculation, hardwareTrace, recordPipeline, type PipelineFrame } from "./pipelineSignals";
import { pipelineWords, translateWord, listing, mixedLoop } from "./isaBridge";
import type { Project } from "../model/types";

export { designExamples } from "./labMarkers";
export function hybridCycle(p: Project) {
  const pc = pipelineWords(p).findIndex((word) => translateWord(word));
  return hardwareTrace(p).reduce(
    (cycle, f, i) => (f.executing === pc && f.words[f.layout.ex] ? i : cycle),
    0,
  );
}
export const wrongPath = `addiu $1, $0, 7
beq $1, $1, 4
sw $1, 4($0)
sw $1, 8($0)
sw $1, 12($0)
sw $1, 16($0)
sw $1, 0($0)
beq $0, $0, -1`;
export const mixedPrefix = listing(prefixProgram).replace(
  "addu $t3, $t3, $t2",
  "arm.add r11, r11, r10",
);
export const lessons = [
  {
    name: "Prefix sums",
    source: listing(prefixProgram),
    goal: "Sum 8 through 1. Why does each extra stage cost 15 cycles?",
  },
  {
    name: "Skip four stores",
    source: wrongPath,
    goal: "Only byte 0 should receive 7. Add a buffer, then disable flushing and find the extra store.",
  },
  {
    name: "MIPS + Arm",
    source: mixedLoop,
    goal: "MIPS counts down from 5. An Arm ADD accumulates the total in R2. Look for 15 at byte 0.",
  },
  {
    name: "Arm prefix sums",
    source: mixedPrefix,
    goal: "Load each word with MIPS and add it with Arm. Follow R11 to see the running total reach 36.",
  },
];

function effects(history: PipelineFrame[]) {
  // Keep the order within each stream. Memory and WB are a cycle apart.
  const stores: { text: string; cycle: number }[] = [],
    writes: typeof stores = [];
  let unknown = false;
  history.forEach((f, cycle) => {
    if (f.store) {
      if (f.address === null || f.value === null) unknown = true;
      stores.push({ text: "RAM[" + f.address + "] ← " + f.value, cycle });
    }
    if (f.reg) {
      if (f.write === null) unknown = true;
      writes.push({ text: "$" + f.reg + " ← " + f.write, cycle });
    }
  });
  const complete = !unknown && !history.some((f) => f.fault) && history.at(-3)?.halt;
  return {
    stores,
    writes,
    complete,
    cycles: history.length - 1,
    branches: history.filter((f) => f.events.includes("redirect")).length,
  };
}

const cache = new WeakMap<PipelineFrame[], ReturnType<typeof measure>>();
function measure(p: Project, trace: PipelineFrame[]) {
  const words = pipelineWords(p);
  const standard = buildPipelineCpu(words.map((w) => translateWord(w)?.word ?? w));
  const groups = new Map<number, Array<{ cycle: number; expression: string; word: number }>>();
  trace.forEach((f, cycle) => {
    const pc = f.executing,
      calc = calculation(f);
    if (pc == null || !calc) return;
    const rows = groups.get(pc) ?? [];
    rows.push({ cycle, expression: calc.expression, word: f.words[f.layout.ex]! });
    groups.set(pc, rows);
  });
  const reference = effects(recordPipeline(standard)),
    actual = effects(trace);
  const errors: { expected: string; actual: string; cycle: number; stage: number }[] = [];
  for (const stream of ["stores", "writes"] as const) {
    const a = actual[stream],
      b = reference[stream];
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (a[i]?.text !== b[i]?.text) {
        errors.push({
          stage: trace[0]!.layout.ex + (stream === "stores" ? 1 : 2),
          expected: b[i]?.text ?? "No " + (stream === "writes" ? "write" : "store"),
          actual: a[i]?.text ?? "Missing",
          cycle: a[i]?.cycle ?? actual.cycles,
        });
        break;
      }
    }
  }
  const error = errors.sort((a, b) => a.cycle - b.cycle)[0];
  const path = error && instructionPaths(trace).cycles[error.cycle]?.[error.stage];
  const leak = path?.find(
    (v) => v.stage < trace[v.cycle]!.layout.ex && trace[v.cycle]!.take && v.state === "advance",
  );
  const pc = path?.[0] && trace[path[0].cycle]?.pc;
  const escaped =
    leak && pc != null ? { cycle: leak.cycle, stage: leak.stage, pc: pc * 4 } : undefined;
  return {
    groups,
    actual,
    reference,
    error,
    escaped,
    complete: !!(actual.complete && reference.complete),
  };
}
export function measurePipeline(p: Project) {
  const trace = hardwareTrace(p);
  let report = cache.get(trace);
  if (!report) {
    report = measure(p, trace);
    cache.set(trace, report);
  }
  return report;
}
