import { projectKey, projectStore } from "./projectStore";
import type { Circuit, Project } from "../model/types";

/**
 * Portable saves include Forge projects and local Bitloom console progress.
 * - The save format has a version; upgrades run as migrations, and a full snapshot is taken
 *   before any migration touches anything.
 * - Once a day a backup is kept, so "restore yesterday" always works.
 * - Export / import moves everything (projects, progress, factory, stars…) as one file.
 * - Projects are repaired on load instead of crashing on old or partial data.
 */

export const SAVE_VERSION = 2;
const VERSION_KEY = "forge:schema";
const SNAP_PREFIX = "forge:backup:";
const DAILY_KEY = "forge:backup:daily";
const KEEP_SNAPSHOTS = 3;
// Both directions use the same allowlist. Device, teacher, cloud, and other apps' data stay local.
const portableKeys = new Set([
  VERSION_KEY,
  "forge:projects",
  "forge:progress",
  "forge:course",
  "forge:achievements",
  "forge:hub",
  "forge:hub:records",
  "forge:factory",
  "forge:stars",
  "forge:hints",
  "forge:assisted",
  "forge:tried",
  "forge:insights",
  "forge:hotbar-seen",
  "forge:nudges",
  "forge:map-seen",
  "forge:playtime",
  "forge:picture-guides",
  "forge:first-pixel-complete",
  "forge:wire-probes",
  "forge:signal-view-v2",
  "forge:signal-detail",
  "forge:theme",
  "forge:locale",
  "forge:sound",
  "forge:volume",
  "forge:pixel-run:1",
  "logigood:pixel-run:resume:1",
  "forge:pixel-run:draft:1",
  "logigood:machine:v1",
  "logigood:guided-build:v1",
  "logigood:lab:v1",
  "logigood:runner:v1",
  "logigood:bit-art:v1",
  "logigood:bit-art:drawing:1",
  "logigood:bit-art:recent:1",
  "logigood:signal-crew:v1",
  "logigood:loops:v1",
  "logigood:daily-run:v1",
  "logigood:beat-source:v1",
]);
function portable(key: string) {
  return (
    portableKeys.has(key) ||
    /^forge:(project|source|challenge|watches|beta|cpu8|isa|isa-bench|versions:v1):.+$/.test(key) ||
    /^logigood:(arcade-program|cpu-win:v1):(main|[0-5]{45}):[0-9]+$/.test(key)
  );
}

export type SaveData = Record<string, string>;

export interface SaveFile {
  app: "forge";
  version: number;
  createdAt: number;
  data: SaveData;
}

type Storage = Pick<globalThis.Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">;

function store(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** The same portable payload is used for downloads and daily backups. */
export function collect(s: Storage | null = store()): SaveData {
  const out: SaveData = {};
  if (!s) return out;
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (!k || !portable(k)) continue;
    const v = s.getItem(k);
    if (v !== null) out[k] = v;
  }
  return out;
}

export function saveFile(s: Storage | null = store()): SaveFile {
  const data = collect(s);
  if (s === store()) projectStore?.appendTo(data);
  return { app: "forge", version: SAVE_VERSION, createdAt: Date.now(), data };
}

/** Migrations from version n to n + 1. Each receives all data and returns the new data. */
const MIGRATIONS: Record<number, (d: SaveData) => SaveData> = {
  // 0 → 1: the first versioned format. Nothing changes; it only stamps the version.
  0: (d) => d,
  // v2 expands the export scope. The individual game formats stay unchanged.
  1: (d) => ({ ...d, [VERSION_KEY]: "2" }),
};

export function migrate(data: SaveData, from: number): SaveData {
  let d = { ...data };
  for (let v = from; v < SAVE_VERSION; v++) d = (MIGRATIONS[v] ?? ((x) => x))(d);
  return d;
}

