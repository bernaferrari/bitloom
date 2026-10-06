import { describe, expect, it } from "vitest";
import { createBoardCrossingExample, deriveBoardGeometry, inspectBoard, validateBoard } from "./index";
import type { BoardDocument } from "./index";

const example = createBoardCrossingExample;

function validationMessages(board: unknown): string {
  const result = validateBoard(board);
  return result.ok ? "" : result.error.map((issue) => `${issue.path}: ${issue.message}`).join("\n");
}

describe("physical copper connectivity", () => {
  it("connects both complete nets while the bottom crossing stays electrically isolated", () => {
    const board = example();
    expect(validateBoard(board).ok).toBe(true);
    const inspection = inspectBoard(board);
    expect(inspection.issues).toEqual([]);
    expect(inspection.connectivity.map((net) => [net.netId, net.connected, net.islands.length])).toEqual([
      ["east-west", true, 1], ["north-south", true, 1],
    ]);
    expect(inspection.connectivity[0]!.islands[0]!.pins).toEqual([
      { deviceId: "west", packagePin: "1" }, { deviceId: "east", packagePin: "1" },
    ]);
  });

  it("reports a real short when the crossing is moved to the same copper plane", () => {
    const board = example();
    const crossing: BoardDocument = { ...board, tracks: board.tracks.map((track) =>
      track.id === "underpass" ? { ...track, copperLayerId: "top" } : track) };
    expect(validateBoard(crossing).ok).toBe(true);
    expect(inspectBoard(crossing).issues).toContainEqual(expect.objectContaining({
      code: "short", objectIds: ["north-south-track", "underpass"], netIds: ["east-west", "north-south"],
    }));
  });

  it("does not invent a layer connection when a via is removed", () => {
    const board = example();
    const inspection = inspectBoard({ ...board, vias: board.vias.slice(1) });
    expect(inspection.connectivity[0]!.connected).toBe(false);
    expect(inspection.connectivity[0]!.islands).toHaveLength(2);
    expect(inspection.issues).toContainEqual(expect.objectContaining({ code: "unrouted", netIds: ["east-west"] }));
  });

  it("finds a via assigned to another net at a connected route endpoint", () => {
    const board = example();
    const changed = { ...board, vias: board.vias.map((via, index) => index ? via : { ...via, netId: "north-south" }) };
    expect(validateBoard(changed).ok).toBe(true);
    expect(inspectBoard(changed).issues.filter((issue) => issue.code === "short")).toEqual(expect.arrayContaining([
      expect.objectContaining({ objectIds: ["via-west", "west-track"] }),
      expect.objectContaining({ objectIds: ["underpass", "via-west"] }),
    ]));
  });

  it("checks surface clearance rather than only centerline intersections", () => {
    const board = example();
    const changed = { ...board, tracks: [...board.tracks, {
      id: "nearby", netId: "north-south", copperLayerId: "top", widthMm: 0.5,
      pointsMm: [{ x: 7, y: 14.65 }, { x: 12, y: 14.65 }],
    }] };
    expect(inspectBoard(changed).issues).toContainEqual(expect.objectContaining({
      code: "clearance", objectIds: ["nearby", "west-track"],
    }));
    const exact = { ...changed, tracks: changed.tracks.map((track) => track.id === "nearby"
      ? { ...track, pointsMm: [{ x: 7, y: 14.7 }, { x: 12, y: 14.7 }] } : track) };
    expect(inspectBoard(exact).issues.some((issue) => issue.code === "clearance" && issue.objectIds.includes("nearby"))).toBe(false);
  });

  it("checks rotated rectangular pads and their contacts", () => {
    const board = example();
    const rectangle: BoardDocument = { ...board,
      footprints: [{ ...board.footprints[0]!, pads: [{ ...board.footprints[0]!.pads[0]!, shape: "rect", sizeMm: { x: 3, y: 1.8 } }] }],
      devices: board.devices.map((device) => ({ ...device, rotationDeg: 45 })),
    };
    expect(validateBoard(rectangle).ok).toBe(true);
    expect(inspectBoard(rectangle).issues).toEqual([]);
    expect(inspectBoard(rectangle).connectivity.every((net) => net.connected)).toBe(true);
  });

  it("does not conduct through the empty center of a drilled pad", () => {
    const board = example();
    const changed: BoardDocument = { ...board, vias: [], tracks: [{ id: "inside-hole", netId: "east-west",
      copperLayerId: "top", widthMm: 0.1, pointsMm: [{ x: 3.95, y: 14 }, { x: 4.05, y: 14 }],
    }] };
    const inspection = inspectBoard(changed);
    expect(inspection.connectivity[0]!.islands.find((island) => island.objectIds.includes("inside-hole"))!.pins).toEqual([]);
    expect(inspection.connectivity[0]!.islands).toHaveLength(3);
  });

  it("reports edge margins and track width without rejecting editable project data", () => {
    const board = example();
    const changed = { ...board, tracks: [...board.tracks, {
      id: "outside", netId: "east-west", copperLayerId: "top", widthMm: 0.1,
      pointsMm: [{ x: -2, y: 2 }, { x: 8, y: 2 }],
    }] };
    expect(validateBoard(changed).ok).toBe(true);
    expect(inspectBoard(changed).issues).toEqual(expect.arrayContaining([
      expect.objectContaining({ code: "edge-clearance", objectIds: ["outside"] }),
      expect.objectContaining({ code: "track-width", objectIds: ["outside"] }),
    ]));
  });
});

