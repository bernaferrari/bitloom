import { rvOrigins } from "../game/rvOrigins";
import { rvExperiment } from "../game/rvExperiment";
import { isRV } from "../game/rvProgram";
import { designExamples, hybridCycle } from "../game/architecture";
import type { Project } from "../model/types";
import { createStore, useStore } from "../state/store";
import { instructionPaths } from "../game/instructionPath";
import { hardwareTrace, type PipelineFrame } from "../game/pipelineSignals";

// Keep the inspector, timing diagram and circuit on one fetch event. Refetching
// the same PC after a branch produces a different path.
function forProject(project: Project, frames: PipelineFrame[]) {
  const trace = instructionPaths(frames);
  const live = isRV(project) ? rvExperiment(project).live : undefined;
  const error = live?.error;
  const origins = frames[0]?.native ? rvOrigins(frames, trace.paths) : undefined;
  const path =
    error?.stage != null
      ? trace.cycles[error.cycle]?.[error.stage]
      : designExamples.get(project) === "hybrid"
        ? trace.cycles[hybridCycle(project)]?.[frames[0]!.layout.ex]
        : undefined;
  const selected = path ? trace.paths.indexOf(path) : null;
  const view = createStore<{ selected: number | null; timing: boolean }>({
    selected,
    timing: selected !== null,
  });
  return { frames, ...trace, view, origins, live };
}
const sessions = new WeakMap<PipelineFrame[], ReturnType<typeof forProject>>();
const empty = createStore<{ selected: number | null; timing: boolean }>({
  selected: null,
  timing: false,
});
function forTrace(project: Project) {
  const frames = hardwareTrace(project);
  let session = sessions.get(frames);
  if (!session) {
    session = forProject(project, frames);
    sessions.set(frames, session);
  }
  return session;
}
export function useFollowedStage(project: Project | null, cycle: number) {
  const trace = project ? forTrace(project) : null;
  const selected = useStore(trace?.view ?? empty, (s) => s.selected);
  return selected === null
    ? undefined
    : trace?.paths[selected]?.find((v) => v.cycle === cycle)?.stage;
}
export function usePipelineTrace(project: Project) {
  const { paths, cycles, frames, view, origins, live } = forTrace(project);
  const { selected, timing } = useStore(view, (s) => s);
  function current(cycle: number) {
    const slots = cycles[Math.min(cycle, cycles.length - 1)];
    const ex = frames[0]!.layout.ex;
    const path =
      (frames[cycle]?.hold ? slots?.[ex - 1] : undefined) ??
      slots?.[ex] ??
      slots?.[ex - 1] ??
      slots?.find(Boolean);
    return path ? paths.indexOf(path) : null;
  }
  return {
    paths,
    cycles,
    frames,
    view,
    selected,
    timing,
    current,
    origins,
    live,
    execution: selected === null ? undefined : origins?.get(selected),
    route: selected === null ? undefined : paths[selected],
  };
}

// Changing the depth or memory latency shifts every subsequent cycle.
// Align the same visit to the same instruction, never just the cycle number.
export function compareRepair(previous: Project, next: Project) {
  const before = forTrace(previous);
  const error = before.live?.error;
  if (error?.stage == null || !before.origins) return;
  const path = before.cycles[error.cycle]?.[error.stage];
  const old = path && before.origins.get(before.paths.indexOf(path));
  if (!old?.result || old.result.cycle !== error.cycle) return;
  const after = forTrace(next);
  if (!after.live?.complete || after.live.error || !after.origins) return;
  const match = [...after.origins.values()].find(
    (v) => v.pc === old.pc && v.pass === old.pass && v.word === old.word,
  );
  if (
    !match?.result ||
    match.result.label !== old.result.label ||
    match.result.label + " ← " + match.result.value !== error.expected
  )
    return;
  after.view.set({ selected: match.index, timing: true });
  return { before: old, after: match, cycle: match.result.cycle };
}
