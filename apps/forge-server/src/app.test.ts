import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp, histogram, type App } from "./app.js";
import { configFromEnv, type Config } from "./config.js";
import { TokenBuckets } from "./rateLimit.js";
import { cleanText } from "./validate.js";

const DEV_A = "aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa";
const DEV_B = "bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb";
const DEV_C = "cccccccc-3333-4333-8333-cccccccccccc";

let dir: string;
let app: App;
let server: Server;
let base: string;

async function boot(overrides: Partial<Config> = {}) {
  const cfg = configFromEnv(
    { FORGE_DATA_DIR: dir },
    {
      readRate: { capacity: 1000, perSecond: 100 },
      writeRate: { capacity: 1000, perSecond: 100 },
      ...overrides,
    },
  );
  app = await createApp(cfg);
  server = createServer(app.handler);
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function shutdown() {
  await new Promise<void>((r) => server.close(() => r()));
  server.closeAllConnections();
  await app.close();
}

const json = (body: unknown, extra: Record<string, string> = {}) => ({
  headers: { "content-type": "application/json", ...extra },
  body: JSON.stringify(body),
});
async function call(
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
) {
  const init: RequestInit =
    body === undefined ? { method, headers } : { method, ...json(body, headers) };
  const res = await fetch(base + path, init);
  const text = await res.text();
  return {
    status: res.status,
    headers: res.headers,
    body: text ? (JSON.parse(text) as Record<string, any>) : null,
  };
}

const chip = (id: string, parts = 2, extra: Record<string, unknown> = {}) => ({
  id,
  name: `Chip ${id}`,
  isChip: true,
  parts: Array.from({ length: parts }, (_, i) => ({
    id: `p${i}`,
    kind: "nand",
    x: i * 4,
    y: 0,
    rot: 0,
    props: {},
  })),
  wires:
    parts > 1 ? [{ id: "w0", from: { part: "p0", pin: "out" }, to: { part: "p1", pin: "a" } }] : [],
  notes: [],
  ...extra,
});

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "forge-server-"));
  await boot();
});
afterEach(async () => {
  await shutdown();
  await rm(dir, { recursive: true, force: true });
});

