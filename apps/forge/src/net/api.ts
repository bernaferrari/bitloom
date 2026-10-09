/*
 * Client for the Forge community server (apps/forge-server).
 *
 * Every call resolves — it never throws. Results are one of:
 *   { ok: true, data }                       success
 *   { ok: false, offline: true, reason }     no server configured, network down, or timeout
 *   { ok: false, offline: false, status, error, message? }   the server answered with an error
 *
 * Base URL: localStorage["forge:api"] (handy for testing) overrides import.meta.env.VITE_FORGE_API.
 * With neither set the game is purely local and every call is `{ ok:false, offline:true, reason:"no-server" }`.
 */
import type { Circuit } from "../model/types";
import { getDeviceId, getDisplayName } from "./device";

export const API_KEY = "forge:api";
const DEFAULT_TIMEOUT = 8_000;

export interface ApiOk<T> {
  ok: true;
  data: T;
}
export interface ApiOffline {
  ok: false;
  offline: true;
  reason: "no-server" | "network" | "timeout";
}
export interface ApiError {
  ok: false;
  offline: false;
  status: number;
  /** Stable machine code from the server, e.g. "bad_title", "rate_limited", "conflict". */
  error: string;
  message?: string;
  /** Extra fields of the error body (e.g. `updatedAt` on a save conflict). */
  body?: Record<string, unknown>;
}
export type ApiResult<T> = ApiOk<T> | ApiOffline | ApiError;

/* ---------- Response types (mirror apps/forge-server/src/app.ts) ---------- */

export interface Bin {
  lo: number;
  hi: number;
  count: number;
}
export interface Histogram {
  min: number;
  max: number;
  bins: Bin[];
  /** The last bin also holds everything above its `hi` (tail clipped at p95). */
  overflow: boolean;
}
export interface Standing {
  rank: number;
  total: number;
  /** % of other players with a strictly worse score (100 = best or alone). */
  percentile: number;
}
export interface ScoreLine {
  name: string;
  gatesPerLane: number;
  critical: number;
  lanes: number;
  score: number;
  at: number;
}
export interface TopEntry extends ScoreLine {
  rank: number;
  you: boolean;
}
export interface Leaderboard {
  order: string;
  total: number;
  top: TopEntry[];
  histograms: { score: Histogram; gates: Histogram; critical: Histogram };
  me: (ScoreLine & Standing) | null;
}
export interface ScoreResult extends Standing {
  improved: boolean;
  best: ScoreLine;
}
export interface BlueprintStats {
  circuits: number;
  parts: number;
  wires: number;
  chips: number;
}
export interface BlueprintSummary {
  id: string;
  title: string;
  description: string;
  author: string;
  order: string | null;
  root: string;
  stats: BlueprintStats;
  createdAt: number;
  likes: number;
  liked: boolean;
  mine: boolean;
}
export interface BlueprintFull extends BlueprintSummary {
  circuits: Record<string, Circuit>;
}
export interface BlueprintList {
  total: number;
  sort: "new" | "top";
  offset: number;
  items: BlueprintSummary[];
}
export interface Health {
  ok: true;
  version: string;
  time: number;
  orders: number;
  blueprints: number;
  saves: number;
}
export interface CloudSaveRecord<T = unknown> {
  updatedAt: number;
  bytes: number;
  data: T;
}

/* ---------- Base URL ---------- */

export function apiBase(): string | null {
  let url: string | undefined;
  try {
    url = localStorage.getItem(API_KEY) ?? undefined;
  } catch {
    /* storage unavailable */
  }
  url ||= (import.meta.env?.VITE_FORGE_API as string | undefined) ?? undefined;
  url = url?.trim();
  return url ? url.replace(/\/+$/, "") : null;
}

/** Point the client at a server (or `null` to fall back to VITE_FORGE_API / offline). */
export function setApiBase(url: string | null) {
  try {
    if (url && url.trim()) localStorage.setItem(API_KEY, url.trim());
    else localStorage.removeItem(API_KEY);
  } catch {
    /* ignore */
  }
}

export const isConfigured = () => apiBase() !== null;

/* ---------- Core request ---------- */

export interface RequestOptions {
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  signal?: AbortSignal;
  /** Send X-Forge-Device so the server can mark "you" / "liked" / "mine" in responses. */
  identify?: boolean;
}

export async function request<T>(
  method: string,
  path: string,
  opts: RequestOptions = {},
): Promise<ApiResult<T>> {
  const base = apiBase();
  if (!base) return { ok: false, offline: true, reason: "no-server" };
  if (typeof fetch !== "function") return { ok: false, offline: true, reason: "network" };

  const ctrl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    ctrl.abort();
  }, opts.timeoutMs ?? DEFAULT_TIMEOUT);
  const onAbort = () => ctrl.abort();
  opts.signal?.addEventListener("abort", onAbort, { once: true });

  const headers: Record<string, string> = { accept: "application/json", ...opts.headers };
  if (opts.body !== undefined) headers["content-type"] = "application/json";
  if (opts.identify) headers["x-forge-device"] = getDeviceId();

  try {
    const res = await fetch(base + path, {
      method,
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      signal: ctrl.signal,
      credentials: "omit",
      cache: "no-store",
    });
    let parsed: unknown = null;
    const text = await res.text();
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }
    if (res.ok) return { ok: true, data: parsed as T };
    const body = (parsed && typeof parsed === "object" ? parsed : {}) as Record<string, unknown>;
    // A proxy answering 502/503/504 without our JSON means the server itself is unreachable.
    if (res.status >= 502 && res.status <= 504 && typeof body.error !== "string")
      return { ok: false, offline: true, reason: "network" };
    return {
      ok: false,
      offline: false,
      status: res.status,
      error: typeof body.error === "string" ? body.error : `http_${res.status}`,
      ...(typeof body.message === "string" ? { message: body.message } : {}),
      body,
    };
  } catch {
    return { ok: false, offline: true, reason: timedOut ? "timeout" : "network" };
  } finally {
    clearTimeout(timer);
    opts.signal?.removeEventListener("abort", onAbort);
  }
}

