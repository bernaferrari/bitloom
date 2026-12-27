import { clearSaveStatus, projectMeta, projectStore, saveStatus, setSaveStatus } from "./projectStore";
import { onDraftChanged, readMachineDrafts, restoreMachineDrafts } from "../ui/machineDrafts";
import { persistentProject } from "./explorationSnapshot";
import type { Circuit, Project } from "../model/types";
import { editor, engine, toast } from "./editor";
import { repairProject, saveFile } from "./saves";
import { translate } from "../i18n";
import { readCircuitDemo, type CircuitDemo } from "../model/circuitDemo";

const INDEX = "forge:projects";
const PROGRESS = "forge:progress";

export interface ProjectMeta {
  id: string;
  name: string;
  updatedAt: number;
  levelId?: string;
  parts: number;
}

export interface LevelProgress {
  best: number;
  solvedAt: number;
  main: string;
  circuits: Record<string, Circuit>;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

let warnedFull = false;
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // quota or private mode: say so once, so nobody loses work silently
    if (!warnedFull) {
      warnedFull = true;
      toast(translate(editor.get().locale, "saves.full"), "warn");
    }
    return false;
  }
}

function projectIndex(): ProjectMeta[] {
  const raw = read<unknown>(INDEX, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter((entry): entry is ProjectMeta => typeof entry?.id === "string");
}

// A quota failure during navigation must not discard the outgoing document.
// Keep at most the latest unsaved revision per board until a flush succeeds.
const failedWrites = new Map<string, Project>();

export function listProjects(): ProjectMeta[] {
  const index = projectIndex().filter((entry) => !failedWrites.has(entry.id) && !projectStore?.documents.has(entry.id));
  if (projectStore) for (const { project } of projectStore.documents.values()) index.push(projectMeta(project));
  for (const p of failedWrites.values()) index.push(projectMeta(p));
  return index.sort((a, b) => b.updatedAt - a.updatedAt);
}

export function loadStored(id: string): Project | null {
  const doc = projectStore?.documents.get(id);
  const p = failedWrites.get(id) ?? doc?.project ?? read<Project | null>(`forge:project:${id}`, null);
  if (!p) return null;
  const restored = repairProject(p);
  restoreMachineDrafts(restored, doc?.sources ?? readMachineDrafts(p) ?? read(`forge:source:${id}`, undefined));
  if (doc) reopened.set(restored, doc.revision);
  return restored;
}

export function saveProject(p: Project) {
  const sources = readMachineDrafts(p);
  p = persistentProject(p);
  // Reopened exploration drafts are standalone editors, never campaign/factory controllers.
  const { levelId: _level, workshop: _workshop, ...standalone } = p;
  const saved: Project = p.sandbox ? standalone : p;
  if (projectStore) {
    projectStore.save(saved, sources);
    return true;
  }
  const idx = projectIndex().filter((m) => m.id !== p.id);
  idx.push(projectMeta(saved));
  const ok = write(`forge:project:${p.id}`, saved)
    && (!sources || write(`forge:source:${p.id}`, sources))
    && write(INDEX, idx);
  if (!ok) {
    setSaveStatus(p.id, "failed");
    return false;
  }
  if (!sources) {
    try { localStorage.removeItem(`forge:source:${p.id}`); } catch { /* storage unavailable */ }
  }
  setSaveStatus(p.id, "saved", Date.now());
  failedWrites.delete(p.id);
  return true;
}

/** A direct autosave can outlive its screen. Keep the latest draft until a retry succeeds. */
export function saveDraft(p: Project) {
  if (!saveProject(p)) failedWrites.set(p.id, p);
}

/** Manual saves and callers about to reload must wait for the transaction itself. */
export async function saveAcknowledged(p: Project) {
  if (!saveProject(p)) return false;
  if (queued === p) {
    queued = null;
    clearTimeout(timer);
    timer = undefined;
    lastSaved = p;
    sourceChanged.delete(p);
  }
  if (projectStore) await projectStore.settle();
  return saveStatus(p.id)?.phase === "saved";
}

/** Called after a student explicitly discards the copy from this tab. */
export function reloadSavedVersion(id: string) {
  if (!projectStore || saveStatus(id)?.phase !== "conflict") return;
  flushPendingSave();
  projectStore.pending.delete(id);
  projectStore.journal();
  location.reload();
}

export function deleteProject(id: string) {
  failedWrites.delete(id);
  if (queued?.id === id) queued = null;
  if (projectStore) projectStore.delete(id);
  try {
    localStorage.removeItem(`forge:source:${id}`);
    localStorage.removeItem(`forge:project:${id}`);
    if (projectStore && !localStorage.getItem(INDEX)) return;
  } catch {
    /* ignore */
  }
  write(
    INDEX,
    projectIndex().filter((m) => m.id !== id),
  );
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isCircuit = (v: unknown): v is Circuit => isRecord(v) && Array.isArray(v.parts) && Array.isArray(v.wires);

/**
 * One saved puzzle entry, made safe to read. Saves can be old, hand-edited or cut short (`{ "and": 1 }`):
 * any truthy entry still means "solved", but only well-formed circuits are kept. An entry whose solution
 * is missing is solved without details: it counts, it just has no chip or board to reuse.
 */
export function normalizeLevelProgress(raw: unknown): LevelProgress | null {
  if (!raw) return null;
  const entry = isRecord(raw) ? raw : {};
  const circuits: Record<string, Circuit> = {};
  if (isRecord(entry.circuits)) for (const [id, c] of Object.entries(entry.circuits)) if (isCircuit(c)) circuits[id] = Array.isArray(c.notes) ? c : { ...c, notes: [] };
  // Keep the name of the solution even when it is missing, so a save written back stays as it was.
  const main = typeof entry.main === "string" ? entry.main : "";
  const best = typeof entry.best === "number" && Number.isFinite(entry.best) ? entry.best : 0;
  const solvedAt = typeof entry.solvedAt === "number" && Number.isFinite(entry.solvedAt) ? entry.solvedAt : 0;
  return { ...entry, best, solvedAt, main, circuits };
}

export function getProgress(): Record<string, LevelProgress> {
  const raw = read<unknown>(PROGRESS, {});
  const progress: Record<string, LevelProgress> = {};
  if (!isRecord(raw)) return progress;
  for (const [id, entry] of Object.entries(raw)) {
    const clean = normalizeLevelProgress(entry);
    if (clean) progress[id] = clean;
  }
  return progress;
}

export function saveProgress(levelId: string, entry: LevelProgress) {
  const all = getProgress();
  const prev = all[levelId];
  all[levelId] = prev && prev.best < entry.best ? { ...entry, best: prev.best } : entry;
  write(PROGRESS, all);
}

/* ---------- Autosave ---------- */

let timer: ReturnType<typeof setTimeout> | undefined;
let lastSaved: Project | null = null;
let queued: Project | null = null;
/** Opened-but-untouched copies (an example you are only looking at). They are saved on the first edit. */
const pristine = new WeakSet<Project>();
const reopened = new WeakMap<Project, string>();
const sourceChanged = new WeakSet<Project>();
const drafted = new WeakSet<Project>();
export const hasDraft = (project: Project) => drafted.has(project);
export function openWithoutSaving(project: Project) {
  pristine.add(project);
  return project;
}

function needsSave(p: Project) {
  if (sourceChanged.has(p)) return true;
  const rev = reopened.get(p);
  if (rev && rev === projectStore?.documents.get(p.id)?.revision) return false;
  const main = p.circuits[p.main];
  const empty = main && !main.parts.length && !main.notes.length && !p.levelId && Object.keys(p.circuits).length === 1;
  // Undo can restore a pristine example or clear the very last part of a saved draft.
  return (!pristine.has(p) && !empty) || listProjects().some((meta) => meta.id === p.id);
}

const flushProject = (p: Project) => {
  if (!p.circuits[p.main]) return false;
  if (!needsSave(p)) {
    if (saveStatus(p.id)?.phase === "saving" && !projectStore?.pending.has(p.id)) clearSaveStatus(p.id);
    return true;
  }
  if (!saveProject(p)) return false;
  sourceChanged.delete(p);
  lastSaved = p;
  return true;
};

/** Finish the pending edit before leaving, without saving untouched examples. */
export function flushPendingSave() {
  clearTimeout(timer);
  timer = undefined;
  if (queued && flushProject(queued)) queued = null;
  for (const p of failedWrites.values()) {
    if (p.id !== queued?.id) flushProject(p);
  }
  return !queued && failedWrites.size === 0;
}
if (typeof window !== "undefined") {
  const finish = () => {
    flushPendingSave();
    projectStore?.journal();
  };
  window.addEventListener("pagehide", finish);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") finish();
  });
}

