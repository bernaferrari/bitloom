/*
 * Cloud save mirrors IndexedDB project revisions and portable `forge:*` keys (progress, hub,
 * research, records, settings…) to the server under this browser's device id.
 *
 * - Excluded: the device id and API override (they are per-browser), plus our own `forge:sync:*` metadata.
 * - Upload is debounced and change-detected via a cheap fingerprint, so idle players cost nothing.
 * - Optimistic concurrency: uploads carry the server version we last saw; if another browser using
 *   the same sync code saved in between, we stop with state "conflict" and let the player choose
 *   (restore the cloud copy, or `uploadNow({ force: true })`).
 * - `restoreFromCloud()` rewrites local keys; the app must reload afterwards (state is in memory).
 */
import { projectKey, projectStore } from "../state/projectStore";
import { API_KEY, getSave, isConfigured, putSave, type ApiError, type ApiOffline } from "./api";
import { DEVICE_KEY, isValidDeviceId, setDeviceId } from "./device";

export const SYNC_PREFIX = "forge:sync:";
const VERSION_KEY = `${SYNC_PREFIX}version`;
const LAST_KEY = `${SYNC_PREFIX}last`;
const HASH_KEY = `${SYNC_PREFIX}hash`;
const BACKUP_KEY = `${SYNC_PREFIX}backup`;
const EXCLUDED = new Set([DEVICE_KEY, API_KEY, "forge:classroom-owner"]);
/** Server limit is 2 MB; keep headroom for the JSON envelope. */
export const MAX_SAVE_BYTES = 1_950_000;

export interface SavePayload {
  app: "forge";
  v: 1;
  at: number;
  keys: Record<string, string>;
}

export type SyncState =
  | "disabled"
  | "idle"
  | "syncing"
  | "synced"
  | "offline"
  | "conflict"
  | "error";

export interface SyncStatus {
  state: SyncState;
  /** When this browser last uploaded or restored successfully (ms). */
  lastSync: number | null;
  /** Server version (`updatedAt`) we last saw. */
  version: number | null;
  /** On conflict: the version currently in the cloud. */
  remoteVersion: number | null;
  /** Local data differs from what was last synced. */
  dirty: boolean;
  error: string | null;
}

/* ---------- localStorage helpers ---------- */

const ls = (): Storage | null => {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
};
const getNum = (k: string) => {
  const v = Number(ls()?.getItem(k) ?? NaN);
  return Number.isFinite(v) && v > 0 ? v : null;
};
const setItem = (k: string, v: string | null) => {
  try {
    if (v === null) ls()?.removeItem(k);
    else ls()?.setItem(k, v);
  } catch {
    /* quota */
  }
};

export const isSyncedKey = (k: string) =>
  k.startsWith("forge:") && !k.startsWith("forge:backup:") && !k.startsWith(SYNC_PREFIX) && !EXCLUDED.has(k);

export function collectSave(now = Date.now()): SavePayload {
  const keys: Record<string, string> = {};
  const s = ls();
  if (s) {
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (k && isSyncedKey(k)) keys[k] = s.getItem(k) ?? "";
    }
  }
  projectStore?.appendTo(keys);
  return { app: "forge", v: 1, at: now, keys };
}

/** FNV-1a over sorted key/value pairs — cheap change detection, not security. */
export function fingerprint(keys: Record<string, string>): string {
  let h = 0x811c9dc5;
  const mix = (s: string) => {
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    h ^= 0xff;
    h = Math.imul(h, 0x01000193);
  };
  for (const k of Object.keys(keys).sort()) {
    mix(k);
    mix(keys[k]!);
  }
  return (h >>> 0).toString(16);
}

/* ---------- Status store (subscribe from React with useSyncExternalStore) ---------- */

let status: SyncStatus = {
  state: "idle",
  lastSync: getNum(LAST_KEY),
  version: getNum(VERSION_KEY),
  remoteVersion: null,
  dirty: false,
  error: null,
};
const listeners = new Set<() => void>();

function patch(p: Partial<SyncStatus>) {
  status = { ...status, ...p };
  for (const l of listeners) l();
}

