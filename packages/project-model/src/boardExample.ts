import type { BoardDocument } from "./boardTypes";

/** A complete physical crossing: east/west signal changes layer twice under north/south. */
export function createBoardCrossingExample(): BoardDocument {
  return {
    id: "board-crossing", name: "Two signals, one crossing", units: "mm",
    outlineMm: [{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 28 }, { x: 0, y: 28 }],
    stackup: [
      { id: "top", name: "Top copper", kind: "copper", thicknessMm: 0.035, color: "#c57c38" },
      { id: "core", name: "FR-4 core", kind: "dielectric", thicknessMm: 1.53, material: "FR-4" },
      { id: "bottom", name: "Bottom copper", kind: "copper", thicknessMm: 0.035, color: "#67a8cd" },
    ],
    footprints: [{ id: "header-1", name: "Single plated header pin", pads: [{
      id: "pad-1", packagePin: "1", positionMm: { x: 0, y: 0 }, sizeMm: { x: 1.8, y: 1.8 },
      shape: "circle", copperLayerIds: ["top", "bottom"], drillDiameterMm: 0.9,
    }] }],
    devices: [
      { id: "west", reference: "J1", footprintId: "header-1", positionMm: { x: 4, y: 14 },
        rotationDeg: 0, side: "top", pinBindings: [], body: { widthMm: 2.54, depthMm: 2.54, heightMm: 6 } },
      { id: "east", reference: "J2", footprintId: "header-1", positionMm: { x: 36, y: 14 },
        rotationDeg: 0, side: "top", pinBindings: [], body: { widthMm: 2.54, depthMm: 2.54, heightMm: 6 } },
      { id: "north", reference: "J3", footprintId: "header-1", positionMm: { x: 20, y: 4 },
        rotationDeg: 0, side: "top", pinBindings: [], body: { widthMm: 2.54, depthMm: 2.54, heightMm: 6 } },
      { id: "south", reference: "J4", footprintId: "header-1", positionMm: { x: 20, y: 24 },
        rotationDeg: 0, side: "top", pinBindings: [] },
    ],
    nets: [
      { id: "east-west", name: "East / west", pins: [{ deviceId: "west", packagePin: "1" }, { deviceId: "east", packagePin: "1" }] },
      { id: "north-south", name: "North / south", pins: [{ deviceId: "north", packagePin: "1" }, { deviceId: "south", packagePin: "1" }] },
    ],
    tracks: [
      { id: "west-track", netId: "east-west", copperLayerId: "top", pointsMm: [{ x: 4, y: 14 }, { x: 16, y: 14 }], widthMm: 0.5 },
      { id: "underpass", netId: "east-west", copperLayerId: "bottom", pointsMm: [{ x: 16, y: 14 }, { x: 24, y: 14 }], widthMm: 0.5 },
      { id: "east-track", netId: "east-west", copperLayerId: "top", pointsMm: [{ x: 24, y: 14 }, { x: 36, y: 14 }], widthMm: 0.5 },
      { id: "north-south-track", netId: "north-south", copperLayerId: "top", pointsMm: [{ x: 20, y: 4 }, { x: 20, y: 24 }], widthMm: 0.5 },
    ],
    vias: [
      { id: "via-west", netId: "east-west", positionMm: { x: 16, y: 14 }, startCopperLayerId: "top", endCopperLayerId: "bottom", drillDiameterMm: 0.3, padDiameterMm: 0.8 },
      { id: "via-east", netId: "east-west", positionMm: { x: 24, y: 14 }, startCopperLayerId: "bottom", endCopperLayerId: "top", drillDiameterMm: 0.3, padDiameterMm: 0.8 },
    ],
    rules: { clearanceMm: 0.2, edgeClearanceMm: 0.3, minTrackWidthMm: 0.25 },
  };
}
