import { describe, expect, it } from "vitest";
import {
  SAVE_VERSION,
  bootSaves,
  collect,
  migrate,
  parseSave,
  repairProject,
  restore,
  saveFile,
} from "./saves";
import type { Project } from "../model/types";

/** A tiny in-memory localStorage. */
function mem(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  return {
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    map: m,
  };
}

describe("saves you can never lose", () => {
  it("snapshots before migrating an old save, then stamps the version", () => {
    const s = mem({ "forge:progress": '{"wire":{"best":0}}', "forge:hub": "{}" });
    const r = bootSaves(1000, s);
    expect(r.migrated).toBe(true);
    expect(s.getItem("forge:schema")).toBe(String(SAVE_VERSION));
    const snap = [...s.map.keys()].find((k) => k.startsWith("forge:backup:v0-"));
    expect(snap).toBeTruthy();
    expect(JSON.parse(s.getItem(snap!)!).data["forge:progress"]).toContain("wire");
    // data itself is untouched
    expect(s.getItem("forge:progress")).toBe('{"wire":{"best":0}}');
  });

  it("keeps a daily backup and refreshes it after a day", () => {
    const s = mem({ "forge:schema": String(SAVE_VERSION), "forge:hub": "a" });
    bootSaves(0, s);
    const first = JSON.parse(s.getItem("forge:backup:daily")!);
    s.setItem("forge:hub", "b");
    bootSaves(1000, s);
    expect(JSON.parse(s.getItem("forge:backup:daily")!).createdAt).toBe(first.createdAt);
    bootSaves(25 * 3600 * 1000, s);
    expect(JSON.parse(s.getItem("forge:backup:daily")!).data["forge:hub"]).toBe("b");
  });

  it("does not silently skip daily backups above two million characters", () => {
    const large = "x".repeat(2_010_000);
    const s = mem({ "forge:schema": String(SAVE_VERSION), "forge:project:large": large });
    bootSaves(1000, s);
    expect(JSON.parse(s.getItem("forge:backup:daily")!).data["forge:project:large"]).toBe(large);
  });

  it("exports and restores everything except private keys", () => {
    const s = mem({ "forge:hub": "x", "forge:device": "secret", "forge:sync:v": "1", other: "z" });
    const file = saveFile(s);
    expect(Object.keys(file.data)).toEqual(["forge:hub"]);
    const t = mem({ "forge:hub": "old", "forge:stars": "{}" });
    restore(parseSave(JSON.stringify(file)), t);
    expect(t.getItem("forge:hub")).toBe("x");
    expect(t.getItem("forge:stars")).toBeNull();
    // the replaced data was snapshotted first
    expect([...t.map.keys()].some((k) => k.startsWith("forge:backup:restore-"))).toBe(true);
    expect(collect(t)["forge:hub"]).toBe("x");
  });

  it("refuses saves from a newer version instead of corrupting them", () => {
    expect(() =>
      restore({ app: "forge", version: SAVE_VERSION + 1, createdAt: 0, data: {} }, mem()),
    ).toThrow();
    expect(() => parseSave('{"hello":1}')).toThrow();
  });

  it("migrations are a no-op for current data", () => {
    expect(migrate({ a: "1" }, SAVE_VERSION)).toEqual({ a: "1" });
  });

  it("repairs broken projects instead of crashing", () => {
    const broken = {
      id: "p",
      main: "gone",
      circuits: {
        c: {
          id: "c",
          parts: [
            { id: "a", kind: "switch", x: "3" },
            null,
            { id: "b", kind: "led", x: 9, y: 1, rot: 7 },
          ],
          wires: [{ id: "w", from: { part: "a", pin: "o" }, to: { part: "zz", pin: "i" } }],
        },
      },
    } as unknown as Project;
    const p = repairProject(broken);
    expect(p.main).toBe("c");
    expect(p.circuits.c!.parts).toHaveLength(2);
    expect(p.circuits.c!.parts[0]!.x).toBe(3);
    expect(p.circuits.c!.parts[1]!.rot).toBe(0);
    expect(p.circuits.c!.wires).toHaveLength(0);
    expect(p.circuits.c!.notes).toEqual([]);
  });
});

