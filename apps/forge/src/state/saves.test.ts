import { describe, expect, it } from "vitest";
import { SAVE_VERSION, bootSaves, collect, migrate, parseSave, repairProject, restore, saveFile } from "./saves";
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

  it("exports and restores everything except private keys", () => {
    const s = mem({ "forge:hub": "x", "forge:device": "secret", "forge:sync:v": "1", "other": "z" });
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
    expect(() => restore({ app: "forge", version: SAVE_VERSION + 1, createdAt: 0, data: {} }, mem())).toThrow();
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
        c: { id: "c", parts: [{ id: "a", kind: "switch", x: "3" }, null, { id: "b", kind: "led", x: 9, y: 1, rot: 7 }], wires: [{ id: "w", from: { part: "a", pin: "o" }, to: { part: "zz", pin: "i" } }] },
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
