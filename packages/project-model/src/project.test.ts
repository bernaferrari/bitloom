import { describe, expect, it } from "vitest";
import {
  canonicalizeProject,
  createEmptyProject,
  parseProject,
  serializeCanonical,
  validateProject,
  migrateCircuitConnectivity,
} from "./index";

const fixedNow = () => new Date("2026-07-14T12:00:00.000Z");
const fixedRandom = () => 0;

describe("createEmptyProject", () => {
  it("creates schema v1 project with one circuit", () => {
    const p = createEmptyProject({
      name: "Demo",
      now: fixedNow,
      random: fixedRandom,
    });
    expect(p.schemaVersion).toBe(1);
    expect(p.name).toBe("Demo");
    expect(p.circuits).toHaveLength(1);
    expect(p.activeCircuitId).toBe(p.circuits[0]!.id);
    expect(p.circuitDocuments[p.circuits[0]!.id]).toBeDefined();
    expect(p.createdAt).toBe("2026-07-14T12:00:00.000Z");
  });
});

describe("validateProject", () => {
  it("accepts created projects", () => {
    const p = createEmptyProject({ now: fixedNow, random: fixedRandom });
    const r = validateProject(p);
    expect(r.ok).toBe(true);
  });

  it("rejects wrong schema version", () => {
    const p = createEmptyProject({ now: fixedNow, random: fixedRandom });
    const r = validateProject({ ...p, schemaVersion: 99 });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.some((e) => e.path === "schemaVersion")).toBe(true);
    }
  });

  it("rejects missing name", () => {
    const p = createEmptyProject({ now: fixedNow, random: fixedRandom });
    const r = validateProject({ ...p, name: "" });
    expect(r.ok).toBe(false);
  });

  it("rejects non-string metadata values", () => {
    const project = createEmptyProject({ now: fixedNow, random: fixedRandom });
    expect(validateProject({ ...project, metadata: { workspaceMode: 42 } }).ok).toBe(false);
  });
});

describe("codec round-trip", () => {
  it("serialize then parse yields equivalent project", () => {
    const p = canonicalizeProject(
      createEmptyProject({ name: "Round", now: fixedNow, random: fixedRandom }),
    );
    const text = serializeCanonical(p);
    const parsed = parseProject(text);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(canonicalizeProject(parsed.value)).toEqual(p);
      expect(serializeCanonical(canonicalizeProject(parsed.value))).toBe(text);
    }
  });

  it("is zero-diff on second serialize", () => {
    const p = createEmptyProject({ now: fixedNow, random: fixedRandom });
    const once = serializeCanonical(canonicalizeProject(p));
    const again = serializeCanonical(
      canonicalizeProject(parseProject(once).ok ? parseProject(once).value! : p),
    );
    expect(again).toBe(once);
  });

  it("sorts object keys in output", () => {
    const p = createEmptyProject({ now: fixedNow, random: fixedRandom });
    const text = serializeCanonical(p);
    const keys = [...text.matchAll(/^\s{2}"(\w+)":/gm)].map((m) => m[1]);
    const top = keys.slice(0, 8);
    const sorted = [...top].sort();
    expect(top).toEqual(sorted);
  });
});

describe("connectivity migration", () => {
  it("marks legacy point-only wires as ambiguous without deleting them", () => {
    const project = createEmptyProject({ now: fixedNow, random: fixedRandom });
    const circuitId = project.circuits[0]!.id;
    const circuit = {
      ...project.circuitDocuments[circuitId]!,
      wires: [
        {
          id: "cs_00000000000000000000000000",
          points: [
            { x: 0, y: 0 },
            { x: 10, y: 0 },
          ],
        },
      ],
    } as (typeof project.circuitDocuments)[string];
    const migrated = migrateCircuitConnectivity(circuit);
    expect(migrated.report).toMatchObject({
      migrated: true,
      ambiguousWireIds: ["cs_00000000000000000000000000"],
      preservedWireCount: 1,
    });
    expect(migrated.circuit.wires).toHaveLength(1);
    expect(migrated.circuit.connectivity?.version).toBe(1);
  });

  it("validates and round-trips explicit bus taps", () => {
    const project = createEmptyProject({ now: fixedNow, random: fixedRandom });
    const circuitId = project.circuits[0]!.id;
    const circuit = {
      ...project.circuitDocuments[circuitId]!,
      wires: [
        {
          id: "cs_00000000000000000000000000",
          points: [
            { x: 0, y: 0 },
            { x: 10, y: 0 },
          ],
          busTap: { sourceWidth: 8, offset: 4, width: 4 },
        },
      ],
    };
    const next = {
      ...project,
      circuitDocuments: { ...project.circuitDocuments, [circuitId]: circuit },
    };
    expect(validateProject(next).ok).toBe(true);
    expect(parseProject(serializeCanonical(next)).ok).toBe(true);
    expect(
      validateProject({
        ...next,
        circuitDocuments: {
          ...next.circuitDocuments,
          [circuitId]: {
            ...circuit,
            wires: [{ ...circuit.wires[0], busTap: { sourceWidth: 8, offset: 7, width: 4 } }],
          },
        },
      }).ok,
    ).toBe(false);
  });
});