describe("health + routing + CORS", () => {
  it("reports health", async () => {
    const r = await call("GET", "/api/health");
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ ok: true, blueprints: 0 });
    expect(r.headers.get("access-control-allow-origin")).toBe("*");
    expect(r.headers.get("x-content-type-options")).toBe("nosniff");
  });

  it("answers preflight", async () => {
    const res = await fetch(base + "/api/scores", {
      method: "OPTIONS",
      headers: { origin: "http://localhost:5180" },
    });
    expect(res.status).toBe(204);
    expect(res.headers.get("access-control-allow-headers")).toContain("x-forge-device");
  });

  it("404 / 405", async () => {
    expect((await call("GET", "/nope")).status).toBe(404);
    expect((await call("DELETE", "/api/scores")).status).toBe(405);
  });

  it("restricts CORS to an allow-list when configured", async () => {
    await shutdown();
    await boot({ corsOrigins: ["https://forge.example"] });
    const ok = await fetch(base + "/api/health", { headers: { origin: "https://forge.example" } });
    expect(ok.headers.get("access-control-allow-origin")).toBe("https://forge.example");
    const no = await fetch(base + "/api/health", { headers: { origin: "https://evil.example" } });
    expect(no.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("requires JSON content type for writes", async () => {
    const res = await fetch(base + "/api/scores", {
      method: "POST",
      body: "x=1",
      headers: { "content-type": "application/x-www-form-urlencoded" },
    });
    expect(res.status).toBe(415);
  });
});

describe("scores + leaderboard", () => {
  const post = (
    device: string,
    gatesPerLane: number,
    critical: number,
    name?: string,
    order = "xor",
  ) =>
    call("POST", "/api/scores", {
      device,
      order,
      gatesPerLane,
      critical,
      lanes: 1,
      ...(name !== undefined ? { name } : {}),
    });

  it("stores only the best per device and ranks", async () => {
    let r = await post(DEV_A, 4, 3, "Ada"); // score 16
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ improved: true, rank: 1, total: 1, percentile: 100 });
    r = await post(DEV_B, 5, 2, "Bob"); // 15
    expect(r.body).toMatchObject({ rank: 1, total: 2, percentile: 100 });
    r = await post(DEV_A, 9, 9); // worse: ignored
    expect(r.body).toMatchObject({ improved: false, rank: 2, total: 2, percentile: 0 });
    expect(r.body!.best).toMatchObject({ gatesPerLane: 4, critical: 3, score: 16, name: "Ada" });
    r = await post(DEV_A, 3, 2); // 9: better
    expect(r.body).toMatchObject({ improved: true, rank: 1 });
    await post(DEV_C, 3, 2, "Cy"); // tie at 9
    const lb = await call("GET", "/api/leaderboard/xor", undefined, { "x-forge-device": DEV_C });
    expect(lb.body!.total).toBe(3);
    expect(lb.body!.top.map((t: any) => [t.rank, t.name, t.score, t.you])).toEqual([
      [1, "Ada", 9, false],
      [1, "Cy", 9, true],
      [3, "Bob", 15, false],
    ]);
    expect(lb.body!.me).toMatchObject({ rank: 1, score: 9, percentile: 50 });
    expect(lb.body!.histograms.score.bins.reduce((n: number, b: any) => n + b.count, 0)).toBe(3);
    // Device ids never leak.
    expect(JSON.stringify(lb.body)).not.toContain(DEV_A);
  });

  it("validates input", async () => {
    expect(
      (
        await call("POST", "/api/scores", {
          device: "short",
          order: "xor",
          gatesPerLane: 1,
          critical: 1,
          lanes: 1,
        })
      ).body!.error,
    ).toBe("bad_device");
    expect(
      (
        await call("POST", "/api/scores", {
          device: DEV_A,
          order: "../etc",
          gatesPerLane: 1,
          critical: 1,
          lanes: 1,
        })
      ).body!.error,
    ).toBe("bad_order");
    expect(
      (
        await call("POST", "/api/scores", {
          device: DEV_A,
          order: "xor",
          gatesPerLane: -1,
          critical: 1,
          lanes: 1,
        })
      ).body!.error,
    ).toBe("bad_gatesPerLane");
    expect(
      (
        await call("POST", "/api/scores", {
          device: DEV_A,
          order: "xor",
          gatesPerLane: 1.5,
          critical: 1,
          lanes: 1,
        })
      ).status,
    ).toBe(400);
    expect((await call("GET", "/api/leaderboard/..%2Fx")).status).toBe(400);
  });

  it("sanitises names and renames everywhere", async () => {
    await post(DEV_A, 2, 2, "  <b>Ada</b>\u202E\u0000 Lovelace the very long name indeed ", "and");
    await post(DEV_A, 2, 2, undefined, "or");
    const lb = await call("GET", "/api/leaderboard/and");
    expect(lb.body!.top[0].name).toBe("bAda/b Lovelace the very");
    await post(DEV_A, 2, 2, "Ada", "or");
    expect((await call("GET", "/api/leaderboard/and")).body!.top[0].name).toBe("Ada");
  });

  it("enforces the order allow-list", async () => {
    await shutdown();
    await boot({ orders: ["xor"] });
    expect((await post(DEV_A, 1, 1, "x", "xor")).status).toBe(200);
    expect((await post(DEV_A, 1, 1, "x", "nope")).body!.error).toBe("unknown_order");
  });

  it("persists across restarts", async () => {
    await post(DEV_A, 4, 3, "Ada");
    await shutdown();
    await boot();
    const lb = await call("GET", "/api/leaderboard/xor");
    expect(lb.body!.top[0]).toMatchObject({ name: "Ada", score: 16 });
  });

  it("accepts an optional design and rejects malformed ones", async () => {
    const design = { root: "c1", circuits: { c1: chip("c1") } };
    const r = await call("POST", "/api/scores", {
      device: DEV_A,
      order: "xor",
      gatesPerLane: 2,
      critical: 1,
      lanes: 1,
      design,
    });
    expect(r.status).toBe(200);
    const files = await readdir(join(dir, "designs", "xor"));
    expect(files).toHaveLength(1);
    const badDesign = await call("POST", "/api/scores", {
      device: DEV_A,
      order: "xor",
      gatesPerLane: 1,
      critical: 1,
      lanes: 1,
      design: { root: "zz", circuits: { c1: chip("c1") } },
    });
    expect(badDesign.body!.error).toBe("bad_root");
  });
});

