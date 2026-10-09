import type { Part, Wire } from "../model/types";
import { createStore } from "../state/store";

/** The blueprint ghost currently shown on the canvas (parts are not real until built). */
export const ghost = createStore<{ parts: Part[]; wires: Wire[] } | { parts: never[]; wires: never[] }>({ parts: [], wires: [] });
export const clearGhost = () => ghost.set({ parts: [], wires: [] });

/** Die outlines (one per lane) for orders with a space constraint. */
export const dies = createStore<{ rects: { x: number; y: number; w: number; h: number; lane: number; fits: boolean }[] }>({ rects: [] });
