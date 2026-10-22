import { buildGateCircuit } from "../model/gateCircuit";
import { activeCircuit, commit, editor, enterChip } from "./editor";
import { uid } from "./store";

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
  enterChip(partId);
  return true;
}
