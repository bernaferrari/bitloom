/*
 * Forge community API: leaderboards, blueprint gallery, cloud saves, classrooms (classroom.ts).
 * `createApp(config)` returns a plain `(req, res)` handler for node:http, so tests (and any
 * framework) can mount it directly.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Config } from "./config.js";
import { TokenBuckets } from "./rateLimit.js";
import { createClassroom, type Grader } from "./classroom.js";
import {
  Store,
  designScore,
  hashDevice,
  newBlueprintId,
  type BlueprintMeta,
  type ScoreEntry,
} from "./store.js";
import * as v from "./validate.js";
import { HttpError, bad } from "./validate.js";

export const VERSION = "0.1.0";
const TOP_N = 50;
const HIST_BINS = 20;
const DAY = 86_400_000;

/* ---------- Histograms (Zachtronics-style "where do I stand") ---------- */

export interface Bin {
  lo: number;
  hi: number;
  count: number;
}
export interface Histogram {
  min: number;
  max: number;
  bins: Bin[];
  /** True when the last bin also counts every value above `hi` (long tails are clipped at p95). */
  overflow: boolean;
}

export function histogram(values: number[], maxBins = HIST_BINS): Histogram {
  if (values.length === 0) return { min: 0, max: 0, bins: [], overflow: false };
  const sorted = [...values].sort((a, b) => a - b);
  const min = sorted[0]!;
  const max = sorted[sorted.length - 1]!;
  // Clip long tails so one terrible design does not squash everyone else into a single bar.
  const cap = sorted.length >= 20 ? Math.max(min, sorted[Math.floor(sorted.length * 0.95)]!) : max;
  const width = Math.max(1, Math.ceil((cap - min + 1) / maxBins));
  const n = Math.max(1, Math.ceil((cap - min + 1) / width));
  const bins: Bin[] = Array.from({ length: n }, (_, i) => ({
    lo: min + i * width,
    hi: min + (i + 1) * width - 1,
    count: 0,
  }));
  for (const x of sorted) bins[Math.min(n - 1, Math.floor((x - min) / width))]!.count++;
  return { min, max, bins, overflow: cap < max };
}

/* ---------- Helpers ---------- */

function send(
  res: ServerResponse,
  status: number,
  body: unknown,
  extra: Record<string, string> = {},
) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(text),
    ...extra,
  });
  res.end(text);
}

/** Oversized bodies up to this many extra bytes are drained so the client reliably sees the 413. */
const DRAIN_MAX = 4_000_000;

async function readBody(req: IncomingMessage, limit: number): Promise<string> {
  const ct = req.headers["content-type"] ?? "";
  // Forcing JSON also forces a CORS preflight for cross-origin browser writes.
  if (!/^application\/json\b/i.test(ct))
    throw new HttpError(415, "json_required", "content-type must be application/json");
  const tooLarge = () => new HttpError(413, "too_large", `body limit is ${limit} bytes`);
  const declared = Number(req.headers["content-length"] ?? NaN);
  if (Number.isFinite(declared) && declared > limit + DRAIN_MAX) throw tooLarge();
  // Event-based (not for-await) so an oversized body does not destroy the socket before we answer.
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    let over = Number.isFinite(declared) && declared > limit;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > limit) over = true;
      if (size > limit + DRAIN_MAX) {
        // Not worth draining any further: answer now; the connection is closed after the 413.
        req.removeAllListeners("data");
        req.resume();
        reject(tooLarge());
        return;
      }
      if (!over) chunks.push(chunk);
    });
    req.once("end", () =>
      over ? reject(tooLarge()) : resolve(Buffer.concat(chunks).toString("utf8")),
    );
    req.once("error", reject);
  });
}

async function readJson(req: IncomingMessage, limit: number): Promise<Record<string, unknown>> {
  const text = await readBody(req, limit);
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw bad("bad_json", "body is not valid JSON");
  }
  if (!v.isRecord(data)) throw bad("bad_json", "body must be a JSON object");
  return data;
}

const byScore = (a: ScoreEntry, b: ScoreEntry) =>
  a.score - b.score || a.gatesPerLane - b.gatesPerLane || a.critical - b.critical || a.at - b.at;

/* ---------- The app ---------- */