describe("portable console saves", () => {
  const consoleData = {
    "logigood:machine:v1": JSON.stringify({ fixed: true, last: "and" }),
    "logigood:bit-art:v1": '{"index":2}',
    "logigood:bit-art:drawing:1": '{"paint":[1]}',
    "logigood:bit-art:recent:1": '["sample"]',
    "logigood:signal-crew:v1": '{"drafts":["HALT()"],"fastest":[]}',
    "logigood:loops:v1": '{"level":2}',
    "logigood:cpu-win:v1:main:2": '{"source":"HALT()","instructions":1}',
    "logigood:arcade-program:main:4": "HALT()",
    ["logigood:arcade-program:" + "0".repeat(45) + ":0"]: "LEFT()",
    "forge:versions:v1:and": '[{"name":"First try"}]',
    "forge:pixel-run:1": "[4,3]",
    "forge:pixel-run:draft:1": "level",
    "forge:challenge:p_art": '{"artCode":"example"}',
  };
  const localOnly = {
    "forge:device": "device",
    "forge:api": "override",
    "forge:name": "name",
    "forge:sync:pending": "pending",
    "forge:classroom-owner": "private",
    "logigood:future": "unused",
    unrelated: "other",
  };
  it("backs up all console games and only restores supported keys", () => {
    const source = mem({ ...consoleData, ...localOnly });
    expect(collect(source)).toEqual(consoleData);
    bootSaves(1000, source);
    expect(JSON.parse(source.getItem("forge:backup:daily")!).data).toMatchObject(consoleData);
    const target = mem({ "forge:device": "local", "logigood:arcade-program:main:1": "replace" });
    const file = saveFile(source);
    Object.assign(file.data, localOnly);
    restore(parseSave(JSON.stringify(file)), target);
    expect(collect(target)).toEqual({ ...consoleData, "forge:schema": String(SAVE_VERSION) });
    expect(target.getItem("forge:device")).toBe("local");
    expect(target.getItem("forge:classroom-owner")).toBeNull();
    expect(target.getItem("unrelated")).toBeNull();
  });
  it("preserves console state omitted by a legacy file while restoring earlier projects", () => {
    const target = mem({
      "forge:schema": "1",
      "forge:progress": "{}",
      "logigood:machine:v1": '{"fixed":true}',
    });
    expect(bootSaves(100, target).migrated).toBe(true);
    expect(bootSaves(110, target).migrated).toBe(false);
    restore(
      { app: "forge", version: 1, createdAt: 1, data: { "forge:progress": '{"wire":1}' } },
      target,
    );
    expect(target.getItem("logigood:machine:v1")).toBe('{"fixed":true}');
    expect(target.getItem("forge:progress")).toBe('{"wire":1}');
  });
  it("rejects unusable files without changing storage", () => {
    const s = mem(consoleData);
    for (const data of [
      null,
      [],
      {},
      localOnly,
      { "forge:hub": null },
      { "forge:projects": "{}" },
    ]) {
      expect(() =>
        restore(parseSave(JSON.stringify({ app: "forge", version: 1, createdAt: 2, data })), s),
      ).toThrow();
    }
    expect(collect(s)).toEqual(consoleData);
  });
  it("rolls back a partial write when storage fills up", () => {
    const s = mem(consoleData);
    const set = s.setItem;
    s.setItem = (key, value) => {
      if (key === "forge:hub") throw new Error("quota");
      set(key, value);
    };
    expect(() =>
      restore(saveFile(mem({ "forge:project:new": "{}", "forge:hub": "x" })), s),
    ).toThrow("quota");
    expect(collect(s)).toEqual(consoleData);
  });
});