describe("true board geometry", () => {
  it("derives copper/via/package z from the saved millimeter stackup without mutating it", () => {
    const board = example();
    const before = JSON.stringify(board);
    const geometry = deriveBoardGeometry(board);
    expect(geometry.thicknessMm).toBeCloseTo(1.6);
    expect(geometry.layers[0]!.id).toBe("top");
    expect(geometry.layers[0]!.topZMm).toBeCloseTo(1.6);
    expect(geometry.layers[0]!.bottomZMm).toBeCloseTo(1.565);
    expect(geometry.layers[2]!.bottomZMm).toBeCloseTo(0);
    expect(geometry.tracks.find((track) => track.id === "underpass")!.zMm).toBeCloseTo(0.0175);
    expect(geometry.vias[0]!.bottomZMm).toBeCloseTo(0);
    expect(geometry.vias[0]!.topZMm).toBeCloseTo(1.6);
    expect(geometry.bodies[0]!.kind).toBe("package-envelope");
    expect(geometry.bodies[0]!.bottomZMm).toBeCloseTo(1.6);
    expect(geometry.bodies[0]!.topZMm).toBeCloseTo(7.6);
    expect(geometry.bodies[3]).toMatchObject({ kind: "placeholder", heightMm: 1 });
    expect(JSON.stringify(board)).toBe(before);
  });

  it("mirrors bottom-mounted SMT pad positions and copper membership", () => {
    const board = example();
    const changed: BoardDocument = { ...board, footprints: [{ id: "smt", name: "SMT", pads: [{
      id: "1", packagePin: "1", positionMm: { x: 2, y: 1 }, sizeMm: { x: 1, y: 1 }, shape: "circle", copperLayerIds: ["top"],
    }] }], devices: [{ ...board.devices[0]!, footprintId: "smt", side: "bottom", rotationDeg: 90 }],
      nets: [{ id: "east-west", name: "Signal", pins: [{ deviceId: "west", packagePin: "1" }] }], tracks: [], vias: [] };
    expect(validateBoard(changed).ok).toBe(true);
    const geometry = deriveBoardGeometry(changed);
    expect(geometry.pads[0]!.positionMm.x).toBeCloseTo(3);
    expect(geometry.pads[0]!.positionMm.y).toBeCloseTo(12);
    expect(geometry.pads[0]!.copperLayerIds).toEqual(["bottom"]);
    expect(geometry.bodies[0]!.topZMm).toBe(0);
    expect(geometry.bodies[0]!.bottomZMm).toBe(-6);
  });

  it("derives a blind-via span without extending into unconnected lower copper", () => {
    const board = example();
    const changed: BoardDocument = { ...board, footprints: [], devices: [], nets: [{ id: "n", name: "n", pins: [] }], tracks: [],
      stackup: [board.stackup[0]!, board.stackup[1]!, { id: "inner", name: "Inner copper", kind: "copper", thicknessMm: 0.035 },
        { id: "core-2", name: "Second core", kind: "dielectric", thicknessMm: 0.8, material: "FR-4" }, board.stackup[2]!],
      vias: [{ ...board.vias[0]!, netId: "n", endCopperLayerId: "inner" }] };
    expect(validateBoard(changed).ok).toBe(true);
    const geometry = deriveBoardGeometry(changed);
    expect(geometry.vias[0]!.copperLayerIds).toEqual(["top", "inner"]);
    expect(geometry.vias[0]!.bottomZMm).toBeCloseTo(0.835);
  });
});

