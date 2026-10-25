import * as Y from "yjs";
import type { Project } from "../model/types";
import { readProject } from "../state/share";

export interface PinnedComment { id: string; circuit: string; part: string; author: string; text: string; resolved: boolean; at: number }
const encode = (value: unknown) => JSON.stringify(value);
/** Entity fields are independent CRDT keys: moving A never overwrites a peer's edit to B. */
export class ForgeRoomDocument {
  readonly fields: Y.Map<string>;
  readonly comments: Y.Map<PinnedComment>;
  readonly origin = {};
  readonly undoManager: Y.UndoManager;
  constructor(readonly doc: Y.Doc = new Y.Doc()) {
    this.fields = doc.getMap("forge:fields");
    this.comments = doc.getMap("forge:comments");
    this.undoManager = new Y.UndoManager([this.fields, this.comments], { trackedOrigins: new Set([this.origin]), captureTimeout: 300 });
  }
  write(project: Project, previous?: Project) {
    const next = flatten(project), before = previous ? flatten(previous) : new Map<string, string>();
    this.doc.transact(() => {
      for (const [key, value] of next) if (before.get(key) !== value && this.fields.get(key) !== value) this.fields.set(key, value);
      for (const key of before.keys()) if (!next.has(key)) this.fields.delete(key);
    }, this.origin);
  }
  read(): Project | null {
    const raw: Record<string, unknown> = Object.create(null), circuits: Record<string, Record<string, unknown>> = Object.create(null);
    for (const [key, value] of this.fields) {
      let path: string[], parsed: unknown;
      try { path = JSON.parse(key); parsed = JSON.parse(value); } catch { continue; }
      if (!Array.isArray(path) || !path.every(key => typeof key === "string" && !["__proto__", "constructor", "prototype"].includes(key))) continue;
      if (path[0] === "project" && path.length === 2) raw[path[1]!] = parsed;
      else if (path[0] === "circuit" && (path.length === 3 || (path.length === 5 && ["parts", "wires", "notes"].includes(path[2]!)))) {
        const circuit = circuits[path[1]!] ??= { parts: Object.create(null), wires: Object.create(null), notes: Object.create(null) };
        if (path.length === 3) { if (!["parts", "wires", "notes"].includes(path[2]!)) circuit[path[2]!] = parsed; }
        else {
          const collection = circuit[path[2]!] as Record<string, Record<string, unknown>>;
          const entity = collection[path[3]!] ??= Object.create(null);
          entity[path[4]!] = parsed;
        }
      }
    }
    if (typeof raw.id !== "string" || typeof raw.main !== "string" || !circuits[raw.main]) return null;
    const candidate = { ...raw, circuits: Object.fromEntries(Object.entries(circuits).map(([id, circuit]) => [id, { ...circuit, parts: Object.values(circuit.parts as object).filter((part: any) => part.id), wires: Object.values(circuit.wires as object).filter((wire: any) => wire.id), notes: Object.values(circuit.notes as object).filter((note: any) => note.id) }])) };
    const validated = readProject(candidate);
    return validated.ok ? { ...validated.project, id: raw.id, updatedAt: typeof raw.updatedAt === "number" && Number.isFinite(raw.updatedAt) ? raw.updatedAt : 0 } : null;
  }
  listComments(): PinnedComment[] {
    return [...this.comments.values()].filter((value): value is PinnedComment => {
      if (!value || typeof value !== "object") return false;
      return [value.id, value.circuit, value.part, value.author, value.text].every(field => typeof field === "string")
        && value.author.length <= 80 && value.text.length <= 2000 && typeof value.resolved === "boolean" && Number.isFinite(value.at);
    });
  }
  comment(comment: PinnedComment) { this.doc.transact(() => this.comments.set(comment.id, comment), this.origin); }
  resolve(id: string) { const comment = this.comments.get(id); if (comment) this.comment({ ...comment, resolved: !comment.resolved }); }
  destroy() { this.undoManager.destroy(); }
}
function flatten(project: Project): Map<string, string> {
  const entries = new Map<string, string>();
  const put = (path: string[], value: unknown) => { if (value !== undefined) entries.set(encode(path), encode(value)); };
  for (const [field, value] of Object.entries(project)) if (field !== "circuits") put(["project", field], value);
  for (const circuit of Object.values(project.circuits)) {
    for (const [field, value] of Object.entries(circuit)) if (!["parts", "wires", "notes"].includes(field)) put(["circuit", circuit.id, field], value);
    for (const collection of ["parts", "wires", "notes"] as const) for (const entity of circuit[collection])
      for (const [field, value] of Object.entries(entity)) put(["circuit", circuit.id, collection, entity.id, field], value);
  }
  return entries;
}
