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
import type { TestSpec } from "../classroom/gradeCore";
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
  /** Teacher calls: the class owner token, sent as X-Forge-Owner (never in a URL). */
  owner?: string;
  /** Resolve with the raw response text instead of parsed JSON (CSV export). */
  text?: boolean;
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
  if (opts.owner) headers["x-forge-owner"] = opts.owner;

  try {
    const res = await fetch(base + path, {
      method,
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      signal: ctrl.signal,
      // Only a same-origin classroom gateway can use a school login session.
      credentials: /^\/api\/(?:classes|assignments|join)(?:\/|$)/.test(path) ? "same-origin" : "omit",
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
    if (res.ok) return { ok: true, data: (opts.text ? text : parsed) as T };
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

/* ---------- Classroom (apps/forge-server/src/classroom.ts) ---------- */

export interface ClassInfo {
  retainUntil?: number | null;
  id: string;
  name: string;
  joinCode: string;
  createdAt: number;
  students: number;
  assignments: number;
}
export interface GradeSummary {
  score: number;
  maxScore: number;
  tests: { name: string; pass: boolean }[];
  metrics: { gates: number; ps: number; parts: number; wires: number };
  lockedBroken?: string[];
  oscillating?: boolean;
  error?: string;
}
export interface BoardPayload {
  root: string;
  circuits: Record<string, Circuit>;
}
export interface AssignmentSummary {
  privateTests?: boolean;
  code: string;
  classId: string;
  title: string;
  instructions: string;
  due: number | null;
  showResults: boolean;
  locked: string[];
  tests: number;
  createdAt: number;
  updatedAt: number;
  submitted: number;
  allPassing: number;
}
export interface MySubmission {
  at: number;
  count: number;
  /** Graded by the server (false only when it runs without a grader). */
  verified: boolean;
  /** Null while the teacher keeps results hidden until the due date. */
  result: GradeSummary | null;
  resultHidden: boolean;
}
export interface AssignmentView {
  privateTests?: boolean;
  retainUntil?: number | null;
  code: string;
  title: string;
  instructions: string;
  className: string;
  starter: BoardPayload;
  locked: string[];
  spec: TestSpec | null;
  due: number | null;
  showResults: boolean;
  open: boolean;
  now: number;
  mine: MySubmission | null;
}
export interface ClassDetail extends Omit<ClassInfo, "assignments"> {
  assignments: AssignmentSummary[];
  roster: { sid: string; name: string; joinedAt: number }[];
}
export interface DashboardRow {
  simulatorVersion?: string;
  testVersion?: string;
  sid: string;
  name: string;
  at: number | null;
  count: number;
  verified: boolean;
  result: GradeSummary | null;
}
export interface Dashboard {
  assignment: AssignmentSummary;
  class: ClassInfo;
  tests: { name: string }[];
  spec: TestSpec;
  rows: DashboardRow[];
}
export interface SubmissionFull extends DashboardRow {
  at: number;
  project: BoardPayload;
}
export interface NewAssignment {
  privateTests?: boolean;
  title: string;
  instructions: string;
  starter: BoardPayload;
  locked: string[];
  spec: TestSpec;
  due: number | null;
  showResults: boolean;
}

export const classroomSession = (signal?: AbortSignal) =>
  request<{ managed: boolean; teacher: boolean }>("GET", "/api/classes/session", signal ? { signal } : {});

export const rotateTeacherKey = (owner: string) =>
  request<{ ownerToken: string }>("POST", "/api/classes/rotate-key", { body: { confirm: true }, owner });

/** Managed classes use the school session. Independent teachers receive a key on first creation. */
export const createClass = (name: string, owner?: string, retainUntil?: number | null) =>
  request<{ class: ClassInfo; ownerToken?: string }>("POST", "/api/classes", { body: { name, ...(retainUntil != null && { retainUntil }) }, ...(owner ? { owner } : {}) });

export const listClasses = (owner: string, signal?: AbortSignal) =>
  request<{ classes: ClassInfo[] }>("GET", "/api/classes", { owner, ...(signal ? { signal } : {}) });

export const getClass = (id: string, owner: string, signal?: AbortSignal) =>
  request<ClassDetail>("GET", `/api/classes/${enc(id)}`, { owner, ...(signal ? { signal } : {}) });

export const createAssignment = (classId: string, owner: string, a: NewAssignment) =>
  request<AssignmentSummary>("POST", `/api/classes/${enc(classId)}/assignments`, { body: a, owner, timeoutMs: 15_000 });

export const updateAssignment = (code: string, owner: string, patch: Partial<NewAssignment>) =>
  request<AssignmentSummary>("PUT", `/api/assignments/${enc(code)}`, { body: patch, owner, timeoutMs: 15_000 });

/** The student's view: starter, spec and (with this device's id) their own last submission. */
export const getAssignment = (code: string, signal?: AbortSignal) =>
  request<AssignmentView>("GET", `/api/assignments/${enc(code)}`, { identify: true, timeoutMs: 15_000, ...(signal ? { signal } : {}) });

export const getMySubmission = (code: string) =>
  request<MySubmission & { project: BoardPayload }>("GET", `/api/assignments/${enc(code)}/mine`, { identify: true, timeoutMs: 15_000 });

export function joinClass(code: string, name: string) {
  return request<{ class: { name: string }; assignments: { code: string; title: string; due: number | null; open: boolean }[] }>("POST", "/api/join", {
    body: { code, device: getDeviceId(), name },
  });
}

/** Send the board. The server grades it again; `claimed` is only kept when it has no grader. */
export function submitAssignment(code: string, name: string, project: BoardPayload, claimed?: GradeSummary) {
  return request<{ submission: MySubmission }>("POST", `/api/assignments/${enc(code)}/submit`, {
    body: { device: getDeviceId(), name, project, ...(claimed ? { claimed } : {}) },
    timeoutMs: 20_000,
  });
}

export const getSubmissions = (code: string, owner: string, signal?: AbortSignal) =>
  request<Dashboard>("GET", `/api/assignments/${enc(code)}/submissions`, { owner, timeoutMs: 15_000, ...(signal ? { signal } : {}) });

export const getSubmission = (code: string, sid: string, owner: string) =>
  request<SubmissionFull>("GET", `/api/assignments/${enc(code)}/submissions/${enc(sid)}`, { owner, timeoutMs: 15_000 });

export const exportSubmissionsCsv = (code: string, owner: string) =>
  request<string>("GET", `/api/assignments/${enc(code)}/export.csv`, { owner, text: true, timeoutMs: 15_000 });

export const exportReplay = (code: string, sid: string, owner: string) =>
  request<string>("GET", `/api/assignments/${enc(code)}/replay/${enc(sid)}`, { owner, text: true, timeoutMs: 15_000 });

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
