import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  apiBase,
  getLeaderboard,
  getSave,
  health,
  listBlueprints,
  putSave,
  request,
  setApiBase,
  submitRecords,
  submitScore,
} from "./api";
import { DEVICE_KEY, NAME_KEY } from "./device";
import { fakeFetch, MemoryStorage } from "./testkit";

const DEV = "aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa";
let store: MemoryStorage;

beforeEach(() => {
  store = new MemoryStorage();
  vi.stubGlobal("localStorage", store);
  store.setItem(DEVICE_KEY, DEV);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("api", () => {
  it("is offline without a configured server and never calls fetch", async () => {
    const f = fakeFetch(() => ({ body: {} }));
    vi.stubGlobal("fetch", f.fn);
    expect(apiBase()).toBeNull();
    expect(await health()).toEqual({ ok: false, offline: true, reason: "no-server" });
    expect(f.calls).toHaveLength(0);
  });

  it("reads the base URL override and strips trailing slashes", () => {
    setApiBase("https://forge.example/ ");
    expect(apiBase()).toBe("https://forge.example");
    setApiBase(null);
    expect(apiBase()).toBeNull();
  });

  it("returns data, typed errors, and offline results without throwing", async () => {
    setApiBase("http://srv");
    vi.stubGlobal("fetch", fakeFetch(() => ({ body: { ok: true, version: "x" } })).fn);
    expect(await health()).toMatchObject({ ok: true, data: { version: "x" } });

    vi.stubGlobal(
      "fetch",
      fakeFetch(() => ({ status: 400, body: { error: "bad_title", message: "title is required" } }))
        .fn,
    );
    expect(await request("POST", "/api/blueprints", { body: {} })).toMatchObject({
      ok: false,
      offline: false,
      status: 400,
      error: "bad_title",
      message: "title is required",
    });

    vi.stubGlobal("fetch", fakeFetch(() => ({ status: 503, body: "<html>bad gateway</html>" })).fn);
    expect(await health()).toEqual({ ok: false, offline: true, reason: "network" });

    vi.stubGlobal("fetch", async () => {
      throw new TypeError("Failed to fetch");
    });
    expect(await health()).toEqual({ ok: false, offline: true, reason: "network" });
  });

  it("times out", async () => {
    setApiBase("http://srv");
    vi.stubGlobal(
      "fetch",
      (_u: string, init: RequestInit) =>
        new Promise((_r, reject) =>
          init.signal!.addEventListener("abort", () =>
            reject(new DOMException("aborted", "AbortError")),
          ),
        ),
    );
    expect(await request("GET", "/api/health", { timeoutMs: 20 })).toEqual({
      ok: false,
      offline: true,
      reason: "timeout",
    });
  });

  it("sends device, name and identity headers correctly", async () => {
    setApiBase("http://srv");
    store.setItem(NAME_KEY, "Ada");
    const f = fakeFetch(() => ({ body: {} }));
    vi.stubGlobal("fetch", f.fn);
    await submitScore({ order: "xor", gatesPerLane: 3, critical: 2, lanes: 1 });
    expect(f.calls[0]).toMatchObject({
      method: "POST",
      url: "http://srv/api/scores",
      body: { device: DEV, name: "Ada", order: "xor", gatesPerLane: 3 },
    });
    expect(f.calls[0]!.headers["content-type"]).toBe("application/json");

    await getLeaderboard("a/b");
    expect(f.calls[1]!.url).toBe("http://srv/api/leaderboard/a%2Fb");
    expect(f.calls[1]!.headers["x-forge-device"]).toBe(DEV);

    await listBlueprints({ order: "xor", sort: "top", mine: true });
    expect(f.calls[2]!.url).toBe("http://srv/api/blueprints?order=xor&sort=top&mine=1");

    await putSave({ a: 1 }, 0);
    expect(f.calls[3]).toMatchObject({
      method: "PUT",
      url: `http://srv/api/saves/${DEV}`,
      body: { a: 1 },
    });
    expect(f.calls[3]!.headers["x-forge-base"]).toBe("0");
    await putSave({ a: 1 });
    expect(f.calls[4]!.headers["x-forge-base"]).toBeUndefined();

    await getSave();
    expect(f.calls[5]).toMatchObject({ method: "GET", url: `http://srv/api/saves/${DEV}` });
    // The device id never travels in a query string.
    expect(
      f.calls.every(
        (c) => !c.url.includes(`?device`) && !(c.url.split("?")[1] ?? "").includes(DEV),
      ),
    ).toBe(true);
  });

  it("submitRecords uploads each record and stops when offline", async () => {
    setApiBase("http://srv");
    const f = fakeFetch(() => ({ body: { improved: true } }));
    vi.stubGlobal("fetch", f.fn);
    expect(
      await submitRecords({
        xor: { gatesPerLane: 3, critical: 2, lanes: 2 },
        and: { gatesPerLane: 1, critical: 1, lanes: 0 },
      }),
    ).toBe(2);
    expect(f.calls[1]!.body).toMatchObject({ order: "and", lanes: 1 });
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("offline");
    });
    expect(await submitRecords({ xor: { gatesPerLane: 3, critical: 2, lanes: 2 } })).toBe(0);
  });
});
