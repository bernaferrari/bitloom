import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BlueprintStorageError,
  listBlueprints,
  readBlueprintLibrary,
  saveBlueprint,
  type Blueprint,
} from "./blueprints";

const KEY = "circuit-studio.blueprints.v1";
const good: Blueprint = {
  id: "good",
  name: "Counter",
  createdAt: "2026-10-06",
  components: [{ typeId: "C-NOT", x: 0, y: 0, rotation: 0 }],
  wires: [],
};

beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("saved pattern library", () => {
  it("isolates malformed records and reports exactly how many were skipped", () => {
    const legacy = {
      ...good,
      id: "legacy",
      createdAt: "2025-01-01",
      components: [{ typeId: "C-NOT", x: 10, y: 20 }],
    };
    const records = [
      null,
      { ...good, id: "missing-parts", components: null },
      { ...good, id: "broken-route", wires: [{ points: [0, 0, 10] }] },
      good,
      legacy,
    ];
    const raw = JSON.stringify(records);
    localStorage.setItem(KEY, raw);
    const result = readBlueprintLibrary();
    expect(result.status).toBe("ready");
    expect(result.skippedCount).toBe(3);
    expect(result.blueprints.map((pattern) => pattern.id)).toEqual(["good", "legacy"]);
    expect(result.blueprints[1]?.components[0]?.rotation).toBe(0);
    expect(localStorage.getItem(KEY)).toBe(raw);
  });

  it.each([
    {
      components: [
        { id: "same", typeId: "C-NOT", x: 0, y: 0 },
        { id: "same", typeId: "C-NOT", x: 10, y: 0 },
      ],
    },
    {
      wires: [
        {
          id: "wire",
          points: [0, 0, 10, 0],
          start: { componentId: "missing", pinId: "a", role: "source" },
        },
      ],
    },
    { wires: [{ id: "wire", points: [0, 0, 10, 0], junctionIds: ["missing"] }] },
    {
      wires: [
        { id: "wire", points: [0, 0, 10, 0], busTap: { sourceWidth: 4, width: 4, offset: 2 } },
      ],
    },
    { junctions: [{ id: "junction", x: 0, y: 0, wireIds: ["missing"] }] },
    { layers: [{ id: "floor", name: "Logic", visible: "yes" }] },
  ])("keeps a malformed graph out of placement while retaining its good neighbor: %j", (fields) => {
    localStorage.setItem(KEY, JSON.stringify([{ ...good, id: "broken", ...fields }, good]));
    expect(readBlueprintLibrary()).toEqual({
      status: "ready",
      skippedCount: 1,
      blueprints: [good],
    });
  });

  it("does not replace unreadable data while saving and preserves damaged records when adding to a valid array", () => {
    localStorage.setItem(KEY, "{broken-json");
    expect(readBlueprintLibrary().status).toBe("invalid");
    expect(() => saveBlueprint(good)).toThrow(BlueprintStorageError);
    expect(localStorage.getItem(KEY)).toBe("{broken-json");
    const damaged = { id: "broken", name: "Original", components: null };
    localStorage.setItem(KEY, JSON.stringify([damaged]));
    saveBlueprint(good);
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual([good, damaged]);
    expect(listBlueprints()).toEqual([good]);
  });

  it("reports denied reads without pretending the library is empty or overwriting it", () => {
    saveBlueprint(good);
    const raw = localStorage.getItem(KEY);
    const read = vi.spyOn(localStorage, "getItem").mockImplementation(() => {
      throw new DOMException("Denied", "SecurityError");
    });
    expect(readBlueprintLibrary()).toEqual({
      status: "unavailable",
      skippedCount: 0,
      blueprints: [],
    });
    expect(() => saveBlueprint({ ...good, id: "new" })).toThrow(BlueprintStorageError);
    read.mockRestore();
    expect(localStorage.getItem(KEY)).toBe(raw);
  });
});