export const getSyncStatus = (): SyncStatus => status;
export function subscribeSync(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function markSynced(version: number, hash: string, at = Date.now()) {
  setItem(VERSION_KEY, String(version));
  setItem(LAST_KEY, String(at));
  setItem(HASH_KEY, hash);
  patch({ state: "synced", version, lastSync: at, remoteVersion: null, dirty: false, error: null });
}

function fail(r: ApiOffline | ApiError) {
  if (r.offline) patch({ state: r.reason === "no-server" ? "disabled" : "offline", error: null });
  else if (r.status === 409)
    patch({
      state: "conflict",
      remoteVersion: typeof r.body?.updatedAt === "number" ? r.body.updatedAt : null,
      error: null,
    });
  else patch({ state: "error", error: r.message ?? r.error });
}

/* ---------- Upload ---------- */

let inFlight: Promise<boolean> | null = null;
let again = false;
let force = false;

export interface UploadOptions {
  /** Overwrite the cloud copy even if another browser saved since our last sync. */
  force?: boolean;
}

/** Upload now. Resolves true on success. Concurrent calls coalesce into one follow-up upload. */
export function uploadNow(opts: UploadOptions = {}): Promise<boolean> {
  if (opts.force) force = true;
  if (inFlight) {
    again = true;
    return inFlight;
  }
  inFlight = (async () => {
    let ok = false;
    do {
      again = false;
      ok = await uploadOnce();
    } while (again && ok);
    return ok;
  })().finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function uploadOnce(): Promise<boolean> {
  if (!isConfigured()) {
    patch({ state: "disabled" });
    return false;
  }
  // A stale tab must not upload its unaccepted edits over the current device copy.
  if (projectStore && !(await projectStore.settle())) {
    force = false;
    patch({ state: "error", dirty: true, error: "unsaved" });
    return false;
  }
  const payload = collectSave();
  const body = JSON.stringify(payload);
  if (body.length > MAX_SAVE_BYTES) {
    patch({ state: "error", error: "too_large" });
    return false;
  }
  const hash = fingerprint(payload.keys);
  const useForce = force;
  force = false;
  patch({ state: "syncing" });
  const res = await putSave(payload, useForce ? undefined : (status.version ?? 0));
  if (res.ok) {
    markSynced(res.data.updatedAt, hash);
    return true;
  }
  fail(res);
  return false;
}

/* ---------- Change detection + debounce ---------- */

let timer: ReturnType<typeof setTimeout> | null = null;

/** Debounced upload: bursts of changes within `delayMs` produce one request. */
export function scheduleUpload(delayMs = 4_000) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void uploadNow();
  }, delayMs);
}

/** Compare local data with the last synced fingerprint; schedule an upload if it changed. */
export function checkForChanges(delayMs = 4_000): boolean {
  if (!isConfigured()) {
    if (status.state !== "disabled") patch({ state: "disabled" });
    return false;
  }
  const dirty = fingerprint(collectSave().keys) !== ls()?.getItem(HASH_KEY);
  if (dirty !== status.dirty) patch({ dirty });
  // Never auto-overwrite after a conflict: the player decides.
  if (dirty && status.state !== "conflict") scheduleUpload(delayMs);
  return dirty;
}

export interface AutoSyncOptions {
  /** How often to look for local changes (ms). */
  intervalMs?: number;
  /** Debounce before uploading a change (ms). */
  delayMs?: number;
}

/**
 * Start background sync: polls for changes (same-tab localStorage writes fire no event), listens to
 * other tabs' `storage` events, uploads when the tab is hidden and when the network comes back.
 * Returns a stop function. Safe to call when no server is configured (it just reports "disabled").
 */
export function startAutoSync(opts: AutoSyncOptions = {}): () => void {
  const interval = opts.intervalMs ?? 20_000;
  const delay = opts.delayMs ?? 4_000;
  const tick = () => checkForChanges(delay);
  const poll = setInterval(tick, interval);
  const w = typeof window !== "undefined" ? window : null;
  const onStorage = (e: StorageEvent) => {
    if (e.key && isSyncedKey(e.key)) tick();
  };
  const onHide = () => {
    if (document.visibilityState === "hidden" && checkForChanges(0)) void uploadNow();
  };
  w?.addEventListener("storage", onStorage);
  w?.addEventListener("online", tick);
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", onHide);
  tick();
  return () => {
    clearInterval(poll);
    if (timer) clearTimeout(timer);
    timer = null;
    w?.removeEventListener("storage", onStorage);
    w?.removeEventListener("online", tick);
    if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onHide);
  };
}