export interface App {
  handler: (req: IncomingMessage, res: ServerResponse) => void;
  store: Store;
  /** Wait for pending disk writes. */
  close: () => Promise<void>;
}

export interface AppOptions {
  /** Grades classroom submissions (see grader.ts). Without one, results are kept as unverified. */
  grader?: Grader | null;
}

export async function createApp(config: Config, options: AppOptions = {}): Promise<App> {
  const store = new Store(config.dataDir);
  await store.load();
  const reads = new TokenBuckets(
    config.readRate.capacity,
    config.readRate.perSecond,
    50_000,
    config.now,
  );
  const writes = new TokenBuckets(
    config.writeRate.capacity,
    config.writeRate.perSecond,
    50_000,
    config.now,
  );
  const L = config.limits;
  const allowOrders = new Set(config.orders);
  /** Sorted leaderboard cache, invalidated per order on write. */
  const sortedCache = new Map<string, [string, ScoreEntry][]>();
  const now = () => config.now();

  const clientIp = (req: IncomingMessage) => {
    if (config.trustProxy) {
      const xff = req.headers["x-forwarded-for"];
      const first = (Array.isArray(xff) ? xff[0] : xff)?.split(",")[0]?.trim();
      if (first) return first;
    }
    return req.socket.remoteAddress ?? "unknown";
  };

  const corsHeaders = (req: IncomingMessage): Record<string, string> => {
    if (config.corsOrigins === "*") return { "access-control-allow-origin": "*" };
    const origin = req.headers.origin;
    if (origin && config.corsOrigins.includes(origin))
      return { "access-control-allow-origin": origin, vary: "Origin" };
    return { vary: "Origin" };
  };

  /** Optional caller identity for "you" markers; never required for reads. */
  const viewer = (req: IncomingMessage): string | null => {
    const h = req.headers["x-forge-device"];
    const d = Array.isArray(h) ? h[0] : h;
    try {
      return d ? hashDevice(v.device(d)) : null;
    } catch {
      return null;
    }
  };

  const checkOrder = (raw: unknown, creating: boolean) => {
    const id = v.orderId(raw);
    if (allowOrders.size > 0 && !allowOrders.has(id))
      throw bad("unknown_order", "order is not on this server's allow-list");
    if (creating && !store.scores.has(id) && store.scores.size >= L.maxOrders)
      throw new HttpError(507, "storage_full", "too many distinct orders");
    return id;
  };

  const sortedBoard = (order: string) => {
    let s = sortedCache.get(order);
    if (!s) {
      s = [...(store.board(order) ?? new Map<string, ScoreEntry>()).entries()].sort((a, b) =>
        byScore(a[1], b[1]),
      );
      sortedCache.set(order, s);
    }
    return s;
  };

  const standing = (order: string, score: number) => {
    const all = sortedBoard(order);
    let better = 0;
    let worse = 0;
    for (const [, e] of all) {
      if (e.score < score) better++;
      else if (e.score > score) worse++;
    }
    const total = all.length;
    return {
      rank: better + 1,
      total,
      percentile: total <= 1 ? 100 : Math.round((100 * worse) / (total - 1)),
    };
  };

  const publicBlueprint = (m: BlueprintMeta, me: string | null) => {
    const likes = store.likes.get(m.id);
    return {
      id: m.id,
      title: m.title,
      description: m.description,
      author: m.author,
      order: m.order,
      root: m.root,
      stats: m.stats,
      createdAt: m.createdAt,
      likes: likes?.size ?? 0,
      liked: me ? (likes?.has(me) ?? false) : false,
      mine: me !== null && m.owner === me,
    };
  };

  const classroom = createClassroom({
    config,
    store,
    grader: options.grader ?? null,
    readJson,
    clientIp,
  });
  await classroom.load();

  /* ----- Route handlers ----- */

  async function postScore(req: IncomingMessage) {
    const body = await readJson(req, L.maxCircuitBytes + 4_096);
    const dev = hashDevice(v.device(body.device));
    const order = checkOrder(body.order, true);
    const gatesPerLane = v.int(body.gatesPerLane, "gatesPerLane", 0, 100_000);
    const critical = v.int(body.critical, "critical", 0, 10_000);
    const lanes = v.int(body.lanes, "lanes", 1, 256);
    let design: unknown | undefined;
    if (body.design !== undefined && body.design !== null) {
      if (!v.isRecord(body.design)) throw bad("bad_design", "design must be {circuits, root}");
      v.circuits(body.design.circuits, body.design.root, L.maxParts);
      if (JSON.stringify(body.design.circuits).length > L.maxCircuitBytes)
        throw new HttpError(413, "too_large", "design is too large");
      design = { root: body.design.root, circuits: body.design.circuits };
    }
    const prev = store.board(order)?.get(dev);
    const name = body.name === undefined ? (prev?.name ?? "") : v.displayName(body.name);
    const score = designScore(gatesPerLane, critical);
    const candidate: ScoreEntry = {
      name,
      gatesPerLane,
      critical,
      lanes,
      score,
      at: now(),
      hasDesign: design !== undefined,
    };
    // Same score/gates/delay as before is not an improvement (the older timestamp wins ties).
    const improved = !prev || byScore(candidate, prev) < 0;
    let best: ScoreEntry;
    if (improved) {
      best = candidate;
      await store.putScore(order, dev, best, design);
      sortedCache.delete(order);
    } else {
      best = prev;
    }
    if (prev && name !== prev.name) {
      await store.renameScores(dev, name);
      sortedCache.clear();
    }
    const { hasDesign: _h, ...shown } = best;
    return { improved, best: shown, ...standing(order, best.score) };
  }

  function getLeaderboard(req: IncomingMessage, rawOrder: string) {
    const order = checkOrder(rawOrder, false);
    const me = viewer(req);
    const all = sortedBoard(order);
    const top = [];
    let rank = 0;
    let lastScore = -1;
    for (let i = 0; i < Math.min(TOP_N, all.length); i++) {
      const [dev, e] = all[i]!;
      if (e.score !== lastScore) {
        rank = i + 1;
        lastScore = e.score;
      }
      top.push({
        rank,
        name: e.name,
        gatesPerLane: e.gatesPerLane,
        critical: e.critical,
        lanes: e.lanes,
        score: e.score,
        at: e.at,
        you: dev === me,
      });
    }
    const entries = all.map(([, e]) => e);
    const mine = me ? store.board(order)?.get(me) : undefined;
    return {
      order,
      total: all.length,
      top,
      histograms: {
        score: histogram(entries.map((e) => e.score)),
        gates: histogram(entries.map((e) => e.gatesPerLane)),
        critical: histogram(entries.map((e) => e.critical)),
      },
      me: mine
        ? {
            ...standing(order, mine.score),
            name: mine.name,
            gatesPerLane: mine.gatesPerLane,
            critical: mine.critical,
            lanes: mine.lanes,
            score: mine.score,
            at: mine.at,
          }
        : null,
    };
  }

  async function postBlueprint(req: IncomingMessage) {
    const body = await readJson(req, L.maxCircuitBytes + 8_192);
    const owner = hashDevice(v.device(body.device));
    const title = v.cleanText(body.title, 60);
    if (!title) throw bad("bad_title", "title is required (max 60 chars)");
    const description = v.cleanText(body.description, 400, true);
    const order =
      body.order === undefined || body.order === null || body.order === ""
        ? null
        : checkOrder(body.order, false);
    const { root, stats } = v.circuits(body.circuits, body.root, L.maxParts);
    const circuitsJson = JSON.stringify(body.circuits);
    if (circuitsJson.length > L.maxCircuitBytes)
      throw new HttpError(
        413,
        "too_large",
        `circuits must serialise to at most ${L.maxCircuitBytes} bytes`,
      );
    if (store.blueprints.size >= L.maxBlueprints)
      throw new HttpError(507, "storage_full", "the gallery is full");
    const since = now() - DAY;
    let recent = 0;
    for (const m of store.blueprints.values())
      if (m.owner === owner && m.createdAt > since) recent++;
    if (recent >= L.blueprintsPerDay)
      throw new HttpError(429, "daily_limit", `at most ${L.blueprintsPerDay} blueprints per day`);
    let id = newBlueprintId();
    while (store.blueprints.has(id)) id = newBlueprintId();
    const author = v.displayName(body.name);
    await store.putBlueprint({
      id,
      title,
      description,
      author,
      order,
      root,
      stats,
      createdAt: now(),
      owner,
      circuits: JSON.parse(circuitsJson) as Record<string, unknown>,
    });
    return { id };
  }

  function listBlueprints(req: IncomingMessage, q: URLSearchParams) {
    const me = viewer(req);
    const orderQ = q.get("order");
    const order = orderQ ? v.orderId(orderQ) : null;
    const sort = q.get("sort") === "top" ? "top" : "new";
    const limit = Math.min(100, Math.max(1, Number(q.get("limit")) || 30));
    const offset = Math.min(1_000_000, Math.max(0, Number(q.get("offset")) || 0));
    const mineOnly = q.get("mine") === "1" && me !== null;
    let items = [...store.blueprints.values()].filter(
      (m) => (!order || m.order === order) && (!mineOnly || m.owner === me),
    );
    const likes = (m: BlueprintMeta) => store.likes.get(m.id)?.size ?? 0;
    items.sort(
      sort === "top"
        ? (a, b) => likes(b) - likes(a) || b.createdAt - a.createdAt
        : (a, b) => b.createdAt - a.createdAt,
    );
    const total = items.length;
    items = items.slice(offset, offset + limit);
    return { total, sort, offset, items: items.map((m) => publicBlueprint(m, me)) };
  }

  async function getBlueprint(req: IncomingMessage, rawId: string) {
    const id = v.blueprintId(rawId);
    const rec = await store.getBlueprint(id);
    if (!rec) throw new HttpError(404, "not_found");
    return { ...publicBlueprint(rec, viewer(req)), circuits: rec.circuits };
  }

  async function likeBlueprint(req: IncomingMessage, rawId: string) {
    const id = v.blueprintId(rawId);
    const body = await readJson(req, 1_024);
    const dev = hashDevice(v.device(body.device));
    if (!store.blueprints.has(id)) throw new HttpError(404, "not_found");
    const like = body.like !== false;
    const likes = await store.setLike(id, dev, like);
    return { id, likes, liked: like };
  }

  async function deleteBlueprint(req: IncomingMessage, rawId: string) {
    const id = v.blueprintId(rawId);
    const me = viewer(req);
    const m = store.blueprints.get(id);
    if (!m) throw new HttpError(404, "not_found");
    if (!me || m.owner !== me)
      throw new HttpError(403, "forbidden", "only the publisher can delete a blueprint");
    await store.deleteBlueprint(id);
    return { deleted: true };
  }

  async function putSave(req: IncomingMessage, rawDevice: string) {
    const dev = hashDevice(v.device(rawDevice));
    const text = await readBody(req, L.maxSaveBytes);
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      throw bad("bad_json", "body is not valid JSON");
    }
    if (!v.isRecord(data)) throw bad("bad_json", "save must be a JSON object");
    const current = await store.saveVersion(dev);
    // Optimistic concurrency: the client says which version it last saw ("0" = none).
    const baseH = req.headers["x-forge-base"];
    const base = typeof baseH === "string" && baseH !== "" ? Number(baseH) : null;
    if (base !== null && Number.isFinite(base) && (current ?? 0) !== base) {
      throw Object.assign(
        new HttpError(409, "conflict", "the cloud save changed since you last synced"),
        { extra: { updatedAt: current } },
      );
    }
    if (current === null && store.saves.size >= L.maxSaves)
      throw new HttpError(507, "storage_full", "cloud saves are full");
    const updatedAt = Math.max(now(), (current ?? 0) + 1);
    // Re-serialise compactly: canonical, and strips whitespace padding.
    const raw = JSON.stringify(data);
    await store.putSave(dev, raw, updatedAt);
    return { updatedAt, bytes: Buffer.byteLength(raw) };
  }

  /* ----- Dispatch ----- */

  async function route(req: IncomingMessage, res: ServerResponse, cors: Record<string, string>) {
    const url = new URL(req.url ?? "/", "http://forge.local");
    const parts = url.pathname
      .replace(/\/+$/, "")
      .split("/")
      .filter(Boolean)
      .map((s) => {
        try {
          return decodeURIComponent(s);
        } catch {
          throw new HttpError(404, "not_found");
        }
      });
    const method = req.method ?? "GET";
    if (parts[0] !== "api") throw new HttpError(404, "not_found");
    const [, a, b, c] = parts;
    const ok = (status: number, body: unknown, extra: Record<string, string> = {}) =>
      send(res, status, body, { ...cors, ...extra });

    const isWrite = method !== "GET" && method !== "HEAD";
    if (!(a === "health" && !isWrite)) {
      const wait = (isWrite ? writes : reads).take(clientIp(req));
      if (wait > 0)
        throw Object.assign(new HttpError(429, "rate_limited", "slow down"), {
          headers: { "retry-after": String(wait) },
        });
    }

    if (a === "health" && !b && method === "GET") {
      return ok(200, {
        ok: true,
        version: VERSION,
        time: now(),
        orders: store.scores.size,
        blueprints: store.blueprints.size,
        saves: store.saves.size,
        classes: classroom.data.classes.size,
        grading: options.grader ? "server" : "none",
      });
    }
    if (a === "scores" && !b && method === "POST") return ok(200, await postScore(req));
    if (a === "leaderboard" && b && !c && method === "GET") return ok(200, getLeaderboard(req, b));
    if (a === "blueprints") {
      if (!b && method === "GET") return ok(200, listBlueprints(req, url.searchParams));
      if (!b && method === "POST") return ok(201, await postBlueprint(req));
      if (b && !c && method === "GET") return ok(200, await getBlueprint(req, b));
      if (b && !c && method === "DELETE") return ok(200, await deleteBlueprint(req, b));
      if (b && c === "like" && parts.length === 4 && method === "POST")
        return ok(200, await likeBlueprint(req, b));
    }
    if (a === "saves" && b && !c) {
      const nocache = { "cache-control": "no-store" };
      if (method === "PUT") return ok(200, await putSave(req, b), nocache);
      if (method === "GET") {
        const raw = await store.getSaveRaw(hashDevice(v.device(b)));
        if (raw === null) throw new HttpError(404, "no_save", "no cloud save for this device");
        return ok(200, raw, nocache);
      }
      if (method === "DELETE") {
        const deleted = await store.deleteSave(hashDevice(v.device(b)));
        return ok(200, { deleted });
      }
    }
    if (a === "classes" || a === "assignments" || a === "join") {
      const r = await classroom.route(method, parts, req);
      if (r) return ok(r.status, r.body, r.headers);
      if (parts.length <= 5) throw new HttpError(405, "method_not_allowed");
    }
    if (
      ["health", "scores", "leaderboard", "blueprints", "saves"].includes(a ?? "") &&
      parts.length <= 4
    )
      throw new HttpError(405, "method_not_allowed");
    throw new HttpError(404, "not_found");
  }

  const handler = (req: IncomingMessage, res: ServerResponse) => {
    const started = Date.now();
    const cors = corsHeaders(req);
    const base = { "x-content-type-options": "nosniff", "cache-control": "no-store", ...cors };
    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        ...base,
        "access-control-allow-methods": "GET, POST, PUT, DELETE, OPTIONS",
        "access-control-allow-headers": "content-type, x-forge-device, x-forge-base, x-forge-owner",
        "access-control-max-age": "600",
      });
      res.end();
      return;
    }
    route(req, res, base)
      .catch((e: unknown) => {
        if (res.headersSent) return;
        if (e instanceof HttpError) {
          const ex = e as HttpError & {
            headers?: Record<string, string>;
            extra?: Record<string, unknown>;
          };
          // On oversized bodies stop reading and close, instead of draining megabytes.
          const close = e.status === 413 ? { connection: "close" } : {};
          send(
            res,
            e.status,
            { error: e.code, message: e.message, ...ex.extra },
            { ...base, ...ex.headers, ...close },
          );
        } else {
          console.error("[forge-server] internal error:", e instanceof Error ? e.message : e);
          send(res, 500, { error: "internal" }, base);
        }
      })
      .finally(() => {
        // Log the route shape only: device ids in /api/saves/:device are secrets.
        if (config.log) {
          const path = (req.url ?? "")
            .split("?")[0]!
            .replace(/^\/api\/saves\/[^/]+/, "/api/saves/:device");
          console.log(`${req.method} ${path} ${res.statusCode} ${Date.now() - started}ms`);
        }
      });
  };

  return { handler, store, close: async () => { await classroom.close(); await store.flush(); } };
}