function snapshot(s: Storage, tag: string) {
  // Durable projects have their own transactional pre-restore copy.
  const file = JSON.stringify({ app: "forge", version: SAVE_VERSION, createdAt: Date.now(), data: collect(s) });
  try {
    s.setItem(`${SNAP_PREFIX}${tag}`, file);
  } catch {
    return false;
  }
  // keep only the newest few migration snapshots
  const snaps: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (k && k.startsWith(SNAP_PREFIX) && k !== DAILY_KEY) snaps.push(k);
  }
  snaps
    .sort()
    .slice(0, Math.max(0, snaps.length - KEEP_SNAPSHOTS))
    .forEach((k) => s.removeItem(k));
  return true;
}

/** Run once at startup: snapshot + migrate older saves, and keep a daily backup. */
export function bootSaves(now = Date.now(), s: Storage | null = store(), daily = true) {
  if (!s) return { migrated: false };
  let migrated = false;
  try {
    const from = Number(
      s.getItem(VERSION_KEY) ?? (Object.keys(collect(s)).length ? 0 : SAVE_VERSION),
    );
    if (!Number.isSafeInteger(from) || from < 0 || from > SAVE_VERSION) return { migrated };
    if (from < SAVE_VERSION) {
      snapshot(s, `v${from}-${now}`);
      const next = migrate(collect(s), from);
      for (const [k, v] of Object.entries(next)) s.setItem(k, v);
      migrated = true;
    }
    s.setItem(VERSION_KEY, String(SAVE_VERSION));
  } catch {
    return { migrated };
  }
  if (!daily) return { migrated };
  // a daily backup ("restore yesterday")
  try {
    const prev = JSON.parse(s.getItem(DAILY_KEY) ?? "null") as SaveFile | null;
    const day = 24 * 3600 * 1000;
    if (!prev || prev.version < SAVE_VERSION || now - prev.createdAt > day) {
      const text = JSON.stringify({ ...saveFile(s), createdAt: now });
      s.setItem(DAILY_KEY, text);
    }
  } catch {
    backupFailed = true;
  }
  return { migrated };
}

export let backupFailed = false;
let latestBackup: SaveFile | undefined;

export async function prepareDailyBackup(now = Date.now()) {
  if (!projectStore) {
    bootSaves(now);
    return;
  }
  try {
    latestBackup = await projectStore.getBackup(DAILY_KEY);
    if (latestBackup && latestBackup.version === SAVE_VERSION && now - latestBackup.createdAt <= 86_400_000) return;
    const daily = { ...saveFile(), createdAt: now };
    if (!Object.keys(daily.data).some((key) => key !== VERSION_KEY)) return;
    await projectStore.backup(DAILY_KEY, daily);
    latestBackup = daily;
  } catch {
    backupFailed = true;
  }
}

export function dailyBackup(s: Storage | null = store()): SaveFile | null {
  if (latestBackup && s === store()) return latestBackup;
  try {
    const raw = s?.getItem(DAILY_KEY);
    if (!raw) return null;
    const backup = parseSave(raw);
    return Object.keys(backup.data).some((key) => key !== VERSION_KEY) ? backup : null;
  } catch {
    return null;
  }
}

function checkFile(file: SaveFile) {
  if (
    file?.app !== "forge" ||
    !file.data ||
    typeof file.data !== "object" ||
    Array.isArray(file.data) ||
    !Number.isSafeInteger(file.version) ||
    file.version < 0 ||
    !Number.isFinite(file.createdAt) ||
    !Number.isFinite(new Date(file.createdAt).getTime())
  )
    throw new Error("not a Forge save");
  if (file.version > SAVE_VERSION)
    throw new Error("this save is from a newer Forge — update first");
  const entries = Object.entries(file.data).filter(([key]) => portable(key));
  if (entries.some(([, value]) => typeof value !== "string") || !entries.length)
    throw new Error("invalid save data");
  const data = Object.fromEntries(entries);
  // The project picker needs a sortable list, even before individual boards are repaired.
  if (data["forge:projects"] !== undefined) {
    const list = JSON.parse(data["forge:projects"]);
    if (!Array.isArray(list) || list.some((item) => typeof item?.id !== "string"))
      throw new Error("invalid project index");
  }
  return { ...file, data };
}

