import type { Project } from "../model/types";
import type { SaveData, SaveFile } from "./saves";
import type { MachineDrafts } from "../ui/machineDrafts";

export const DATABASE = "bitloom-projects";
const PROJECTS = "projects";
const PREVIOUS = "previous";
const BACKUPS = "backups";
const JOURNAL = "bitloom:interrupted";
const prefix = "forge:project:";
const sourcePrefix = "forge:source:";

export interface DocumentRevision {
  id: string;
  revision: string;
  savedAt: number;
  project: Project;
  sources?: MachineDrafts;
}

interface Change {
  id: string;
  next: DocumentRevision | null;
  base?: string;
}

export type SaveState = { phase: "saving" | "saved" | "failed" | "conflict"; time?: number };
const statuses = new Map<string, SaveState>();
const listeners = new Set<() => void>();
export function subscribeSaves(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function clearSaveStatus(id: string) {
  statuses.delete(id);
  for (const listener of listeners) listener();
}
export const saveStatus = (id: string) => statuses.get(id);
export function setSaveStatus(
  id: string,
  phase: SaveState["phase"],
  time = statuses.get(id)?.time,
) {
  if (phase === statuses.get(id)?.phase && time === statuses.get(id)?.time) return;
  statuses.set(id, { phase, time });
  for (const listener of listeners) listener();
}

export function projectMeta(p: Project) {
  return {
    id: p.id,
    name: p.name,
    updatedAt: p.updatedAt,
    levelId: p.levelId,
    parts: p.circuits[p.main]?.parts.length ?? 0,
  };
}

export const projectKey = (key: string) =>
  key === "forge:projects" || key.startsWith(prefix) || key.startsWith(sourcePrefix);

function revision(project: Project, sources?: MachineDrafts): DocumentRevision {
  return {
    id: project.id,
    project,
    sources,
    savedAt: Date.now(),
    revision: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
  };
}

function readSources(text?: string): MachineDrafts | undefined {
  if (text === undefined) return;
  const draft = JSON.parse(text);
  if (
    !draft ||
    typeof draft !== "object" ||
    Array.isArray(draft) ||
    (draft.pipeline !== undefined && typeof draft.pipeline !== "string") ||
    (draft.duo !== undefined &&
      (typeof draft.duo?.A !== "string" || typeof draft.duo?.B !== "string")) ||
    (draft.pixel !== undefined &&
      (!draft.pixel ||
        typeof draft.pixel !== "object" ||
        Object.values(draft.pixel).some((value) => typeof value !== "string")))
  )
    throw new Error("Invalid program draft");
  return draft;
}

function readRecord(key: string, value: string, source?: string) {
  const p: Project = JSON.parse(value);
  if (
    !p ||
    typeof p.id !== "string" ||
    key !== prefix + p.id ||
    !p.circuits ||
    typeof p.circuits !== "object" ||
    Array.isArray(p.circuits)
  )
    throw new Error("Invalid project in backup");
  return revision(p, readSources(source));
}

function request<T>(req: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function committed(tx: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error("Save was interrupted"));
  });
}

async function openDatabase() {
  const open = indexedDB.open(DATABASE, 1);
  open.onupgradeneeded = () => {
    const db = open.result;
    const docs = db.createObjectStore(PROJECTS, { keyPath: "id" });
    // The browser maintains this index in the very same write as the circuit and source.
    docs.createIndex("updatedAt", "project.updatedAt");
    db.createObjectStore(PREVIOUS, { keyPath: "id" });
    db.createObjectStore(BACKUPS);
  };
  return request(open);
}

/**
 * Readers see their own edits immediately. Only transaction completion acknowledges
 * a revision. IndexedDB serializes writers, so checking the prior revision *inside*
 * the transaction catches two tabs editing the same board, including stale deletes.
 */
class ProjectStore {
  readonly documents = new Map<string, DocumentRevision>();
  readonly pending = new Map<string, Change>();
  private readonly accepted = new Map<string, string>();
  private readonly writes = new Set<Promise<void>>();

  constructor(private db: IDBDatabase) {
    db.onversionchange = () => db.close();
  }

  async load() {
    const docs: DocumentRevision[] = await request(
      this.db.transaction(PROJECTS).objectStore(PROJECTS).getAll(),
    );
    for (const doc of docs) {
      this.documents.set(doc.id, doc);
      this.accepted.set(doc.id, doc.revision);
      setSaveStatus(doc.id, "saved", doc.savedAt);
    }
  }

  save(project: Project, sources?: MachineDrafts) {
    const doc = revision(project, sources);
    this.change(doc.id, doc);
  }

  delete(id: string) {
    this.change(id, null);
  }

  private change(id: string, next: DocumentRevision | null, base = this.accepted.get(id)) {
    const change: Change = { id, next, base };
    if (next) this.documents.set(id, next);
    else this.documents.delete(id);
    this.pending.set(id, change);
    if (saveStatus(id)?.phase === "conflict") return;
    setSaveStatus(id, "saving");
    const write = this.write(change).catch(() => {
      if (this.pending.get(id) === change) setSaveStatus(id, "failed");
    });
    this.writes.add(write);
    void write.then(() => this.writes.delete(write));
  }

