import { describe, expect, it } from "vitest";
import type { NamedVersion } from "@signal-foundry/collab";
import {
  legacyCircuitVersionsStorageKey,
  legacyProjectCircuitVersionsStorageKey,
  loadProjectVersions,
  persistProjectVersions,
  projectVersionsStorageKey,
} from "./studioVersionStorage";

const version = (id: string, circuitId?: string): NamedVersion =>
  ({
    id,
    name: id,
    createdAt: `2026-01-01T00:00:0${id.length}Z`,
    update: [id.length],
    summary: { components: 1, wires: 0 },
    kind: "named",
    snapshot: { circuitId: circuitId ?? "c1" },
  }) as NamedVersion;

function storage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    values,
  };
}

describe("studio project version storage", () => {
  it("merges legacy circuit and project-circuit history without duplicate ids", () => {
    const legacy = version("legacy", "c1");
    const duplicate = version("same", "c1");
    const store = storage({
      [legacyProjectCircuitVersionsStorageKey("p1", "c1")]: JSON.stringify([duplicate, legacy]),
      [legacyCircuitVersionsStorageKey("c1")]: JSON.stringify([
        duplicate,
        version("circuit", "c1"),
      ]),
    });

    expect(loadProjectVersions(store, "p1", "c1").map(({ id }) => id)).toEqual([
      "same",
      "legacy",
      "circuit",
    ]);
    expect(JSON.parse(store.values.get(projectVersionsStorageKey("p1"))!)).toHaveLength(3);
  });

  it("keeps project history for another circuit while returning only the active circuit", () => {
    const store = storage({
      [projectVersionsStorageKey("p1")]: JSON.stringify([
        { ...version("c1-version", "c1"), circuitId: "c1" },
        { ...version("c2-version", "c2"), circuitId: "c2" },
      ]),
    });
    const next = persistProjectVersions(
      store,
      "p1",
      "c1",
      [version("c1-version", "c1")],
      version("new", "c1"),
    );
    expect(next.map(({ id }) => id)).toEqual(["new", "c1-version"]);
    expect(JSON.parse(store.values.get(projectVersionsStorageKey("p1"))!)).toHaveLength(3);
    expect(loadProjectVersions(store, "p1", "c2").map(({ id }) => id)).toEqual(["c2-version"]);
  });
});
