import { describe, expect, it } from "vitest";
import {
  createBoardCrossingExample,
  deriveBoardGeometry,
  inspectBoard,
  type BoardDocument,
} from "@signal-foundry/project-model";
import { boardConnectionInfo } from "./boardConnectionInfo";
import { assistBoardRoute, boardRouteCandidate } from "./boardRouting";

describe("physical connection inventory", () => {
  it("reports actual pad refs, copper islands and centerline length per physical copper layer", () => {
    const board = createBoardCrossingExample();
    const report = inspectBoard(board);
    const info = boardConnectionInfo(board, "east-west", report)!;
    expect(info.pads.map((pad) => pad.label)).toEqual(["J1.1", "J2.1"]);
    expect(info.islands).toEqual(report.connectivity[0]!.islands);
    expect(info.connected).toBe(true);
    expect(info.islands).toHaveLength(1);
    expect(info.layers).toEqual([
      { id: "top", name: "Top copper", trackCount: 2, trackLengthMm: 24 },
      { id: "bottom", name: "Bottom copper", trackCount: 1, trackLengthMm: 8 },
    ]);
    expect(info.trackLengthMm).toBe(32);
    expect(info.vias).toHaveLength(2);
    for (const via of info.vias) {
      expect(via.copperLayerIds).toEqual(["top", "bottom"]);
      expect(via.copperLayerNames).toEqual(["Top copper", "Bottom copper"]);
      expect(via.drillDiameterMm).toBe(0.3);
      expect(via.padDiameterMm).toBe(0.8);
      expect(via.spanMm).toBeCloseTo(1.6);
    }
    expect(info.issues).toEqual([]);
  });

  it("reports disconnected copper when a required plated via is removed", () => {
    const board = createBoardCrossingExample();
    const missingVia = { ...board, vias: board.vias.slice(1) };
    const info = boardConnectionInfo(missingVia, "east-west")!;
    expect(info.trackLengthMm).toBe(32);
    expect(info.vias).toHaveLength(1);
    expect(info.connected).toBe(false);
    expect(info.islands).toHaveLength(2);
    expect(info.islands.map((island) => island.pins.map((pin) => pin.deviceId))).toEqual([
      ["west"],
      ["east"],
    ]);
    expect(info.issues.map((issue) => issue.code)).toContain("unrouted");
    expect(boardConnectionInfo(missingVia, "north-south")!.connected).toBe(true);
  });

  it("counts a plated pad's real copper span without inventing a separate via", () => {
    const example = createBoardCrossingExample();
    const board = {
      ...example,
      tracks: [
        {
          id: "bottom-only",
          netId: "east-west",
          copperLayerId: "bottom",
          widthMm: 0.5,
          pointsMm: [
            { x: 4, y: 14 },
            { x: 36, y: 14 },
          ],
        },
      ],
      vias: [],
    };
    const plated = boardConnectionInfo(board, "east-west")!;
    expect(plated.connected).toBe(true);
    expect(plated.islands).toHaveLength(1);
    expect(plated.pads.map((pad) => [pad.drillDiameterMm, pad.copperLayerIds])).toEqual([
      [0.9, ["top", "bottom"]],
      [0.9, ["top", "bottom"]],
    ]);
    expect(plated.vias).toEqual([]);
    const topOnly = {
      ...board,
      footprints: [
        {
          ...board.footprints[0]!,
          pads: [{ ...board.footprints[0]!.pads[0]!, copperLayerIds: ["top"] }],
        },
      ],
    };
    const separated = boardConnectionInfo(topOnly, "east-west")!;
    expect(separated.connected).toBe(false);
    expect(separated.islands).toHaveLength(3);
  });

  it("keeps net inventory distinct while reporting a same-layer short", () => {
    const board = createBoardCrossingExample();
    const short = {
      ...board,
      tracks: board.tracks.map((track) =>
        track.id === "underpass" ? { ...track, copperLayerId: "top" } : track,
      ),
    };
    const info = boardConnectionInfo(short, "east-west")!;
    expect(info.pads.map((pad) => pad.label)).toEqual(["J1.1", "J2.1"]);
    expect(info.islands.flatMap((island) => island.objectIds)).not.toContain("north-south-track");
    expect(info.issues).toContainEqual(
      expect.objectContaining({ code: "short", netIds: ["east-west", "north-south"] }),
    );
    expect(info.layers.map((layer) => layer.trackLengthMm)).toEqual([32, 0]);
  });

  it("measures diagonal centerlines and retains zero-length copper layers without counting dielectric", () => {
    const board = createBoardCrossingExample();
    const changed = {
      ...board,
      tracks: [
        {
          id: "diagonal",
          netId: "east-west",
          copperLayerId: "top",
          widthMm: 0.5,
          pointsMm: [
            { x: 4, y: 14 },
            { x: 7, y: 18 },
            { x: 7, y: 18 },
            { x: 10, y: 18 },
          ],
        },
      ],
      vias: [],
    };
    const info = boardConnectionInfo(changed, "east-west")!;
    expect(info.trackLengthMm).toBe(8);
    expect(info.layers.map((layer) => [layer.id, layer.trackLengthMm])).toEqual([
      ["top", 8],
      ["bottom", 0],
    ]);
    expect(info.vias).toEqual([]);
  });

  it("uses transformed package pad layers and ignores schematic port names", () => {
    const board = createBoardCrossingExample();
    const changed: BoardDocument = {
      ...board,
      footprints: [
        {
          ...board.footprints[0]!,
          pads: [
            {
              ...board.footprints[0]!.pads[0]!,
              positionMm: { x: 1, y: 2 },
              copperLayerIds: ["top"],
            },
          ],
        },
      ],
      devices: board.devices.map((device) =>
        device.id === "west"
          ? {
              ...device,
              side: "bottom",
              rotationDeg: 90,
              pinBindings: [
                {
                  circuitId: "logical",
                  componentId: "unrelated",
                  portId: "CLOCK",
                  packagePin: "1",
                },
              ],
            }
          : device,
      ),
    };
    const pad = boardConnectionInfo(changed, "east-west")!.pads[0]!;
    expect(pad.label).toBe("J1.1");
    expect(pad.copperLayerIds).toEqual(["bottom"]);
    expect(pad.positionMm.x).toBeCloseTo(2);
    expect(pad.positionMm.y).toBeCloseTo(13);
    expect(pad).toEqual(expect.objectContaining(deriveBoardGeometry(changed).pads[0]!));
  });

  it("uses the entire derived multilayer via span including intermediate copper", () => {
    const board = createBoardCrossingExample();
    const changed: BoardDocument = {
      ...board,
      stackup: [
        board.stackup[0]!,
        {
          id: "core-upper",
          name: "Upper core",
          kind: "dielectric",
          thicknessMm: 0.5,
          material: "FR-4",
        },
        { id: "inner", name: "Inner copper", kind: "copper", thicknessMm: 0.035 },
        {
          id: "core-lower",
          name: "Lower core",
          kind: "dielectric",
          thicknessMm: 0.9,
          material: "FR-4",
        },
        board.stackup[2]!,
      ],
    };
    const info = boardConnectionInfo(changed, "east-west")!;
    expect(info.vias[0]!.copperLayerIds).toEqual(["top", "inner", "bottom"]);
    expect(info.vias[0]!.spanMm).toBeCloseTo(1.505);
    expect(info.layers.find((layer) => layer.id === "inner")!.trackLengthMm).toBe(0);
  });

  it("compares a transient route candidate without mutating saved copper", () => {
    const example = createBoardCrossingExample();
    const board = {
      ...example,
      tracks: example.tracks.filter((track) => track.netId !== "east-west"),
      vias: [],
    };
    const before = structuredClone(board);
    const saved = boardConnectionInfo(board, "east-west")!;
    const draft = assistBoardRoute(board, "east-west", "top")!;
    const preview = boardConnectionInfo(boardRouteCandidate(board, draft), "east-west")!;
    expect(saved.connected).toBe(false);
    expect(saved.trackLengthMm).toBe(0);
    expect(saved.vias).toHaveLength(0);
    expect(preview.connected).toBe(true);
    expect(preview.trackLengthMm).toBeGreaterThan(0);
    expect(preview.vias).toHaveLength(2);
    expect(board).toEqual(before);
  });

  it("does not fabricate pads or a copper island for an empty net", () => {
    const example = createBoardCrossingExample();
    const board = { ...example, nets: [...example.nets, { id: "empty", name: "Empty", pins: [] }] };
    const empty = boardConnectionInfo(board, "empty")!;
    expect(empty.pads).toEqual([]);
    expect(empty.islands).toEqual([]);
    expect(empty.trackLengthMm).toBe(0);
    expect(empty.vias).toEqual([]);
    expect(boardConnectionInfo(board, "missing")).toBeUndefined();
  });
});