describe("physical import validation", () => {
  it.each([null, [], {}, { ...example(), tracks: [null] }, { ...example(), rules: null }])("rejects malformed input without throwing (%j)", (input) => {
    expect(() => validateBoard(input)).not.toThrow();
    expect(validateBoard(input).ok).toBe(false);
  });

  it("rejects nonfinite dimensions, duplicate ids and nonexistent copper/net references", () => {
    const board = example();
    expect(validationMessages({ ...board, rules: { ...board.rules, clearanceMm: NaN } })).toContain("Finite number");
    expect(validationMessages({ ...board, devices: [...board.devices, board.devices[0]] })).toContain("Duplicate id");
    expect(validationMessages({ ...board, tracks: [{ ...board.tracks[0], copperLayerId: "core", netId: "missing" }] })).toContain("Unknown copper layer");
    expect(validationMessages({ ...board, tracks: [{ ...board.tracks[0], copperLayerId: "core", netId: "missing" }] })).toContain("Unknown net");
  });

  it("rejects impossible via drills/spans and multilayer pads without plated holes", () => {
    const board = example();
    expect(validationMessages({ ...board, vias: [{ ...board.vias[0], drillDiameterMm: 0.9 }] })).toContain("smaller than copper pad");
    expect(validationMessages({ ...board, vias: [{ ...board.vias[0], endCopperLayerId: "top" }] })).toContain("two distinct known copper layers");
    expect(validationMessages({ ...board, footprints: [{ ...board.footprints[0], pads: [{
      ...board.footprints[0]!.pads[0], drillDiameterMm: undefined,
    }] }] })).toContain("plated drill");
  });

  it("rejects self-intersecting outlines and copper touching copper without dielectric", () => {
    const board = example();
    expect(validationMessages({ ...board, outlineMm: [{ x: 0, y: 0 }, { x: 40, y: 28 }, { x: 0, y: 28 }, { x: 40, y: 0 }] })).toContain("simple non-zero-area");
    expect(validationMessages({ ...board, stackup: [board.stackup[0], board.stackup[2]] })).toContain("separated by dielectric");
  });

  it("rejects missing device/package pins and conflicting net ownership", () => {
    const board = example();
    expect(validationMessages({ ...board, nets: [{ ...board.nets[0], pins: [{ deviceId: "missing", packagePin: "1" }] }] })).toContain("Unknown device");
    expect(validationMessages({ ...board, nets: [{ ...board.nets[0], pins: [{ deviceId: "west", packagePin: "19" }] }] })).toContain("Unknown package pin");
    expect(validationMessages({ ...board, nets: [...board.nets, { id: "extra", name: "extra", pins: [board.nets[0]!.pins[0]!] }] })).toContain("multiple nets");
  });
});