/* ---------- Restore ---------- */

export type RestoreResult =
  | { ok: true; keys: number; updatedAt: number }
  | {
      ok: false;
      reason: "offline" | "disabled" | "no_save" | "invalid" | "error";
      message?: string;
    };

function isPayload(x: unknown): x is SavePayload {
  if (!x || typeof x !== "object") return false;
  const keys = (x as SavePayload).keys;
  return (
    (x as SavePayload).app === "forge" &&
    !!keys &&
    typeof keys === "object" &&
    Object.values(keys).every((v) => typeof v === "string")
  );
}

/**
 * Replace local forge:* data with the cloud copy (local data is backed up first). Reload afterwards.
 * Pass `syncCode` (another device's id) to adopt that device's save: this browser only switches to
 * the new id once the save was fetched successfully.
 */
export async function restoreFromCloud(syncCode?: string): Promise<RestoreResult> {
  const code = syncCode?.trim();
  if (code !== undefined && !isValidDeviceId(code)) return { ok: false, reason: "invalid" };
  patch({ state: "syncing" });
  const res = code ? await getSave<unknown>(code) : await getSave<unknown>();
  if (!res.ok) {
    if (!res.offline && res.status === 404) {
      patch({ state: "idle" });
      return { ok: false, reason: "no_save" };
    }
    fail(res);
    return res.offline
      ? { ok: false, reason: res.reason === "no-server" ? "disabled" : "offline" }
      : { ok: false, reason: "error", message: res.message ?? res.error };
  }
  const payload = res.data.data;
  if (!isPayload(payload)) {
    patch({ state: "error", error: "invalid" });
    return { ok: false, reason: "invalid" };
  }
  const s = ls();
  if (!s) return { ok: false, reason: "error", message: "storage unavailable" };
  const current = collectSave();
  try {
    if (projectStore) {
      await projectStore.backup(BACKUP_KEY, { app: "forge", version: 1, createdAt: current.at, data: current.keys });
      setItem(BACKUP_KEY, "indexedDB");
    } else s.setItem(BACKUP_KEY, JSON.stringify(current));
    await replaceKeys(s, current.keys, payload.keys);
  } catch {
    patch({ state: "error", error: "restore failed" });
    return { ok: false, reason: "error" };
  }
  if (code) setDeviceId(code);
  markSynced(res.data.updatedAt, fingerprint(collectSave().keys));
  return { ok: true, keys: Object.keys(payload.keys).length, updatedAt: res.data.updatedAt };
}

async function replaceKeys(s: Storage, current: Record<string, string>, next: Record<string, string>) {
  const apply = (from: Record<string, string>, to: Record<string, string>) => {
    const local = (key: string) => isSyncedKey(key) && !(projectStore && projectKey(key));
    for (const key of Object.keys(from)) if (local(key) && !(key in to)) s.removeItem(key);
    for (const [key, value] of Object.entries(to)) if (local(key)) s.setItem(key, value);
  };
  try {
    apply(current, next);
    if (projectStore) await projectStore.replace(next);
  } catch (error) {
    apply(next, current);
    throw error;
  }
}

/** Is there a pre-restore backup to roll back to? */
export const hasLocalBackup = () => !!ls()?.getItem(BACKUP_KEY);

/** Undo the last restore (puts the pre-restore local data back). Reload afterwards. */
export async function restoreLocalBackup(): Promise<boolean> {
  const s = ls();
  const raw = s?.getItem(BACKUP_KEY);
  if (!s || !raw) return false;
  try {
    const stored = raw === "indexedDB" ? await projectStore?.getBackup(BACKUP_KEY) : undefined;
    const backup = stored ? { app: "forge", keys: stored.data } : JSON.parse(raw) as unknown;
    if (!isPayload(backup)) return false;
    await replaceKeys(s, collectSave().keys, backup.keys);
    s.removeItem(BACKUP_KEY);
    patch({ dirty: true });
    return true;
  } catch {
    return false;
  }
}

/** Forget sync metadata (e.g. after switching sync code): next upload expects an empty cloud slot. */
export function resetSyncState() {
  for (const k of [VERSION_KEY, LAST_KEY, HASH_KEY]) setItem(k, null);
  patch({
    state: "idle",
    version: null,
    lastSync: null,
    remoteVersion: null,
    dirty: true,
    error: null,
  });
}
