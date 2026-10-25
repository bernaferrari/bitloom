import type { Project } from "../model/types";
import { activeCircuit, editor } from "../state/editor";
import { createStore } from "../state/store";
import type { ProbeFormat } from "./valueBases";

/*
 * Pinned value badges on wires, Forge's answer to Logisim's Probe: a small mono tag that sits on the
 * wire like a cable marker and shows its live value. Probes are a view of the design, never part of
 * it, so they live beside the project (per project id, in this browser) and never change what it computes.
 */

export type WireProbes = Readonly<Record<string, ProbeFormat>>;
const STORAGE = "forge:wire-probes";
const MAX_PROJECTS = 40;

function read(): Record<string, WireProbes> {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE) ?? "{}") as unknown;
    return raw && typeof raw === "object" ? (raw as Record<string, WireProbes>) : {};
  } catch {
    return {};
  }
}

export const wireProbeStore = createStore<{ byProject: Record<string, WireProbes> }>({ byProject: read() });

function write(projectId: string, probes: WireProbes) {
  const byProject = { ...wireProbeStore.get().byProject };
  if (Object.keys(probes).length) byProject[projectId] = probes;
  else delete byProject[projectId];
  const ids = Object.keys(byProject);
  for (const old of ids.slice(0, Math.max(0, ids.length - MAX_PROJECTS))) delete byProject[old];
  wireProbeStore.set({ byProject });
  try {
    localStorage.setItem(STORAGE, JSON.stringify(byProject));
  } catch {
    /* storage full or blocked: probes still work for this session */
  }
}

export const probesOf = (projectId: string): WireProbes => wireProbeStore.get().byProject[projectId] ?? {};

const onBoard = (id: string) => activeCircuit().wires.some((w) => w.id === id);

/** Pin a value badge on each wire, or unpin them all when every one already has one. */
export function toggleWireProbe(ids: readonly string[], projectId = editor.get().project.id) {
  const wires = ids.filter(onBoard);
  if (!wires.length) return false;
  const current = probesOf(projectId);
  const next: Record<string, ProbeFormat> = { ...current };
  const allPinned = wires.every((id) => id in current);
  for (const id of wires) {
    if (allPinned) delete next[id];
    else next[id] ??= "hex";
  }
  write(projectId, next);
  return !allPinned;
}

export function isProbed(id: string, projectId = editor.get().project.id) {
  return id in probesOf(projectId);
}

/** Click a badge: hex → dec → bin → signed → hex. */
export function cycleProbeFormat(id: string, projectId = editor.get().project.id) {
  const current = probesOf(projectId);
  const format = current[id];
  if (!format) return;
  const order: ProbeFormat[] = ["hex", "dec", "bin", "signed"];
  write(projectId, { ...current, [id]: order[(order.indexOf(format) + 1) % order.length]! });
}

export function setProbeFormat(ids: readonly string[], format: ProbeFormat, projectId = editor.get().project.id) {
  const current = probesOf(projectId);
  const next = { ...current };
  for (const id of ids) if (id in next) next[id] = format;
  write(projectId, next);
}

/** A deleted wire takes its probe with it (in any circuit of the project). */
export function pruneProbes(project: Project) {
  const current = probesOf(project.id);
  const ids = Object.keys(current);
  if (!ids.length) return;
  const alive = new Set<string>();
  for (const circuit of Object.values(project.circuits)) for (const wire of circuit.wires) alive.add(wire.id);
  if (ids.every((id) => alive.has(id))) return;
  write(project.id, Object.fromEntries(Object.entries(current).filter(([id]) => alive.has(id))));
}