function queue(p: Project) {
  clearTimeout(timer);
  queued = p;
  if (saveStatus(p.id)?.phase !== "conflict" && needsSave(p)) setSaveStatus(p.id, "saving");
  timer = setTimeout(() => {
    if (queued === p) flushPendingSave();
  }, 400);
}

// Source edits leave the simulator and project identity untouched until assembly.
onDraftChanged(p => {
  const current = editor.get();
  if (p !== current.project || current.screen !== "editor") return;
  sourceChanged.add(p);
  queue(p);
  if (!drafted.has(p) && pristine.has(p)) {
    // The first source edit promotes an example to a resumable board. Keep the
    // same project identity and textarea while the route moves to #/build.
    drafted.add(p);
    editor.set({});
  }
});
editor.subscribe(() => {
  const s = editor.get();
  // Selection, camera and clock updates must not restart the document debounce.
  // Failed writes are retried by the next flush, including pagehide.
  if (s.screen === "editor" && s.project === queued && timer !== undefined) return;
  const pending = queued;
  queued = null;
  clearTimeout(timer);
  if (pending && (s.screen !== "editor" || pending.id !== s.project.id) && !flushProject(pending)) {
    failedWrites.set(pending.id, pending);
  }
  if (s.screen !== "editor" || (s.project === lastSaved && !failedWrites.has(s.project.id))) return;
  queue(s.project);
});