  private async write(change: Change) {
    const { id, next } = change;
    const tx = this.db.transaction([PROJECTS, PREVIOUS], "readwrite");
    const docs = tx.objectStore(PROJECTS);
    const read = docs.get(id);
    let conflict = false;
    read.onsuccess = () => {
      const current: DocumentRevision | undefined = read.result;
      // A previous save from this tab may have finished while we waited for the lock.
      if (current?.revision !== this.accepted.get(id)) {
        conflict = true;
        return;
      }
      try {
        if (current && next) tx.objectStore(PREVIOUS).put(current);
        if (!next) tx.objectStore(PREVIOUS).delete(id);
        if (next) docs.put(next);
        else docs.delete(id);
      } catch {
        tx.abort();
      }
    };
    await committed(tx);
    if (conflict) {
      setSaveStatus(id, "conflict");
      return;
    }
    if (next) this.accepted.set(id, next.revision);
    else this.accepted.delete(id);
    if (this.pending.get(id) === change) {
      this.pending.delete(id);
      setSaveStatus(id, "saved", next?.savedAt);
    } else {
      const newer = this.pending.get(id);
      if (newer) newer.base = next?.revision;
    }
  }

  async settle() {
    while (this.writes.size) await Promise.all(this.writes);
    return !this.pending.size;
  }

  // This synchronous path runs only when leaving with an unacknowledged change.
  // sessionStorage survives reload in this tab without clobbering other tabs.
  journal() {
    try {
      if (this.pending.size)
        sessionStorage.setItem(JOURNAL, JSON.stringify([...this.pending.values()]));
      else sessionStorage.removeItem(JOURNAL);
    } catch {
      // The last acknowledged revision is still intact.
    }
  }

  recover() {
    try {
      const changes: Change[] = JSON.parse(sessionStorage.getItem(JOURNAL) ?? "[]");
      for (const { id, next, base } of changes) {
        const current = this.accepted.get(id);
        if (current === next?.revision) continue;
        if (current !== base) setSaveStatus(id, "conflict");
        this.change(id, next, base);
      }
      sessionStorage.removeItem(JOURNAL);
    } catch {
      // A damaged or unavailable journal must not block startup.
    }
  }

  appendTo(data: SaveData) {
    const index = [];
    for (const { project, sources } of this.documents.values()) {
      data[prefix + project.id] = JSON.stringify(project);
      if (sources) data[sourcePrefix + project.id] = JSON.stringify(sources);
      index.push(projectMeta(project));
    }
    if (index.length) data["forge:projects"] = JSON.stringify(index);
  }

  async replace(data: SaveData) {
    if (!(await this.settle())) throw new Error("Resolve unsaved changes before restoring");
    const incoming = Object.entries(data)
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, value]) => readRecord(key, value, data[sourcePrefix + key.slice(prefix.length)]));
    const tx = this.db.transaction([PROJECTS, PREVIOUS], "readwrite");
    const docs = tx.objectStore(PROJECTS);
    const previous = tx.objectStore(PREVIOUS);
    const read = docs.getAll();
    read.onsuccess = () => {
      const heads: DocumentRevision[] = read.result;
      if (
        heads.length !== this.accepted.size ||
        heads.some((doc) => this.accepted.get(doc.id) !== doc.revision)
      ) {
        tx.abort();
        return;
      }
      previous.clear();
      for (const old of heads) previous.put(old);
      docs.clear();
      for (const doc of incoming) docs.put(doc);
    };
    await committed(tx);
    this.documents.clear();
    this.accepted.clear();
    for (const doc of incoming) {
      this.documents.set(doc.id, doc);
      this.accepted.set(doc.id, doc.revision);
    }
  }

  async migrate(s: Storage) {
    const old = new Map<string, string>();
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (k?.startsWith(prefix)) old.set(k, s.getItem(k)!);
    }
    if (!old.size) return;
    const records: DocumentRevision[] = [];
    for (const [key, text] of old) {
      try {
        records.push(
          readRecord(key, text, s.getItem(sourcePrefix + key.slice(prefix.length)) ?? undefined),
        );
      } catch {
        // Preserve malformed legacy records for manual recovery.
      }
    }
    const tx = this.db.transaction(PROJECTS, "readwrite");
    const docs = tx.objectStore(PROJECTS);
    for (const record of records) {
      const existing = docs.getKey(record.id);
      existing.onsuccess = () => {
        if (existing.result === undefined) docs.add(record);
      };
    }
    await committed(tx);
    // Verify the committed values in a separate transaction before deleting a single old key.
    const verify = this.db.transaction(PROJECTS).objectStore(PROJECTS);
    await Promise.all(
      records.map(async (record) => {
        const stored: DocumentRevision = await request(verify.get(record.id));
        const key = prefix + record.id;
        const source = sourcePrefix + record.id;
        if (
          JSON.stringify(stored?.project) !== JSON.stringify(record.project) ||
          JSON.stringify(stored?.sources) !== JSON.stringify(record.sources) ||
          s.getItem(key) !== old.get(key) ||
          (s.getItem(source) ?? undefined) !== JSON.stringify(record.sources)
        )
          return;
        s.removeItem(key);
        s.removeItem(source);
        old.delete(key);
      }),
    );
    if (!old.size) s.removeItem("forge:projects");
  }

  async getBackup(key: string): Promise<SaveFile | undefined> {
    return request(this.db.transaction(BACKUPS).objectStore(BACKUPS).get(key));
  }

  async backup(key: string, contents: SaveFile) {
    const tx = this.db.transaction(BACKUPS, "readwrite");
    tx.objectStore(BACKUPS).put(contents, key);
    await committed(tx);
  }
}

export let projectStore: ProjectStore | undefined;

export async function openProjects() {
  if (typeof indexedDB === "undefined") return;
  try {
    const store = new ProjectStore(await openDatabase());
    try {
      await store.migrate(localStorage);
    } catch {
      // Keep reading remaining local data if migration was interrupted or the quota is full.
    }
    await store.load();
    projectStore = store;
    store.recover();
  } catch {
    // Private browsing and standalone files may lack IndexedDB. Keep the legacy save path.
  }
}
