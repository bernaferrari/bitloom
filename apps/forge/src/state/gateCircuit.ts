import { buildGateCircuit } from "../model/gateCircuit";
import type { Project } from "../model/types";
import { activeCircuit, commit, editor, enterChip } from "./editor";
import { uid } from "./store";

/** The gate being looked inside, so leaving without a change can put the plain gate back. */
let peek: { chip: string; parent: string; part: string; before: Project; after: Project } | null = null;
let watching = false;

function watchPeek() {
  if (watching) return;
  watching = true;
  editor.subscribe(() => {
    const s = editor.get();
    if (!peek || s.active === peek.chip) return;
    const look = peek;
    peek = null;
    // Looked inside and changed nothing: the gate keeps its own shape and no undo step is left behind.
    if (s.active === look.parent && s.project === look.after && s.past[s.past.length - 1] === look.before)
      editor.set({ project: look.before, past: s.past.slice(0, -1), selection: [look.part] });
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
    watchPeek();
    peek = { chip: definition.id, parent: state.active, part: partId, before: state.project, after };
  }
  enterChip(partId);
  return true;
}