/** Check everything before replacing any data. Fall back to the previous state on quota failure. */
export function restore(file: SaveFile, s: Storage | null = store()) {
  if (!s) throw new Error("storage unavailable");
  const previous = collect(s);
  const data = migrate(checkFile(file).data, file.version);
  // v0 and v1 could never include console games. Don't erase the local console on an old import.
  if (file.version < 2) {
    for (const [key, value] of Object.entries(previous))
      if (key.startsWith("logigood:")) data[key] ??= value;
  }
  data[VERSION_KEY] = String(SAVE_VERSION);
  snapshot(s, `restore-${Date.now()}`);
  const replace = (next: SaveData) => {
    // Remove changed entries before writing larger ones, including when rolling back.
    for (const [key, value] of Object.entries(collect(s)))
      if (next[key] !== value) s.removeItem(key);
    for (const [key, value] of Object.entries(next))
      if (s.getItem(key) !== value) s.setItem(key, value);
  };
  try {
    replace(data);
  } catch (error) {
    replace(previous);
    throw error;
  }
}

/** Keep legacy file compatibility without copying full projects back into localStorage. */
export async function restoreAll(file: SaveFile) {
  if (!projectStore) return restore(file);
  const s = store();
  if (!s) throw new Error("storage unavailable");
  const next = migrate(checkFile(file).data, file.version);
  const before = saveFile(s);
  await projectStore.backup("before-restore", before);
  const preferences = (data: SaveData) => Object.fromEntries(
    Object.entries(data).filter(([key]) => !projectKey(key)),
  );
  const local = preferences(next);
  local[VERSION_KEY] = String(SAVE_VERSION);
  // The small key-value store has its own rollback on quota failure.
  restore({ ...file, data: local }, s);
  try {
    await projectStore.replace(next);
  } catch (error) {
    restore({ ...before, data: preferences(before.data) }, s);
    throw error;
  }
}

export function parseSave(text: string): SaveFile {
  return checkFile(JSON.parse(text) as SaveFile);
}

/* ---------- Repairing projects on load ---------- */

/** Fill in whatever an old or partial project is missing, so it always opens. */
export function repairProject(p: Project): Project {
  const circuits: Record<string, Circuit> = {};
  for (const [id, c] of Object.entries(p.circuits ?? {})) {
    if (!c || typeof c !== "object") continue;
    const parts = Array.isArray(c.parts)
      ? c.parts.filter((x) => x && typeof x.id === "string" && typeof x.kind === "string")
      : [];
    const ids = new Set(parts.map((x) => x.id));
    const wires = Array.isArray(c.wires)
      ? c.wires.filter((w) => w && w.from && w.to && ids.has(w.from.part) && ids.has(w.to.part))
      : [];
    circuits[id] = {
      ...c,
      id,
      name: c.name ?? id,
      parts: parts.map((x) => ({
        ...x,
        x: Number(x.x) || 0,
        y: Number(x.y) || 0,
        rot: ([0, 1, 2, 3].includes(x.rot) ? x.rot : 0) as 0 | 1 | 2 | 3,
        props: x.props ?? {},
      })),
      wires,
      notes: Array.isArray(c.notes) ? c.notes : [],
    };
  }
  let main = p.main;
  if (!circuits[main]) {
    main = Object.keys(circuits)[0] ?? "main";
    if (!circuits[main])
      circuits[main] = { id: main, name: "Main", parts: [], wires: [], notes: [] };
  }
  return { ...p, name: p.name ?? "Circuit", main, circuits, updatedAt: p.updatedAt ?? Date.now() };
}
