import { describe, expect, it } from "vitest";
import {
  createBoardCrossingExample,
  deriveBoardGeometry,
  inspectBoard,
  type BoardDocument,
} from "@signal-foundry/project-model";
import {
  createDevicePlacementDraft,
  previewDevicePlacement,
  snapDevicePosition,
} from "./boardDevicePlacement";

const draft = (board: BoardDocument) => createDevicePlacementDraft(board.devices[0]!);

describe("physical device placement", () => {
  it("moves only the device, preserving copper, nets, pin bindings, footprints and independent signals", () => {
    const original = createBoardCrossingExample();
    const board: BoardDocument = {
      ...original,
      devices: original.devices.map((device, index) =>
        index
          ? device
          : {
              ...device,
              pinBindings: [
                { circuitId: "main", componentId: "input", portId: "y", packagePin: "1" },
              ],
            },
      ),
    };
    const result = previewDevicePlacement(board, {
      ...draft(board),
      yMm: "16.25",
      rotationDeg: "-90",
    });
    expect(result.problems).toEqual([]);
    expect(result.changed).toBe(true);
    expect(result.needsRouteReview).toBe(true);
    const moved = result.candidate!;
    expect(moved.devices[0]).toEqual({
      ...board.devices[0],
      positionMm: { x: 4, y: 16.25 },
      rotationDeg: 270,
    });
    expect(moved.devices[0]!.pinBindings).toBe(board.devices[0]!.pinBindings);
    expect(moved.devices[1]).toBe(board.devices[1]);
    expect(moved.tracks).toBe(board.tracks);
    expect(moved.vias).toBe(board.vias);
    expect(moved.nets).toBe(board.nets);
    expect(moved.footprints).toBe(board.footprints);
    expect(inspectBoard(moved).connectivity.map((net) => [net.netId, net.connected])).toEqual([
      ["east-west", false],
      ["north-south", true],
    ]);
    expect(inspectBoard(board).connectivity.every((net) => net.connected)).toBe(true);
  });

  it("keeps rotation centered on the package and rotates asymmetric pads into their real positions", () => {
    const original = createBoardCrossingExample();
    const board: BoardDocument = {
      ...original,
      footprints: [
        {
          ...original.footprints[0]!,
          pads: [
            {
              ...original.footprints[0]!.pads[0]!,
              positionMm: { x: 2, y: 0 },
            },
          ],
        },
      ],
    };
    const result = previewDevicePlacement(board, { ...draft(board), rotationDeg: "450" });
    expect(result.problems).toEqual([]);
    expect(result.candidate!.devices[0]!.positionMm).toEqual({ x: 4, y: 14 });
    expect(result.candidate!.devices[0]!.rotationDeg).toBe(90);
    expect(
      deriveBoardGeometry(result.candidate!).pads.find((pad) => pad.deviceId === "west")!
        .positionMm,
    ).toEqual({ x: 4, y: 16 });
    const west = inspectBoard(result.candidate!).connectivity.find(
      (net) => net.netId === "east-west",
    )!;
    expect(west.connected).toBe(false);
    expect(west.islands.some((island) => island.pins.some((pin) => pin.deviceId === "west"))).toBe(
      true,
    );
  });

  it("refuses blank, nonfinite, off-grid and nonorthogonal numeric input without mutating the source", () => {
    const board = createBoardCrossingExample(),
      before = JSON.stringify(board);
    for (const raw of ["", " ", "Infinity", "NaN", "0x10", "1e999", "12px"]) {
      const result = previewDevicePlacement(board, { ...draft(board), xMm: raw });
      expect(result.problems).toEqual(["number"]);
      expect(result.candidate).toBeUndefined();
    }
    expect(previewDevicePlacement(board, { ...draft(board), xMm: "4.1" }).problems).toEqual([
      "grid",
    ]);
    expect(previewDevicePlacement(board, { ...draft(board), rotationDeg: "45" }).problems).toEqual([
      "rotation",
    ]);
    expect(
      previewDevicePlacement(board, { ...draft(board), xMm: "9007199254740992" }).problems,
    ).toEqual(["grid"]);
    expect(JSON.stringify(board)).toBe(before);
  });

  it("rejects an overhanging body even with every pad inside, and rejects pads outside a smaller body", () => {
    const original = createBoardCrossingExample();
    expect(previewDevicePlacement(original, { ...draft(original), xMm: "1" }).problems).toEqual([
      "outline",
    ]);
    const board: BoardDocument = {
      ...original,
      devices: original.devices.map((device, index) =>
        index
          ? device
          : {
              ...device,
              body: { widthMm: 0.5, depthMm: 0.5, heightMm: 1 },
            },
      ),
    };
    expect(previewDevicePlacement(board, { ...draft(board), xMm: "0.5" }).problems).toEqual([
      "outline",
    ]);
    expect(previewDevicePlacement(board, { ...draft(board), xMm: "1" }).problems).toEqual([]);
  });

  it("rejects a body bridging a concave cutout even when all four corners are inside the board", () => {
    const original = createBoardCrossingExample();
    const board: BoardDocument = {
      ...original,
      outlineMm: [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 10 },
        { x: 6, y: 10 },
        { x: 6, y: 4 },
        { x: 4, y: 4 },
        { x: 4, y: 10 },
        { x: 0, y: 10 },
      ],
      devices: [
        {
          ...original.devices[0]!,
          positionMm: { x: 2, y: 2 },
          body: { widthMm: 6, depthMm: 2, heightMm: 1 },
        },
      ],
      nets: [],
      tracks: [],
      vias: [],
    };
    const result = previewDevicePlacement(board, { ...draft(board), xMm: "5", yMm: "5" });
    expect(result.problems).toEqual(["outline"]);
    expect(result.candidate!.devices[0]!.positionMm).toEqual({ x: 5, y: 5 });
    expect(board.devices[0]!.positionMm).toEqual({ x: 2, y: 2 });
  });

  it("reports resulting wrong-net shorts instead of translating or silently repairing copper", () => {
    const board = createBoardCrossingExample();
    const result = previewDevicePlacement(board, { ...draft(board), xMm: "20", yMm: "4" });
    expect(result.problems).toEqual([]);
    const report = inspectBoard(result.candidate!);
    expect(
      report.issues.some(
        (issue) =>
          issue.code === "short" &&
          issue.netIds.includes("east-west") &&
          issue.netIds.includes("north-south"),
      ),
    ).toBe(true);
    expect(result.candidate!.tracks).toBe(board.tracks);
    expect(result.candidate!.vias).toBe(board.vias);
  });

  it("normalizes equivalent turns without producing a changed edit and tolerates a missing selection", () => {
    const board = createBoardCrossingExample();
    const result = previewDevicePlacement(board, { ...draft(board), rotationDeg: "720" });
    expect(result.changed).toBe(false);
    expect(result.needsRouteReview).toBe(false);
    expect(
      previewDevicePlacement(board, { ...draft(board), deviceId: "missing" }).problems,
    ).toEqual(["device"]);
    expect(snapDevicePosition({ x: 4.13, y: 16.1 })).toEqual({ x: 4.25, y: 16 });
    expect(
      previewDevicePlacement(board, { ...draft(board), xMm: "4,25" }).candidate!.devices[0]!
        .positionMm.x,
    ).toBe(4.25);
  });
});