describe("blueprints", () => {
  const publish = (device: string, title: string, extra: Record<string, unknown> = {}) =>
    call("POST", "/api/blueprints", {
      device,
      name: "Ada",
      title,
      circuits: { c1: chip("c1") },
      root: "c1",
      ...extra,
    });

  it("publishes, lists, fetches, likes and deletes", async () => {
    const a = await publish(DEV_A, "Half adder", {
      order: "half-add",
      description: "two gates\n\n\n\nfast",
    });
    expect(a.status).toBe(201);
    const id = a.body!.id as string;
    await new Promise((r) => setTimeout(r, 5));
    const b = await publish(DEV_B, "Mux");
    const idB = b.body!.id as string;

    let list = await call("GET", "/api/blueprints?sort=new");
    expect(list.body!.items.map((i: any) => i.id)).toEqual([idB, id]);
    expect(list.body!.items[1]).toMatchObject({
      title: "Half adder",
      author: "Ada",
      order: "half-add",
      likes: 0,
      stats: { circuits: 1, parts: 2, wires: 1, chips: 1 },
    });
    expect(list.body!.items[1].circuits).toBeUndefined();
    expect(list.body!.items[1].owner).toBeUndefined();

    list = await call("GET", "/api/blueprints?order=half-add");
    expect(list.body!.items).toHaveLength(1);

    expect(
      (await call("POST", `/api/blueprints/${id}/like`, { device: DEV_B })).body,
    ).toMatchObject({ likes: 1, liked: true });
    expect(
      (await call("POST", `/api/blueprints/${id}/like`, { device: DEV_B })).body,
    ).toMatchObject({ likes: 1 }); // idempotent
    expect(
      (await call("POST", `/api/blueprints/${id}/like`, { device: DEV_C })).body,
    ).toMatchObject({ likes: 2 });
    expect(
      (await call("POST", `/api/blueprints/${id}/like`, { device: DEV_C, like: false })).body,
    ).toMatchObject({ likes: 1, liked: false });

    list = await call("GET", "/api/blueprints?sort=top", undefined, { "x-forge-device": DEV_B });
    expect(list.body!.items[0]).toMatchObject({ id, likes: 1, liked: true, mine: false });
    expect(list.body!.items[1]).toMatchObject({ id: idB, mine: true });

    const full = await call("GET", `/api/blueprints/${id}`);
    expect(full.body!.circuits.c1.parts).toHaveLength(2);
    expect(full.body!.description).toBe("two gates\n\nfast");

    expect(
      (await call("DELETE", `/api/blueprints/${id}`, undefined, { "x-forge-device": DEV_B }))
        .status,
    ).toBe(403);
    expect(
      (await call("DELETE", `/api/blueprints/${id}`, undefined, { "x-forge-device": DEV_A }))
        .status,
    ).toBe(200);
    expect((await call("GET", `/api/blueprints/${id}`)).status).toBe(404);

    // Likes and blueprints survive a restart.
    await shutdown();
    await boot();
    list = await call("GET", "/api/blueprints");
    expect(list.body!.items.map((i: any) => i.id)).toEqual([idB]);
  });

  it("validates circuits and limits", async () => {
    expect((await publish(DEV_A, "")).body!.error).toBe("bad_title");
    expect((await publish(DEV_A, "x", { root: "missing" })).body!.error).toBe("bad_root");
    expect(
      (
        await publish(DEV_A, "x", {
          circuits: { c1: { id: "c1", name: "x", parts: "no", wires: [] } },
        })
      ).body!.error,
    ).toBe("bad_circuits");
    const nested = {
      c1: chip("c1", 1, {
        parts: [{ id: "p0", kind: "chip", x: 0, y: 0, props: { circuit: "c2" } }],
      }),
    };
    expect((await publish(DEV_A, "x", { circuits: nested })).body!.error).toBe("bad_circuits");
    const tooMany = await publish(DEV_A, "x", { circuits: { c1: chip("c1", 401) } });
    expect(tooMany.status).toBe(413);
    expect(tooMany.body!.error).toBe("too_many_parts");
    const huge = await publish(DEV_A, "x", {
      circuits: { c1: chip("c1", 2, { name: "x", pad: "y".repeat(300_000) }) },
    });
    expect(huge.status).toBe(413);
  });

  it("caps blueprints per device per day", async () => {
    await shutdown();
    await boot({ limits: { ...configFromEnv({}).limits, blueprintsPerDay: 2 } });
    expect((await publish(DEV_A, "1")).status).toBe(201);
    expect((await publish(DEV_A, "2")).status).toBe(201);
    expect((await publish(DEV_A, "3")).body!.error).toBe("daily_limit");
    expect((await publish(DEV_B, "3")).status).toBe(201);
  });
});

