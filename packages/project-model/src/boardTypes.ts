/** Physical board dimensions use millimeters; editor pixels never enter this model. */
export type BoardPoint = Readonly<{ x: number; y: number }>;

export type CopperLayer = Readonly<{
  id: string;
  name: string;
  kind: "copper";
  thicknessMm: number;
  color?: string;
}>;

export type DielectricLayer = Readonly<{
  id: string;
  name: string;
  kind: "dielectric";
  thicknessMm: number;
  material: string;
}>;

export type BoardStackupLayer = CopperLayer | DielectricLayer;

export type FootprintPad = Readonly<{
  id: string;
  /** The manufacturer's package pin number/name, independent of schematic port names. */
  packagePin: string;
  positionMm: BoardPoint;
  sizeMm: Readonly<{ x: number; y: number }>;
  shape: "circle" | "rect";
  /** Copper membership in top-side footprint orientation; bottom mounting mirrors layer order.
   * Multilayer pads require a plated drill. */
  copperLayerIds: readonly string[];
  drillDiameterMm?: number;
}>;

export type BoardFootprint = Readonly<{
  id: string;
  name: string;
  pads: readonly FootprintPad[];
}>;

export type DevicePinBinding = Readonly<{
  circuitId: string;
  componentId: string;
  portId: string;
  packagePin: string;
  /** For multi-unit packages, e.g. U1.A and U1.B share a physical device. */
  unitId?: string;
  /** A scalar bit of a logical bus, when this physical pin realizes a bus bit. */
  bit?: number;
}>;

export type BoardDevice = Readonly<{
  id: string;
  reference: string;
  footprintId: string;
  positionMm: BoardPoint;
  rotationDeg: number;
  side: "top" | "bottom";
  pinBindings: readonly DevicePinBinding[];
  /** Measured package envelope. Absence produces an explicitly labeled placeholder. */
  body?: Readonly<{ widthMm: number; depthMm: number; heightMm: number }>;
}>;

export type BoardPinRef = Readonly<{ deviceId: string; packagePin: string }>;

export type BoardNet = Readonly<{
  id: string;
  name: string;
  pins: readonly BoardPinRef[];
}>;

export type BoardTrack = Readonly<{
  id: string;
  netId: string;
  copperLayerId: string;
  pointsMm: readonly BoardPoint[];
  widthMm: number;
  locked?: boolean;
}>;

export type BoardVia = Readonly<{
  id: string;
  netId: string;
  positionMm: BoardPoint;
  startCopperLayerId: string;
  endCopperLayerId: string;
  drillDiameterMm: number;
  padDiameterMm: number;
  locked?: boolean;
}>;

export type BoardDocument = Readonly<{
  id: string;
  name: string;
  units: "mm";
  /** Simple polygon, implicitly closed; no repeated closing vertex. */
  outlineMm: readonly BoardPoint[];
  /** Physical order from top to bottom, including copper thickness. */
  stackup: readonly BoardStackupLayer[];
  footprints: readonly BoardFootprint[];
  devices: readonly BoardDevice[];
  nets: readonly BoardNet[];
  tracks: readonly BoardTrack[];
  vias: readonly BoardVia[];
  rules: Readonly<{ clearanceMm: number; edgeClearanceMm: number; minTrackWidthMm: number }>;
}>;

export type BoardIssue = Readonly<{
  code: "unrouted" | "short" | "clearance" | "edge-clearance" | "track-width";
  severity: "error" | "warning";
  message: string;
  objectIds: readonly string[];
  netIds: readonly string[];
}>;

export type BoardLayerGeometry = Readonly<{
  id: string;
  name: string;
  kind: "copper" | "dielectric";
  bottomZMm: number;
  topZMm: number;
  centerZMm: number;
}>;

export type BoardPadGeometry = Readonly<{
  id: string;
  deviceId: string;
  packagePin: string;
  netId?: string;
  positionMm: BoardPoint;
  sizeMm: Readonly<{ x: number; y: number }>;
  shape: "circle" | "rect";
  rotationDeg: number;
  copperLayerIds: readonly string[];
  drillDiameterMm?: number;
}>;

export type BoardGeometry = Readonly<{
  thicknessMm: number;
  outlineMm: readonly BoardPoint[];
  layers: readonly BoardLayerGeometry[];
  pads: readonly BoardPadGeometry[];
  tracks: readonly (BoardTrack & { zMm: number })[];
  vias: readonly (BoardVia & { bottomZMm: number; topZMm: number; copperLayerIds: readonly string[] })[];
  bodies: readonly Readonly<{
    deviceId: string;
    positionMm: BoardPoint;
    rotationDeg: number;
    side: "top" | "bottom";
    kind: "package-envelope" | "placeholder";
    widthMm: number;
    depthMm: number;
    heightMm: number;
    bottomZMm: number;
    topZMm: number;
  }>[];
}>;

export type BoardConnectivity = Readonly<{
  netId: string;
  /** Each island contains touching copper on connected layers. */
  islands: readonly Readonly<{ objectIds: readonly string[]; pins: readonly BoardPinRef[] }>[];
  connected: boolean;
}>;
