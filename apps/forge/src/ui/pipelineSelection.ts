import { rvExperiment } from "../game/rvExperiment";
import { isRV } from "../game/rvProgram";
import { designExamples, hybridCycle } from "../game/architecture";
import type { Project } from "../model/types";
import { createStore, useStore } from "../state/store";
import { instructionPaths } from "../game/instructionPath";
import { hardwareTrace } from "../game/pipelineSignals";

// Keep the inspector, timing diagram and circuit on one fetch event. Refetching
// the same PC after a branch produces a different path.
function forProject(project: Project) {
  const frames = hardwareTrace(project);
  const trace = instructionPaths(frames);
  const error = isRV(project) ? rvExperiment(project).live.error : undefined;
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
  return { frames, ...trace, view };
}
const sessions = new WeakMap<Project, ReturnType<typeof forProject>>();
const empty = createStore<{ selected: number | null; timing: boolean }>({
  selected: null,
  timing: false,
});
function forTrace(project: Project) {
  let session = sessions.get(project);
  if (!session) {
    session = forProject(project);
    sessions.set(project, session);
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
  const { paths, cycles, frames, view } = forTrace(project);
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
    route: selected === null ? undefined : paths[selected],
  };
}