const enc = encodeURIComponent;

/* ---------- Endpoints ---------- */

export const health = (signal?: AbortSignal) =>
  request<Health>("GET", "/api/health", { timeoutMs: 4_000, ...(signal ? { signal } : {}) });

export interface ScoreSubmission {
  order: string;
  gatesPerLane: number;
  critical: number;
  lanes: number;
  /** Optional proof: the circuits of the scoring design. */
  design?: { root: string; circuits: Record<string, Circuit> };
}

/** Submit a design record. The server keeps only your best per order; device + name are added here. */
export function submitScore(s: ScoreSubmission) {
  const name = getDisplayName();
  return request<ScoreResult>("POST", "/api/scores", {
    body: { device: getDeviceId(), ...(name ? { name } : {}), ...s },
  });
}

/**
 * Upload every local design record (e.g. `readRecords()` from ui/Hub). Stops early when offline.
 * Resolves to how many were accepted.
 */
export async function submitRecords(
  records: Record<string, { gatesPerLane: number; critical: number; lanes: number }>,
): Promise<number> {
  let n = 0;
  for (const [order, r] of Object.entries(records)) {
    const res = await submitScore({
      order,
      gatesPerLane: r.gatesPerLane,
      critical: r.critical,
      lanes: Math.max(1, r.lanes),
    });
    if (res.ok) n++;
    else if (res.offline) break;
  }
  return n;
}

export const getLeaderboard = (order: string, signal?: AbortSignal) =>
  request<Leaderboard>("GET", `/api/leaderboard/${enc(order)}`, {
    identify: true,
    ...(signal ? { signal } : {}),
  });

export interface BlueprintSubmission {
  title: string;
  description?: string;
  circuits: Record<string, Circuit>;
  /** Id of the circuit to import as the top-level chip. */
  root: string;
  order?: string;
}

export function publishBlueprint(b: BlueprintSubmission) {
  const name = getDisplayName();
  return request<{ id: string }>("POST", "/api/blueprints", {
    body: { device: getDeviceId(), ...(name ? { name } : {}), ...b },
    timeoutMs: 15_000,
  });
}

export interface BlueprintQuery {
  order?: string;
  sort?: "new" | "top";
  limit?: number;
  offset?: number;
  /** Only my own blueprints. */
  mine?: boolean;
}

export function listBlueprints(q: BlueprintQuery = {}, signal?: AbortSignal) {
  const p = new URLSearchParams();
  if (q.order) p.set("order", q.order);
  if (q.sort) p.set("sort", q.sort);
  if (q.limit) p.set("limit", String(q.limit));
  if (q.offset) p.set("offset", String(q.offset));
  if (q.mine) p.set("mine", "1");
  const qs = p.toString();
  return request<BlueprintList>("GET", `/api/blueprints${qs ? `?${qs}` : ""}`, {
    identify: true,
    ...(signal ? { signal } : {}),
  });
}

export const getBlueprint = (id: string, signal?: AbortSignal) =>
  request<BlueprintFull>("GET", `/api/blueprints/${enc(id)}`, {
    identify: true,
    timeoutMs: 15_000,
    ...(signal ? { signal } : {}),
  });

export const likeBlueprint = (id: string, like = true) =>
  request<{ id: string; likes: number; liked: boolean }>(
    "POST",
    `/api/blueprints/${enc(id)}/like`,
    { body: { device: getDeviceId(), like } },
  );

export const deleteBlueprint = (id: string) =>
  request<{ deleted: boolean }>("DELETE", `/api/blueprints/${enc(id)}`, { identify: true });

/**
 * Upload the cloud save. `base` is the `updatedAt` you last synced (0 = "I expect no save yet");
 * if the server holds a different version it answers `{ ok:false, status:409, error:"conflict", body:{updatedAt} }`.
 * Omit `base` to overwrite unconditionally.
 */
export function putSave(data: unknown, base?: number) {
  return request<{ updatedAt: number; bytes: number }>("PUT", `/api/saves/${enc(getDeviceId())}`, {
    body: data,
    timeoutMs: 30_000,
    ...(base !== undefined ? { headers: { "x-forge-base": String(base) } } : {}),
  });
}

/** `{ ok:false, status:404, error:"no_save" }` when nothing is stored for this device (or the given sync code). */
export const getSave = <T = unknown>(device: string = getDeviceId()) =>
  request<CloudSaveRecord<T>>("GET", `/api/saves/${enc(device)}`, { timeoutMs: 30_000 });

export const deleteSave = () =>
  request<{ deleted: boolean }>("DELETE", `/api/saves/${enc(getDeviceId())}`);

/** Human-readable reason for a failed result (English; UI components translate the common cases). */
export function describeFailure(r: ApiOffline | ApiError): string {
  if (r.offline)
    return r.reason === "no-server"
      ? "No community server configured"
      : r.reason === "timeout"
        ? "The server took too long to answer"
        : "Can't reach the server";
  return r.message ?? r.error;
}
