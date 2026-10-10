import type { Circuit, Project } from "../model/types";

/**
 * Saves you can never lose. Everything Forge stores lives under "forge:*" keys in localStorage.
 * - The save format has a version; upgrades run as migrations, and a full snapshot is taken
 *   before any migration touches anything.
 * - Once a day a backup is kept, so "restore yesterday" always works.
 * - Export / import moves everything (projects, progress, factory, stars…) as one file.
 * - Projects are repaired on load instead of crashing on old or partial data.
 */

export const SAVE_VERSION = 1;
const VERSION_KEY = "forge:schema";
const SNAP_PREFIX = "forge:backup:";
const DAILY_KEY = "forge:backup:daily";
const KEEP_SNAPSHOTS = 3;
/** Never stored in exports or backups: device identity and cloud-sync bookkeeping. */
const PRIVATE = [/^forge:device$/, /^forge:sync:/, /^forge:backup:/, /^forge:api$/];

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

/** Every Forge key except private ones. */
export function collect(s: Storage | null = store()): SaveData {
  const out: SaveData = {};
  if (!s) return out;
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (!k || !k.startsWith("forge:") || PRIVATE.some((r) => r.test(k))) continue;
    const v = s.getItem(k);
    if (v !== null) out[k] = v;
  }
  return out;
}

export function saveFile(s: Storage | null = store()): SaveFile {
  return { app: "forge", version: SAVE_VERSION, createdAt: Date.now(), data: collect(s) };
}

/** Migrations from version n to n + 1. Each receives all data and returns the new data. */
const MIGRATIONS: Record<number, (d: SaveData) => SaveData> = {
  // 0 → 1: the first versioned format. Nothing changes; it only stamps the version.
  0: (d) => d,
};

export function migrate(data: SaveData, from: number): SaveData {
  let d = { ...data };
  for (let v = from; v < SAVE_VERSION; v++) d = (MIGRATIONS[v] ?? ((x) => x))(d);
  return d;
}

function snapshot(s: Storage, tag: string) {
  const file = JSON.stringify(saveFile(s));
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
  snaps.sort().slice(0, Math.max(0, snaps.length - KEEP_SNAPSHOTS)).forEach((k) => s.removeItem(k));
  return true;
}

/** Run once at startup: snapshot + migrate older saves, and keep a daily backup. */
export function bootSaves(now = Date.now(), s: Storage | null = store()) {
  if (!s) return { migrated: false };
  const from = Number(s.getItem(VERSION_KEY) ?? (Object.keys(collect(s)).length ? 0 : SAVE_VERSION));
  let migrated = false;
  if (from < SAVE_VERSION) {
    snapshot(s, `v${from}-${now}`);
    const next = migrate(collect(s), from);
    for (const [k, v] of Object.entries(next)) s.setItem(k, v);
    migrated = true;
  }
  s.setItem(VERSION_KEY, String(SAVE_VERSION));
  // a daily backup ("restore yesterday")
  try {
    const prev = JSON.parse(s.getItem(DAILY_KEY) ?? "null") as SaveFile | null;
    const day = 24 * 3600 * 1000;
    if (!prev || now - prev.createdAt > day) {
      const text = JSON.stringify({ ...saveFile(s), createdAt: now });
      if (text.length < 2_000_000) s.setItem(DAILY_KEY, text);
    }
  } catch {
    /* storage full: keep going, the warning comes from writes */
  }
  return { migrated };
}

export function dailyBackup(s: Storage | null = store()): SaveFile | null {
  try {
    return JSON.parse(s?.getItem(DAILY_KEY) ?? "null");
  } catch {
    return null;
  }
}

/** Replace all Forge data with a save file. The current data is snapshotted first. */
export function restore(file: SaveFile, s: Storage | null = store()) {
  if (!s || file?.app !== "forge" || typeof file.data !== "object") throw new Error("not a Forge save");
  if (file.version > SAVE_VERSION) throw new Error("this save is from a newer Forge — update first");
  snapshot(s, `restore-${Date.now()}`);
  for (const k of Object.keys(collect(s))) s.removeItem(k);
  const data = migrate(file.data, file.version);
  for (const [k, v] of Object.entries(data)) s.setItem(k, v);
  s.setItem(VERSION_KEY, String(SAVE_VERSION));
}

export function parseSave(text: string): SaveFile {
  const f = JSON.parse(text) as SaveFile;
  if (f?.app !== "forge" || typeof f.data !== "object") throw new Error("not a Forge save");
  return f;
}

/* ---------- Repairing projects on load ---------- */

/** Fill in whatever an old or partial project is missing, so it always opens. */
export function repairProject(p: Project): Project {
  const circuits: Record<string, Circuit> = {};
  for (const [id, c] of Object.entries(p.circuits ?? {})) {
    if (!c || typeof c !== "object") continue;
    const parts = Array.isArray(c.parts) ? c.parts.filter((x) => x && typeof x.id === "string" && typeof x.kind === "string") : [];
    const ids = new Set(parts.map((x) => x.id));
    const wires = Array.isArray(c.wires) ? c.wires.filter((w) => w && w.from && w.to && ids.has(w.from.part) && ids.has(w.to.part)) : [];
    circuits[id] = {
      ...c,
      id,
      name: c.name ?? id,
      parts: parts.map((x) => ({ ...x, x: Number(x.x) || 0, y: Number(x.y) || 0, rot: ([0, 1, 2, 3].includes(x.rot) ? x.rot : 0) as 0 | 1 | 2 | 3, props: x.props ?? {} })),
      wires,
      notes: Array.isArray(c.notes) ? c.notes : [],
    };
  }
  let main = p.main;
  if (!circuits[main]) {
    main = Object.keys(circuits)[0] ?? "main";
    if (!circuits[main]) circuits[main] = { id: main, name: "Main", parts: [], wires: [], notes: [] };
  }
  return { ...p, name: p.name ?? "Circuit", main, circuits, updatedAt: p.updatedAt ?? Date.now() };
}
