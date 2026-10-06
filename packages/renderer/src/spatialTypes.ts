import type { RenderComponent, RenderJunction, RenderWire } from "./types";

export type SpatialPoint = Readonly<{ x: number; y: number; z: number }>;
export type SpatialViewport = Readonly<{ width: number; height: number }>;
export type SpatialProjection = "orthographic" | "perspective";
export type SpatialCamera = Readonly<{
  projection: SpatialProjection;
  target: SpatialPoint;
  /** Angles in radians; pitch is elevation above the circuit floor. */
  yaw: number;
  pitch: number;
  distance: number;
  zoom: number;
}>;
export type SpatialLayer = Readonly<{
  id: string;
  name: string;
  z?: number;
  visible?: boolean;
  color?: string;
}>;
export type SpatialEndpoint = Readonly<{ componentId: string; pinId: string }>;
export type SpatialWire = RenderWire & {
  start?: SpatialEndpoint;
  end?: SpatialEndpoint;
};
export type SpatialScene = Readonly<{
  components: readonly RenderComponent[];
  wires: readonly SpatialWire[];
  junctions?: readonly RenderJunction[];
  layers: readonly SpatialLayer[];
  activeLayerId?: string;
  showLabels?: boolean;
  showValues?: boolean;
  showPinNames?: boolean;
  showEmptyLayers?: boolean;
  gridSize?: number;
  connectionOrigin?: SpatialEndpoint | null;
}>;
export type ProjectedSpatialPoint = Readonly<{
  x: number;
  y: number;
  depth: number;
  scale: number;
  visible: boolean;
}>;
export type SpatialPick =
  | Readonly<{ kind: "component"; componentId: string }>
  | Readonly<{ kind: "pin"; componentId: string; pinId: string }>
  | Readonly<{ kind: "wire"; wireId: string }>;

export type SpatialBounds = Readonly<{ min: SpatialPoint; max: SpatialPoint }>;
export type SpatialProjectedPin = Readonly<{
  componentId: string;
  pinId: string;
  dir?: string;
  x: number;
  y: number;
}>;
