import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeFetch, MemoryStorage } from "./testkit";

const DEV = "aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa";
let store: MemoryStorage;
type Sync = typeof import("./sync");

/** A tiny in-memory model of the server's save endpoint, with the same 409 rule. */
function cloud() {
  let saved: { updatedAt: number; data: unknown } | null = null;
  let clock = 1000;
  const f = fakeFetch((c) => {
    if (c.method === "GET")
      return saved ? { body: { ...saved, bytes: 1 } } : { status: 404, body: { error: "no_save" } };
    const base = c.headers["x-forge-base"];
    if (base !== undefined && Number(base) !== (saved?.updatedAt ?? 0))
      return { status: 409, body: { error: "conflict", updatedAt: saved?.updatedAt ?? null } };
    saved = { updatedAt: ++clock, data: c.body };
    return { body: { updatedAt: saved.updatedAt, bytes: 1 } };
  });
  return {
    ...f,
    get saved() {
      return saved;
    },
    set saved(v) {
      saved = v;
    },
  };
}

async function load(): Promise<Sync> {
  vi.resetModules();
  return import("./sync");
}

beforeEach(() => {
  store = new MemoryStorage();
  vi.stubGlobal("localStorage", store);
  store.setItem("forge:device", DEV);
  store.setItem("forge:api", "http://srv");
  store.setItem("forge:hub", '{"completed":["xor"]}');
  store.setItem("forge:project:p1", '{"id":"p1"}');
  store.setItem("other:app", "nope");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("sync", () => {
  it("collects forge:* keys except device/api/sync metadata", async () => {
    const s = await load();
    store.setItem("forge:sync:version", "5");
    store.setItem("forge:classroom-owner", "private");
    store.setItem("forge:backup:daily", "private");
    expect(Object.keys(s.collectSave().keys).sort()).toEqual(["forge:hub", "forge:project:p1"]);
  });

  it("does not send a rejected local revision to the cloud", async () => {
    vi.doMock("../state/projectStore", () => ({
      projectStore: { settle: async () => false },
    }));
    try {
      const s = await load();
      const c = cloud();
      vi.stubGlobal("fetch", c.fn);
      expect(await s.uploadNow({ force: true })).toBe(false);
      expect(c.calls).toHaveLength(0);
      expect(s.getSyncStatus()).toMatchObject({ state: "error", error: "unsaved" });
    } finally {
      vi.doUnmock("../state/projectStore");
    }
  });

  it("uploads, tracks the version, and detects conflicts", async () => {
    const s = await load();
    const c = cloud();
    vi.stubGlobal("fetch", c.fn);
    expect(await s.uploadNow()).toBe(true);
    expect(c.calls[0]!.headers["x-forge-base"]).toBe("0");
    expect(s.getSyncStatus()).toMatchObject({ state: "synced", version: 1001, dirty: false });
    expect((c.saved!.data as { keys: Record<string, string> }).keys["forge:hub"]).toBe(
      '{"completed":["xor"]}',
    );

    // Nothing changed → not dirty.
    expect(s.checkForChanges()).toBe(false);
    store.setItem("forge:hub", '{"completed":["xor","and"]}');
    expect(s.checkForChanges(10_000)).toBe(true);
    expect(await s.uploadNow()).toBe(true);
    expect(c.calls[1]!.headers["x-forge-base"]).toBe("1001");

    // Another browser with the same sync code saved meanwhile.
    c.saved = { updatedAt: 5000, data: { app: "forge", v: 1, at: 0, keys: {} } };
    store.setItem("forge:hub", "{}");
    expect(await s.uploadNow()).toBe(false);
    expect(s.getSyncStatus()).toMatchObject({ state: "conflict", remoteVersion: 5000 });
    // Conflicts are never auto-overwritten…
    vi.useFakeTimers();
    s.checkForChanges(10);
    await vi.advanceTimersByTimeAsync(50);
    expect(c.calls).toHaveLength(3);
    vi.useRealTimers();
    // …only by an explicit force.
    expect(await s.uploadNow({ force: true })).toBe(true);
    expect(c.calls[3]!.headers["x-forge-base"]).toBeUndefined();
  });

  it("debounces scheduled uploads", async () => {
    const s = await load();
    const c = cloud();
    vi.stubGlobal("fetch", c.fn);
    vi.useFakeTimers();
    s.scheduleUpload(100);
    s.scheduleUpload(100);
    s.scheduleUpload(100);
    await vi.advanceTimersByTimeAsync(150);
    expect(c.calls).toHaveLength(1);
  });

  it("restores from the cloud, removing keys the save does not have, with a local backup", async () => {
    const s = await load();
    const c = cloud();
    vi.stubGlobal("fetch", c.fn);
    c.saved = {
      updatedAt: 42,
      data: {
        app: "forge",
        v: 1,
        at: 1,
        keys: {
          "forge:hub": '{"completed":["mux"]}',
          "forge:device": "evil-override-attempt-xxxxxxxxxxxxxxxx",
        },
      },
    };
    const r = await s.restoreFromCloud();
    expect(r).toMatchObject({ ok: true, updatedAt: 42 });
    expect(store.getItem("forge:hub")).toBe('{"completed":["mux"]}');
    expect(store.getItem("forge:project:p1")).toBeNull();
    expect(store.getItem("forge:device")).toBe(DEV); // never overwritten by a save
    expect(store.getItem("other:app")).toBe("nope");
    expect(s.getSyncStatus()).toMatchObject({ state: "synced", version: 42, dirty: false });
    expect(s.hasLocalBackup()).toBe(true);
    expect(await s.restoreLocalBackup()).toBe(true);
    expect(store.getItem("forge:project:p1")).toBe('{"id":"p1"}');
  });

  it("reports no_save, offline and disabled", async () => {
    const s = await load();
    vi.stubGlobal("fetch", cloud().fn);
    expect(await s.restoreFromCloud()).toEqual({ ok: false, reason: "no_save" });
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("offline");
    });
    expect(await s.uploadNow()).toBe(false);
    expect(s.getSyncStatus().state).toBe("offline");
    store.removeItem("forge:api");
    expect(await s.uploadNow()).toBe(false);
    expect(s.getSyncStatus().state).toBe("disabled");
  });

  it("notifies subscribers", async () => {
    const s = await load();
    vi.stubGlobal("fetch", cloud().fn);
    const seen: string[] = [];
    const off = s.subscribeSync(() => seen.push(s.getSyncStatus().state));
    await s.uploadNow();
    off();
    expect(seen).toEqual(["syncing", "synced"]);
  });
});

describe("sync codes", () => {
  it("adopts another device's save only after fetching it", async () => {
    const s = await load();
    const OTHER = "dddddddd-4444-4444-8444-dddddddddddd";
    const c = cloud();
    vi.stubGlobal("fetch", c.fn);
    expect(await s.restoreFromCloud("bad")).toEqual({ ok: false, reason: "invalid" });
    expect(await s.restoreFromCloud(OTHER)).toEqual({ ok: false, reason: "no_save" });
    expect(store.getItem("forge:device")).toBe(DEV);
    c.saved = { updatedAt: 7, data: { app: "forge", v: 1, at: 1, keys: { "forge:hub": "{}" } } };
    expect(await s.restoreFromCloud(OTHER)).toMatchObject({ ok: true });
    expect(c.calls.at(-1)!.url).toBe(`http://srv/api/saves/${OTHER}`);
    expect(store.getItem("forge:device")).toBe(OTHER);
    expect(s.getSyncStatus().version).toBe(7);
  });
});
