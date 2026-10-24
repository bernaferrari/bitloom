import { MINIBETA, loadIsa, notifyIsa } from "./persist";
import { listProjects, loadStored } from "../state/storage";
import type { Project } from "../model/types";
import { cpuPins } from "./bench";
import { PRESETS, type IsaSpec, type PresetId } from "./spec";

/**
 * Instruction sets are saved per CPU: "minibeta" is the Mini-Beta from the CPU chapter (the one
 * you built, or the simulator until you do), any other id is a project of yours whose board has
 * CPU pins (INSTR, PC, OUT, OUTEN). Share links carry the set with the project.
 */

export { MINIBETA, isaVersion, loadIsa, onIsaChange, saveIsa } from "./persist";
const CURRENT = "forge:isa:current";

/** The set for a CPU, or the preset that best fits its instruction width. */
export function isaFor(cpu: string, instrBits?: number): IsaSpec {
  const saved = loadIsa(cpu);
  if (saved) return saved;
  const preset: PresetId = cpu === MINIBETA ? "minibeta" : instrBits === 8 ? "overture" : instrBits === 32 ? "leg" : instrBits === 16 ? "minibeta" : "blank";
  return PRESETS[preset]();
}

export function currentCpu(): string {
  try {
    return localStorage.getItem(CURRENT) ?? MINIBETA;
  } catch {
    return MINIBETA;
  }
}
export function setCurrentCpu(cpu: string) {
  try {
    localStorage.setItem(CURRENT, cpu);
  } catch {
    /* ignore */
  }
  notifyIsa();
}

export interface CpuTarget {
  id: string;
  name: string;
  instrBits?: number;
  /** Loads the board to run programs on (null: the Mini-Beta simulator). */
  project: () => Project | null;
}

/** Your projects that can run programs: the ones with CPU pins on their main board. */
export function projectTargets(): CpuTarget[] {
  const out: CpuTarget[] = [];
  for (const meta of listProjects().slice(0, 60)) {
    if (meta.levelId) continue;
    const p = loadStored(meta.id);
    if (!p) continue;
    const pins = cpuPins(p);
    if (pins.ok) out.push({ id: p.id, name: p.name, ...(pins.instrBits ? { instrBits: pins.instrBits } : {}), project: () => loadStored(p.id) });
  }
  return out;
}
