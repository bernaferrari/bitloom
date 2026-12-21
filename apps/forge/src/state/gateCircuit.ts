import { buildGateCircuit, wrappedGate } from "../model/gateCircuit";
import type { Project } from "../model/types";
import { activeCircuit, commit, editor, enterChip } from "./editor";
import { rememberExploration } from "./explorationSnapshot";
import { uid } from "./store";

/** The gate being looked inside, so leaving without a change can put the plain gate back. */
const peeks: { chip: string; parent: string; part: string; before: Project; after: Project }[] = [];
let watching = false;

function watchPeek() {
  if (watching) return;
  watching = true;
  editor.subscribe(() => {
    while (peeks.length) {
      const s = editor.get(), look = peeks.at(-1)!;
      if (s.active === look.chip || s.trail.includes(look.chip)) return;
      peeks.pop();
      // Unwind untouched nested explorations too, including a breadcrumb jump to the root.
      if (s.project === look.after && s.past[s.past.length - 1] === look.before) {
        editor.set({ project: look.before, past: s.past.slice(0, -1), selection: s.active === look.parent ? [look.part] : s.selection });
        return;
      }
    }

  });
}

/** Replace one occurrence, keeping its identity, boundary pin ids, and every external wire. */
export function openGateCircuit(partId: string) {
  const state = editor.get(), source = activeCircuit(state);
  const part = source.parts.find(candidate => candidate.id === partId);
  if (!part || part.locked) return false;
  const definition = buildGateCircuit(part, state.project, uid("c_"));
  if (!definition) return false;
  commit((circuit, project) => ({ ...project, circuits: { ...project.circuits, [definition.id]: definition,
    [circuit.id]: { ...circuit, parts: circuit.parts.map(candidate => candidate.id === partId
      ? { ...candidate, kind: "chip", props: { circuit: definition.id }, label: candidate.label || definition.name } : candidate) } } }));
  const after = editor.get().project;
  if (after !== state.project) {
    rememberExploration(after, state.project);
    watchPeek();
    peeks.push({ chip: definition.id, parent: state.active, part: partId, before: state.project, after });
  }
  enterChip(partId);
  return true;
}

/** Explicitly unwrap a proven, unchanged legacy gate wrapper. Existing wires retain their IDs. */
export function restoreGateSymbol(partId: string) {
  const s = editor.get(), c = activeCircuit(s), part = c.parts.find(p => p.id === partId);
  const restored = part && !part.locked ? wrappedGate(part, s.project) : null;
  if (!restored || part?.kind !== "chip") return false;
  commit(c => ({ ...c, parts: c.parts.map(p => p.id === partId ? restored : p) }));
  return true;
}
