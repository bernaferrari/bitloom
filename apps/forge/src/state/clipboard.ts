import type { Circuit, Note, Part, Project, Wire } from "../model/types";
import { collectChip, rekeyBundle } from "../net/blueprint";
import { dependsOn } from "../model/chipDependencies";
import { uid } from "./store";
import type { Locale } from "../i18n";
import { clipboardSummaryText } from "./clipboardCopy";

/** A copy owns its chip definitions, so it remains usable after changing projects. */
export interface SelectionClipboard {
  project: string;
  parts: Part[];
  wires: Wire[];
  notes: Note[];
  circuits: Record<string, Circuit>;
}

export function captureSelection(project: Project, circuit: Circuit, selection: string[]): SelectionClipboard | null {
  const selected = new Set(selection);
  const parts = circuit.parts.filter((part) => selected.has(part.id));
  const notes = circuit.notes.filter((note) => selected.has(note.id));
  if (!parts.length && !notes.length) return null;
  const ids = new Set(parts.map((part) => part.id));
  const circuits: Record<string, Circuit> = {};
  for (const part of parts) {
    if (part.kind !== "chip") continue;
    const bundle = collectChip(project, String(part.props.circuit));
    if (bundle) Object.assign(circuits, bundle.circuits);
  }
  return structuredClone({
    project: project.id,
    parts,
    wires: circuit.wires.filter((wire) => ids.has(wire.from.part) && ids.has(wire.to.part)),
    notes,
    circuits,
  });
}

/** Prepare one complete paste. Internal boundary-part IDs stay scoped to their chip definition. */
export function preparePaste(source: SelectionClipboard, project: Project, offset: number): SelectionClipboard {
  const sameProject = source.project === project.id;
  const reusable: Record<string, Circuit> = {};
  const imported: Record<string, Circuit> = {};
  const visited = new Set<string>();
  const pending = source.parts.filter((part) => part.kind === "chip").map((part) => String(part.props.circuit));
  while (pending.length) {
    const id = pending.pop()!;
    if (visited.has(id)) continue;
    visited.add(id);
    const local = sameProject ? project.circuits[id] : undefined;
    const definition = local ?? source.circuits[id];
    if (!definition) continue;
    (local ? reusable : imported)[id] = definition;
    // A live definition owns its current dependencies, including removals since Copy.
    for (const part of definition.parts) if (part.kind === "chip") pending.push(String(part.props.circuit));
  }
  const circuitIds = new Map<string, string>();
  const bundle = rekeyBundle({ root: "", circuits: imported }, (old) => {
    const id = uid("c_");
    circuitIds.set(old, id);
    return id;
  });
  const ids = new Map<string, string>();
  const parts = source.parts.map((part) => {
    const id = uid("n_");
    ids.set(part.id, id);
    const circuit = part.kind === "chip" ? circuitIds.get(String(part.props.circuit)) : undefined;
    return {
      ...part,
      id,
      x: part.x + offset,
      y: part.y + offset,
      locked: false,
      props: { ...part.props, ...(circuit ? { circuit } : {}) },
    };
  });
  const wires = source.wires.map((wire): Wire => ({
    ...wire,
    id: uid("w_"),
    from: { part: ids.get(wire.from.part)!, pin: wire.from.pin },
    to: { part: ids.get(wire.to.part)!, pin: wire.to.pin },
    ...(wire.via ? { via: wire.via.map((point) => ({ x: point.x + offset, y: point.y + offset })) } : {}),
  }));
  const notes = source.notes.map((note) => ({ ...note, id: uid("t_"), x: note.x + offset, y: note.y + offset }));
  // Subsequent pastes reuse the definitions already imported into this destination.
  const circuits = { ...reusable, ...bundle.circuits };
  return { project: project.id, parts, wires, notes, circuits };
}

/** Check the effective, already re-keyed graph, so unrelated IDs in other projects remain safe. */
export function pasteWouldRecurse(prepared: SelectionClipboard, project: Project, active: string): boolean {
  const circuits = { ...project.circuits, ...prepared.circuits };
  return prepared.parts.some((part) => part.kind === "chip" && dependsOn(circuits, String(part.props.circuit), active));
}

/* ---------- System clipboard: copy in one tab or window, paste in another ---------- */

/** The marker that tells a Forge copy apart from any other text on the clipboard. */
export const CLIPBOARD_MARKER = "forge-selection";
export const CLIPBOARD_VERSION = 1;
const MAX_CLIPBOARD_CHARS = 4_000_000;
/** The pasted parts travel as the main circuit of a throwaway project, so the share validators check them. */
const ROOT = "forge-clipboard-root";

/** A short line for people: pasting into a chat or a note says what this is. */
export function clipboardSummary(clip: SelectionClipboard, locale: Locale = "en"): string {
  return clipboardSummaryText(locale, { parts: clip.parts.length, wires: clip.wires.length });
}

/** text/plain JSON with a marker and a summary: readable anywhere, exact when pasted back into Forge. */
export function encodeClipboard(clip: SelectionClipboard, locale: Locale = "en"): string {
  return JSON.stringify({ forge: CLIPBOARD_MARKER, v: CLIPBOARD_VERSION, summary: clipboardSummary(clip, locale), ...clip });
}

/**
 * Untrusted clipboard text → a clean copy, or null. Anything that is not exactly a Forge copy (other
 * text, a newer format, broken JSON, parts the simulator can't build, wires to missing parts) is refused.
 */
export function decodeClipboard(text: string, readProject: (raw: unknown) => { ok: true; project: Project } | { ok: false }): SelectionClipboard | null {
  if (typeof text !== "string" || text.length > MAX_CLIPBOARD_CHARS || !text.includes(CLIPBOARD_MARKER)) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const data = raw as Record<string, unknown>;
  if (data.forge !== CLIPBOARD_MARKER || data.v !== CLIPBOARD_VERSION) return null;
  if (typeof data.project !== "string" || data.project.length > 80) return null;
  if (!Array.isArray(data.parts) || !Array.isArray(data.wires) || !Array.isArray(data.notes)) return null;
  const circuits = data.circuits ?? {};
  if (!circuits || typeof circuits !== "object" || Array.isArray(circuits) || ROOT in circuits) return null;
  if (!data.parts.length && !data.notes.length) return null;
  const result = readProject({ name: "Clipboard", main: ROOT, circuits: { ...circuits, [ROOT]: { name: ROOT, parts: data.parts, wires: data.wires, notes: data.notes } } });
  if (!result.ok) return null;
  const root = result.project.circuits[ROOT];
  if (!root) return null;
  // Every wire must join two of the copied parts, and every copied chip must bring its definition.
  const ids = new Set(root.parts.map((part) => part.id));
  if (root.parts.length !== data.parts.length || root.wires.length !== data.wires.length) return null;
  if (root.wires.some((wire) => !ids.has(wire.from.part) || !ids.has(wire.to.part))) return null;
  const definitions = Object.fromEntries(Object.entries(result.project.circuits).filter(([id]) => id !== ROOT));
  if (root.parts.some((part) => part.kind === "chip" && !definitions[String(part.props.circuit)])) return null;
  return { project: data.project, parts: root.parts, wires: root.wires, notes: root.notes, circuits: definitions };
}
