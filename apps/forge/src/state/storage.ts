import type { Circuit, Project } from "../model/types";
import { editor, toast } from "./editor";
import { repairProject } from "./saves";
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

export function listProjects(): ProjectMeta[] {
  return read<ProjectMeta[]>(INDEX, []).sort((a, b) => b.updatedAt - a.updatedAt);
}

export function loadStored(id: string): Project | null {
  const p = read<Project | null>(`forge:project:${id}`, null);
  // old or partial saves are repaired, never refused
  return p ? repairProject(p) : null;
}

export function saveProject(p: Project) {
  // Reopened exploration drafts are standalone editors, never campaign/factory controllers.
  const { levelId: _level, workshop: _workshop, ...standalone } = p;
  const saved: Project = p.sandbox ? standalone : p;
  if (!write(`forge:project:${p.id}`, saved)) return false;
  const idx = read<ProjectMeta[]>(INDEX, []).filter((m) => m.id !== p.id);
  idx.push({ id: p.id, name: p.name, updatedAt: p.updatedAt, levelId: saved.levelId, parts: p.circuits[p.main]?.parts.length ?? 0 });
  return write(INDEX, idx);
}

export function deleteProject(id: string) {
  try {
    localStorage.removeItem(`forge:project:${id}`);
  } catch {
    /* ignore */
  }
  write(
    INDEX,
    read<ProjectMeta[]>(INDEX, []).filter((m) => m.id !== id),
  );
}

export function getProgress(): Record<string, LevelProgress> {
  return read(PROGRESS, {});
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
export function openWithoutSaving(project: Project) {
  pristine.add(project);
  return project;
}

const flushProject = (p: Project) => {
  if (pristine.has(p)) return;
  const main = p.circuits[p.main];
  if (!main || (!main.parts.length && !main.notes.length && !p.levelId)) return;
  if (saveProject(p)) lastSaved = p;
};
editor.subscribe(() => {
  const s = editor.get();
  const pending = queued;
  queued = null;
  clearTimeout(timer);
  if (pending && (s.screen !== "editor" || pending.id !== s.project.id)) flushProject(pending);
  if (s.screen !== "editor" || s.project === lastSaved) return;
  const p = s.project;
  queued = p;
  timer = setTimeout(() => {
    // A queued save belongs to this exact version, never to a later project or screen.
    if (queued !== p) return;
    queued = null;
    flushProject(p);
  }, 400);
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
    const { makeShareLink, shareUrl } = await import("./share");
    const { MAX_READ_CHARS } = await import("./shareCodec");
    const link = await makeShareLink(p);
    if (link.ok) return link.url;
    // Over the comfortable size: still hand it out while it can open; past that, say so.
    const { encodeShare } = await import("./share");
    const body = await encodeShare({ kind: p.levelId ? "solution" : "circuit", project: p, levelId: p.levelId });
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