/* ---------- Share links ---------- */

async function deflate(text: string) {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  const buf = new Uint8Array(await new Response(stream).arrayBuffer());
  let bin = "";
  for (const b of buf) bin += String.fromCharCode(b);
  return btoa(bin).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

async function inflate(b64: string) {
  const bin = atob(b64.replaceAll("-", "+").replaceAll("_", "/"));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Response(stream).text();
}

/**
 * A share link for this project. Plain boards (and puzzle boards, as a solution) use `#/s/` links,
 * which open read-only (share.ts); a recorded demo still travels in the older `#c=` form.
 */
export async function shareLink(p: Project, demo?: CircuitDemo) {
  if (!demo) {
    const { makeShareLink, shareInputs, shareUrl } = await import("./share");
    const { MAX_READ_CHARS } = await import("./shareCodec");
    const inputs = !p.levelId && p === editor.get().project ? shareInputs(p, engine) : undefined;
    const link = await makeShareLink(p, undefined, { inputs });
    if (link.ok) return link.url;
    // Over the comfortable size: still hand it out while it can open; past that, say so.
    const { encodeShare } = await import("./share");
    const body = await encodeShare({ kind: p.levelId ? "solution" : "circuit", project: p, levelId: p.levelId, inputs });
    if (body.length <= MAX_READ_CHARS) return shareUrl(body);
    const { shareText } = await import("../ui/share/shareCopy");
    toast(shareText(editor.get().locale, "tooBig"), "warn");
    throw new Error("too big for a link");
  }
  const project = { ...p, levelId: undefined };
  const data = await deflate(JSON.stringify({ forgeDemo: 1, project, demo }));
  return `${location.origin}${location.pathname}#c=${data}`;
}

export async function readSharedCircuit(): Promise<{ project: Project; demo: CircuitDemo | null } | null> {
  const m = location.hash.match(/^#c=(.+)$/);
  if (!m) return null;
  try {
    const payload = JSON.parse(await inflate(m[1]!));
    const p = (payload?.forgeDemo === 1 ? payload.project : payload) as Project;
    if (!p.circuits || !p.main) return null;
    return { project: { ...p, id: "p_" + Math.random().toString(36).slice(2, 9), updatedAt: Date.now() }, demo: payload?.forgeDemo === 1 ? readCircuitDemo(payload.demo) : null };
  } catch {
    return null;
  }
}

/** Existing consumers keep receiving ordinary editable projects for either link format. */
export async function readShareHash(): Promise<Project | null> {
  return (await readSharedCircuit())?.project ?? null;
}

/** File names keep accents and scripts ("Circuito_sem_título.forge.json"), never path characters. */
export function forgeFileName(name: string) {
  const base = name.normalize("NFC").replace(/[^\p{L}\p{N}_-]+/gu, "_").replace(/^_+|_+$/g, "").slice(0, 80);
  return `${base || "circuit"}.forge.json`;
}

/** A recovery download must also work when browser writes are failing. */
export function downloadBackup(current?: Project) {
  const file = saveFile();
  const unsaved = new Map(failedWrites);
  if (queued && needsSave(queued)) unsaved.set(queued.id, queued);
  if (current) unsaved.set(current.id, current);
  if (unsaved.size) {
    const index = listProjects().filter((meta) => !unsaved.has(meta.id));
    for (const p of unsaved.values()) {
      index.push(projectMeta(p));
      file.data[`forge:project:${p.id}`] = JSON.stringify(p);
      const sources = readMachineDrafts(p);
      if (sources) file.data[`forge:source:${p.id}`] = JSON.stringify(sources);
      else delete file.data[`forge:source:${p.id}`];
    }
    file.data[INDEX] = JSON.stringify(index);
  }
  if (!Object.keys(file.data).length) throw new Error("Empty backup");
  const blob = new Blob([JSON.stringify(file)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `forge-save-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function downloadJson(p: Project) {
  // Never the undo history (that is editor state), never campaign bookkeeping.
  const { levelId: _level, workshop: _workshop, sandbox: _sandbox, ...project } = p;
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = forgeFileName(p.name);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 0);
}
