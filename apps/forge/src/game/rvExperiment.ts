import type { Project } from "../model/types";
import { instruction } from "./mips";
import { configureRV, settings, sizes } from "./rvHardware";
import { referenceRV } from "./rvReference";
import { rvDecode, nativeRV } from "./rvProgram";
import { pipelineWords } from "./isaBridge";

import {
  hardwareTrace,
  recordPipeline,
  type PipelineFrame,
  type PipelineObserver,
} from "./pipelineSignals";

type Event = { cycle: number; stage: number; value: string };
function effects(trace: PipelineFrame[]) {
  const writes: Event[] = [],
    stores: Event[] = [];
  trace.forEach((f, cycle) => {
    if (f.reg)
      writes.push({ cycle, stage: f.layout.ex + 2, value: "x" + f.reg + " ← " + (f.write ?? "X") });
    if (f.store)
      stores.push({
        cycle,
        stage: f.layout.ex + 1,
        value: "RAM[" + f.address + "] ← " + (f.value ?? "X"),
      });
  });
  return { writes, stores };
}
// Compare retired effects in order, independent of pipeline depth and miss latency.
// Only attribute a bad operand when the source register and producing instruction
// agree. A matching bypass comparator alone does not prove the mux selected it.
function diagnose(trace: PipelineFrame[], reference: ReturnType<typeof referenceRV>) {
  const baseline = reference.steps;
  let n = 0;
  for (const [cycle, f] of trace.entries()) {
    const word = f.words[f.layout.ex];
    if (!word || f.blocked) continue;
    const expected = baseline[n++];
    if (!expected || 4 * f.executing! !== expected.pc || (f.native && expected.word !== word))
      return;
    const op = rvDecode(expected.word)!;
    for (const lane of ["A", "B"] as const) {
      if (lane === "B" && !op.rt) continue;
      const reg = lane === "A" ? op.rs : op.rt;
      const key = lane === "A" ? "left" : "right";
      if (f[key] === expected[key]) continue;
      const mem = f.words[f.layout.ex + 1];
      const prev = mem ? instruction(mem) : undefined;
      const dst =
        f.native && mem
          ? rvDecode(mem)?.rd
          : prev?.op === 0
            ? prev.rd
            : prev?.op === 9
              ? prev.rt
              : 0;
      const producer =
        dst && dst === reg && f.loaded === expected[key]
          ? "Memory"
          : f.reg === reg && f.write === expected[key]
            ? "Write back"
            : undefined;
      return {
        cycle,
        stage: f.layout.ex,
        lane,
        reg,
        pc: 4 * f.executing!,
        found: f[key],
        needed: expected[key],
        producer,
      };
    }
  }
}
// Track dynamic calls, including repeated executions of the same jal.
// A suspended Execute stage owns one entry until the response arrives.
type Call = {
  cycle: number;
  depth: number;
  pc: number;
  target: number;
  link: number;
  sp: number;
  returned?: number;
  to?: number;
};
function callsIn(trace: PipelineFrame[]) {
  const calls: Call[] = [],
    stack: Call[] = [];
  let sp = 0;
  for (const [cycle, f] of trace.entries()) {
    if (!f.native || f.blocked) continue;
    if (f.reg === 2 && f.write != null) sp = f.write;
    if (!f.take || f.trap || f.executing == null || f.target == null) continue;
    const op = rvDecode(f.words[f.layout.ex] ?? 0);
    if (!op || !(op.op === 111 || op.op === 103)) continue;
    const pc = f.executing * 4,
      target = f.target * 4;
    if (op.op === 103 && !op.rd && (op.rs === 1 || op.rs === 5)) {
      const call = stack.at(-1);
      if (call && call.link === op.rs) {
        call.returned = cycle;
        call.to = target;
        stack.pop();
      }
    } else if (op.rd === 1 || op.rd === 5) {
      const prior = rvDecode(f.words[f.layout.ex + 1] ?? 0);
      const call = {
        cycle,
        depth: stack.length,
        pc,
        target,
        link: op.rd,
        sp: prior?.rd === 2 ? (f.loaded ?? sp) : sp,
      };
      stack.push(call);
      calls.push(call);
    }
  }
  return calls;
}
function simulate(
  p: Project,
  reference: ReturnType<typeof referenceRV>,
  trace = recordPipeline(p),
) {
  const expected = reference,
    actual = effects(trace);
  const differences = [];
  for (const stream of ["stores", "writes"] as const) {
    const a = actual[stream],
      b = expected[stream];
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (a[i]?.value !== b[i]?.value) {
        differences.push({
          observed: a[i]?.value ?? "Missing",
          expected: b[i]?.value ?? "None",
          cycle: a[i]?.cycle ?? trace.length - 1,
          stage: a[i]?.stage,
        });
        break;
      }
    }
  }
  // A wrong redirect can leave registers unchanged, for example a loop
  // whose only instruction is a jump. Compare executed PCs as well.
  let next = 0;
  for (const [cycle, f] of trace.entries()) {
    if (!f.native || f.blocked || !f.words[f.layout.ex]) continue;
    const step = reference.steps[next++];
    if (step && f.executing != null && step.pc !== 4 * f.executing) {
      differences.push({
        cycle,
        stage: f.layout.ex,
        expected: "PC " + step.pc,
        observed: "PC " + 4 * f.executing,
      });
      break;
    }
    if (f.halt || f.trap) break;
  }
  const stop = trace.at(-3);
  const trap = stop?.trap;
  const end = stop?.halt ? "halt" : trap;
  if (end && reference.stop !== end)
    differences.push({
      expected: reference.stop || "Running",
      observed: end,
      cycle: trace.length - 3,
      stage: stop?.layout.ex,
    });
  const error = differences.sort((a, b) => a.cycle - b.cycle)[0];
  const invalid = trace.findIndex(
    (f) => !f.native && f.data && f.address != null && (f.address % 4 !== 0 || f.address > 1020),
  );
  const complete =
    invalid === -1 &&
    (end === "halt" || end === "Environment call" || end === "Breakpoint") &&
    end === reference.stop &&
    !trace.some((f) => f.fault || (f.store && f.value == null) || (f.reg && f.write == null));
  const transactions = trace.flatMap((f, cycle) =>
    f.data && !f.dataAge
      ? [
          {
            ...f.data,
            cycle,
            delay: f.blocked ? f.dataDelay : 0,
            store: !!f.storing,
            value: f.storing ? f.value : trace[cycle + (f.blocked ? f.dataDelay : 0)]?.loaded,
          },
        ]
      : [],
  );
  const misses = trace.flatMap((f, cycle) =>
    f.fetch?.miss && !f.fetchAge ? [{ ...f.fetch, cycle }] : [],
  );
  return {
    calls: callsIn(trace),
    trap,
    stop,
    waitCycles: trace.filter((f) => f.blocked).length,
    lines: settings(p).lines,
    cycles: trace.length - 1,
    trace,
    transactions,
    misses,
    dataMisses: transactions.filter((t) => t.miss).length,
    reads: transactions.filter((t) => !t.store).length,
    actual,
    error,
    invalid,
    complete,
    diagnosis: error ? diagnose(trace, reference) : undefined,
  };
}
function compare(p: Project, trace: PipelineFrame[]) {
  const rom = pipelineWords(p);
  const bad = nativeRV(p) ? -1 : rom.findIndex((w) => !rvDecode(w));
  const reference = referenceRV(rom);
  const live = simulate(p, reference, trace);
  // Following an instruction on the canvas needs only the live run. The
  // Design panel asks for the comparison rows when it shows the cache table.
  let rows: (typeof live)[] | undefined;
  return {
    live,
    bad,
    get rows() {
      return (rows ??= p.circuits.rvCache?.parts.some((q) => q.kind === "const" && q.id === "mask")
        ? sizes.map((lines) =>
            lines === live.lines ? live : simulate(configureRV(p, { lines }), reference),
          )
        : [live]);
    },
  };
}
const cache = new WeakMap<PipelineFrame[], ReturnType<typeof compare>>();
export function rvExperiment(p: Project) {
  const trace = hardwareTrace(p);
  const result = cache.get(trace) ?? compare(p, trace);
  cache.set(trace, result);
  return result;
}

// Sample extra internal nets from the same uncached execution that the
// sequential reference checks. No second run or mutable editor state.
export function observeRV(p: Project, observe: PipelineObserver) {
  return compare(p, recordPipeline(p, observe)).live;
}

// Run one ROM against the current hardware, without the alternative cache
// configurations used by the Design panel or touching the editor's engine.
export function checkRVProgram(p: Project) {
  const run = simulate(p, referenceRV(pipelineWords(p)));
  return {
    cycles: run.cycles,
    passed: run.complete && !run.error,
    issue: run.error
      ? "Cycle " +
        run.error.cycle +
        " · " +
        run.error.observed +
        " instead of " +
        run.error.expected
      : !run.complete
        ? (run.trap ?? "No complete trace")
        : undefined,
  };
}
