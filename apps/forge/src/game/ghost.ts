import type { Circuit, Part, Project, Wire } from "../model/types";
import { createStore } from "../state/store";
import type { HintStep } from "./hintSteps";

/** The blueprint ghost currently shown on the canvas (parts are not real until built). */
export const ghost = createStore<{
  parts: Part[];
  wires: Wire[];
  chips?: Record<string, Circuit>;
  /** A picture hint shown one move at a time; without it the whole picture is drawn. */
  step?: HintStep | null;
}>({ parts: [], wires: [] });
export const clearGhost = () => ghost.set({ parts: [], wires: [], chips: undefined, step: undefined });

/** The project plus outlines of chips a picture hint draws but the player hasn't earned. */
export function withGhostChips(project: Project): Project {
  const { chips } = ghost.get();
  return chips && Object.keys(chips).length ? { ...project, circuits: { ...chips, ...project.circuits } } : project;
}

/** Die outlines (one per lane) for orders with a space constraint. */
export const dies = createStore<{ rects: { x: number; y: number; w: number; h: number; lane: number; fits: boolean }[] }>({ rects: [] });
