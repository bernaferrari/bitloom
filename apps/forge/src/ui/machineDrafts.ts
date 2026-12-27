import type { Side } from "../game/duoPrograms";
import type { Project } from "../model/types";

export interface MachineDrafts {
  pipeline?: string;
  duo?: Record<Side, string>;
  pixel?: { gpu?: string; cpu?: string };
}

let changed: ((project: Project) => void) | undefined;
export function onDraftChanged(notify: (project: Project) => void) {
  changed = notify;
}

// ROM props survive layout, wiring and timing edits. Loading a program replaces
// them, so undo can recover the old text. Copies with the same ROM are isolated.
const romKey = (p: Project) =>
  p.circuits.ifetch?.parts.find((part) => part.id === "program" && part.kind === "rom")?.props ?? p;

function drafts<T>() {
  const programs = new WeakMap<object, Map<string, T>>();
  function put(p: Project, text: T) {
    const key = romKey(p);
    const entries = programs.get(key) ?? new Map<string, T>();
    entries.set(p.id, text);
    programs.set(key, entries);
  }
  return {
    get: (p: Project) => programs.get(romKey(p))?.get(p.id),
    has: (p: Project) => !!programs.get(romKey(p))?.has(p.id),
    set(p: Project, text: T) {
      put(p, text);
      changed?.(p);
    },
    delete(p: Project) {
      programs.get(romKey(p))?.delete(p.id);
      changed?.(p);
    },
    hydrate: put,
  };
}

export const pipelineDrafts = drafts<string>();
export const duoDrafts = drafts<Record<Side, string>>();
export const pixelDrafts = drafts<NonNullable<MachineDrafts["pixel"]>>();

export function readMachineDrafts(p: Project): MachineDrafts | undefined {
  const pipeline = pipelineDrafts.get(p);
  const duo = duoDrafts.get(p);
  const pixel = pixelDrafts.get(p);
  if (pipeline !== undefined || duo || pixel) return { pipeline, duo, pixel };
}

export function restoreMachineDrafts(p: Project, sources?: MachineDrafts) {
  if (sources?.pipeline !== undefined) pipelineDrafts.hydrate(p, sources.pipeline);
  if (sources?.duo) duoDrafts.hydrate(p, sources.duo);
  if (sources?.pixel) pixelDrafts.hydrate(p, sources.pixel);
}

export function keepMachineDrafts(before: Project, after: Project) {
  const pipeline = pipelineDrafts.get(before),
    duo = duoDrafts.get(before),
    pixel = pixelDrafts.get(before);
  if (pipeline !== undefined && !pipelineDrafts.has(after)) pipelineDrafts.set(after, pipeline);
  if (duo && !duoDrafts.has(after)) duoDrafts.set(after, duo);
  if (pixel && !pixelDrafts.has(after)) pixelDrafts.set(after, pixel);
}