describe("cloud saves", () => {
  it("round-trips, versions and detects conflicts", async () => {
    expect((await call("GET", `/api/saves/${DEV_A}`)).status).toBe(404);
    const data = { v: 1, keys: { "forge:hub": '{"completed":["xor"]}' } };
    const put = await call("PUT", `/api/saves/${DEV_A}`, data, { "x-forge-base": "0" });
    expect(put.status).toBe(200);
    const v1 = put.body!.updatedAt as number;
    const got = await call("GET", `/api/saves/${DEV_A}`);
    expect(got.body).toMatchObject({ updatedAt: v1, data });
    expect(got.headers.get("cache-control")).toBe("no-store");

    // A stale writer is rejected and told the current version.
    const stale = await call("PUT", `/api/saves/${DEV_A}`, { v: 2 }, { "x-forge-base": "0" });
    expect(stale.status).toBe(409);
    expect(stale.body).toMatchObject({ error: "conflict", updatedAt: v1 });
    const fresh = await call(
      "PUT",
      `/api/saves/${DEV_A}`,
      { v: 2 },
      { "x-forge-base": String(v1) },
    );
    expect(fresh.status).toBe(200);
    expect(fresh.body!.updatedAt).toBeGreaterThan(v1);
    // No base header = force.
    expect((await call("PUT", `/api/saves/${DEV_A}`, { v: 3 })).status).toBe(200);

    // Files are keyed by a hash, never the raw device id.
    const files = await readdir(join(dir, "saves"));
    expect(files.join()).not.toContain(DEV_A);
    expect(JSON.parse(await readFile(join(dir, "saves", files[0]!), "utf8")).data).toEqual({
      v: 3,
    });

    expect((await call("DELETE", `/api/saves/${DEV_A}`)).body).toEqual({ deleted: true });
    expect((await call("GET", `/api/saves/${DEV_A}`)).status).toBe(404);
  });

  it("enforces size and shape", async () => {
    const big = await call("PUT", `/api/saves/${DEV_A}`, { blob: "x".repeat(2_100_000) });
    expect(big.status).toBe(413);
    expect((await call("PUT", `/api/saves/${DEV_A}`, [1, 2])).status).toBe(400);
    expect((await call("PUT", `/api/saves/not-a-device`, {})).status).toBe(400);
  });

  it("survives concurrent writes (atomic rename)", async () => {
    await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        call("PUT", `/api/saves/${DEV_B}`, { i, pad: "z".repeat(10_000) }),
      ),
    );
    await app.close();
    const raw = await readFile(join(dir, "saves", (await readdir(join(dir, "saves")))[0]!), "utf8");
    expect(() => JSON.parse(raw)).not.toThrow();
    expect(await readdir(join(dir, "tmp"))).toEqual([]);
  });
});

describe("rate limiting", () => {
  it("returns 429 with Retry-After once the bucket is empty", async () => {
    await shutdown();
    await boot({ writeRate: { capacity: 2, perSecond: 0.01 } });
    const body = { device: DEV_A, order: "xor", gatesPerLane: 1, critical: 1, lanes: 1 };
    expect((await call("POST", "/api/scores", body)).status).toBe(200);
    expect((await call("POST", "/api/scores", body)).status).toBe(200);
    const r = await call("POST", "/api/scores", body);
    expect(r.status).toBe(429);
    expect(Number(r.headers.get("retry-after"))).toBeGreaterThan(0);
    // Reads use a separate bucket.
    expect((await call("GET", "/api/leaderboard/xor")).status).toBe(200);
  });

  it("token bucket refills and stays bounded", () => {
    let t = 0;
    const b = new TokenBuckets(2, 1, 4, () => t);
    expect(b.take("a")).toBe(0);
    expect(b.take("a")).toBe(0);
    expect(b.take("a")).toBe(1);
    t = 1000;
    expect(b.take("a")).toBe(0);
    for (const k of ["b", "c", "d", "e", "f", "g"]) b.take(k);
    expect(b.size).toBeLessThanOrEqual(4);
  });
});

describe("helpers", () => {
  it("histogram bins integers and clips long tails", () => {
    expect(histogram([])).toEqual({ min: 0, max: 0, bins: [], overflow: false });
    const h = histogram([3, 3, 4, 10]);
    expect(h.min).toBe(3);
    expect(h.bins.reduce((n, b) => n + b.count, 0)).toBe(4);
    const tail = histogram([...Array.from({ length: 99 }, (_, i) => 10 + (i % 10)), 100_000]);
    expect(tail.overflow).toBe(true);
    expect(tail.bins.length).toBeLessThanOrEqual(20);
    expect(tail.bins.reduce((n, b) => n + b.count, 0)).toBe(100);
  });

  it("cleanText strips controls and clips by code point", () => {
    expect(cleanText("a\u0007b\u200Bc", 10)).toBe("abc");
    expect(cleanText("🙂".repeat(30), 24)).toBe("🙂".repeat(24));
    expect(cleanText(42, 10)).toBe("");
  });
});
