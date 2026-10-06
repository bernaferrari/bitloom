import { describe, expect, it } from "vitest";
import { createBoardCrossingExample, deriveBoardGeometry, type BoardDocument } from "@signal-foundry/project-model";
import { buildBoardDrawing, deriveBoardDrawingBounds, type BoardDrawingOptions, type BoardDrawingPrimitive } from "./boardViewportDrawing";

const options: BoardDrawingOptions = { mode: "3d", activeLayerId: "top", selectedNet: "", xray: true, invalidPreview: false };
const topProject = (point: { x: number; y: number }, z: number) => ({ x: point.x * 10, y: point.y * 4 - z * 5,
  depth: 100 - z + point.y / 10, scale: 1, visible: true });
const drawing = (settings: Partial<BoardDrawingOptions> = {}, board = createBoardCrossingExample()) =>
  buildBoardDrawing(deriveBoardGeometry(board), board, topProject, { ...options, ...settings });
const points = (primitive: BoardDrawingPrimitive) => [...(primitive.path ?? "").matchAll(/[ML]([^, ]+),([^ ]+)/g)]
  .map((match) => ({ x: Number(match[1]), y: Number(match[2]) }));
const span = (values: readonly number[]) => Math.max(...values) - Math.min(...values);

describe("physical projected drawing", () => {
  it("projects circular copper and drill rings in the board plane with real foreshortening", () => {
    const shapes = drawing();
    const ring = shapes.find((item) => item.id === "via-west:ring:top")!;
    expect(ring.fillRule).toBe("evenodd");
    const vertices = points(ring);
    const copper = vertices.slice(0, 20), drill = vertices.slice(20);
    expect(copper).toHaveLength(20); expect(drill).toHaveLength(20);
    expect(span(copper.map((point) => point.x))).toBeCloseTo(8);
    expect(span(copper.map((point) => point.y))).toBeCloseTo(3.2);
    expect(span(drill.map((point) => point.x))).toBeCloseTo(3);
    expect(span(drill.map((point) => point.y))).toBeCloseTo(1.2);
    expect(shapes.find((item) => item.id === "west:pad-1:ring:bottom")!.fillRule).toBe("evenodd");
  });

  it("draws one annulus on each real copper layer and uses drill-sized barrel walls", () => {
    const shapes = drawing();
    expect(shapes.filter((item) => item.viaId === "via-west" && item.id.includes(":ring:"))).toHaveLength(2);
    const barrel = shapes.filter((item) => item.viaId === "via-west" && item.id.includes(":barrel:"));
    expect(barrel).toHaveLength(20);
    expect(span(barrel.flatMap((item) => points(item).map((point) => point.x)))).toBeCloseTo(3);
    expect(shapes.filter((item) => item.padId === "west:pad-1" && item.id.includes(":ring:"))).toHaveLength(2);
    expect(shapes.length).toBeLessThan(200);
  });

  it("keeps real route widths and emits individual saved segments", () => {
    const shapes = drawing();
    const west = shapes.find((item) => item.trackId === "west-track")!;
    expect(span(points(west).map((point) => point.y))).toBeCloseTo(2);
    const board = createBoardCrossingExample();
    const bent: BoardDocument = { ...board, tracks: [{ ...board.tracks[0]!, pointsMm: [{ x: 4, y: 14 }, { x: 8, y: 14 }, { x: 8, y: 18 }] }] };
    expect(drawing({}, bent).filter((item) => item.kind === "track")).toHaveLength(2);
  });

  it("shows only facing outer copper in physical view and changes correctly below the board", () => {
    const top = drawing({ xray: false });
    expect(top.some((item) => item.trackId === "underpass")).toBe(false);
    expect(top.some((item) => item.trackId === "north-south-track")).toBe(true);
    expect(top.filter((item) => item.viaId === "via-west").map((item) => item.id)).toEqual(["via-west:ring:top"]);
    const board = createBoardCrossingExample();
    const below = buildBoardDrawing(deriveBoardGeometry(board), board, (point, z) => ({
      x: point.x * 10, y: point.y * 4 + z * 5, depth: 100 + z, scale: 1,
    }), { ...options, xray: false });
    expect(below.some((item) => item.trackId === "underpass")).toBe(true);
    expect(below.some((item) => item.trackId === "north-south-track")).toBe(false);
    expect(below.filter((item) => item.kind === "body")).toHaveLength(0);
    expect(below.find((item) => item.id === "via-west:ring:bottom")).toBeDefined();
  });

  it("shows all layers in 2D with inactive-layer metadata and no vertical barrels", () => {
    const shapes = drawing({ mode: "2d", xray: false });
    expect(shapes.find((item) => item.trackId === "underpass")!.dash).toBe("6 4");
    expect(shapes.find((item) => item.trackId === "underpass")!.opacity).toBe(0.55);
    expect(shapes.some((item) => item.id.includes(":barrel:"))).toBe(false);
    expect(shapes.some((item) => item.id === "west:pad-1:ring:top")).toBe(true);
    expect(shapes.some((item) => item.id === "west:pad-1:ring:bottom")).toBe(true);
  });

  it("paints substrate first and depth-sorts scene facets as camera direction changes", () => {
    const board = createBoardCrossingExample(), geometry = deriveBoardGeometry(board);
    for (const sign of [-1, 1]) {
      const shapes = buildBoardDrawing(geometry, board, (point, z) => ({
        x: point.x, y: point.y, depth: 100 + sign * z, scale: 1,
      }), options);
      const firstScene = shapes.findIndex((item) => item.phase === "scene");
      expect(shapes.slice(0, firstScene).every((item) => item.phase === "substrate")).toBe(true);
      const scene = shapes.slice(firstScene);
      expect(scene.every((item, index) => !index || scene[index - 1]!.depth >= item.depth)).toBe(true);
      const topIndex = scene.findIndex((item) => item.id === "via-west:ring:top");
      const bottomIndex = scene.findIndex((item) => item.id === "via-west:ring:bottom");
      expect(topIndex > bottomIndex).toBe(sign === -1);
    }
  });

  it("keeps placeholders explicit and dims other nets without modifying documents", () => {
    const board = createBoardCrossingExample(), before = JSON.stringify(board);
    const shapes = drawing({ selectedNet: "east-west" }, board);
    expect(shapes.find((item) => item.trackId === "north-south-track")!.opacity).toBe(0.25);
    expect(shapes.find((item) => item.id === "body:south:top")!.dash).toBe("4 3");
    expect(shapes.find((item) => item.id === "label:south")!.title).toContain("package dimensions unavailable");
    expect(JSON.stringify(board)).toBe(before);
  });

  it("marks only transient preview copper as invalid and uses material variables", () => {
    const board = createBoardCrossingExample();
    const preview = { ...board, tracks: [...board.tracks, { ...board.tracks[0]!, id: "route-preview-0" }],
      vias: [...board.vias, { ...board.vias[0]!, id: "via-preview-0" }] };
    const shapes = drawing({ invalidPreview: true }, preview);
    expect(shapes.find((item) => item.trackId === "route-preview-0")!.fill).toBe("var(--destructive)");
    expect(shapes.find((item) => item.viaId === "via-preview-0" && item.id.includes(":ring:"))!.fill).toBe("var(--destructive)");
    expect(shapes.find((item) => item.trackId === "west-track")!.fill).toBe(board.stackup[0]!.kind === "copper" ? board.stackup[0]!.color : "");
    expect(shapes.find((item) => item.kind === "body")!.fill).toMatch(/^var\(--pcb-/);
  });

  it("honors rotated rectangular pad footprints and clips behind-camera polygons", () => {
    const board = createBoardCrossingExample();
    const changed: BoardDocument = { ...board, footprints: [{ ...board.footprints[0]!, pads: [{ ...board.footprints[0]!.pads[0]!,
      shape: "rect", sizeMm: { x: 3, y: 1.8 }, copperLayerIds: ["top"], drillDiameterMm: 0.9 }] }],
      devices: board.devices.map((device) => ({ ...device, rotationDeg: 90 })) };
    const pad = drawing({}, changed).find((item) => item.id === "west:pad-1:ring:top")!;
    const outer = points(pad).slice(0, 4);
    expect(span(outer.map((point) => point.x))).toBeCloseTo(18);
    expect(span(outer.map((point) => point.y))).toBeCloseTo(12);
    const hidden = buildBoardDrawing(deriveBoardGeometry(board), board, () => ({ x: 0, y: 0, depth: 1, scale: 1, visible: false }), options);
    expect(hidden).toEqual([]);
  });
});

describe("physical viewport fitting", () => {
  it("includes full measured headers, rotated overhangs and negative underside bodies", () => {
    const board = createBoardCrossingExample();
    const geometry = deriveBoardGeometry(board);
    expect(deriveBoardDrawingBounds(geometry).max.z).toBeCloseTo(7.6);
    const changed: BoardDocument = { ...board, devices: [{ ...board.devices[0]!, positionMm: { x: 0, y: 0 }, side: "bottom", rotationDeg: 45,
      body: { widthMm: 4, depthMm: 4, heightMm: 8 } }] };
    const bounds = deriveBoardDrawingBounds(deriveBoardGeometry(changed));
    expect(bounds.min.z).toBe(-8);
    expect(bounds.min.x).toBeCloseTo(-2 * Math.SQRT2);
    expect(bounds.min.y).toBeCloseTo(-2 * Math.SQRT2);
    expect(bounds.max.x).toBe(40); expect(bounds.max.y).toBe(28);
  });
});
