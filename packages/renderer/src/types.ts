import type { Point } from "@signal-foundry/core";

export type Camera = {
  x: number;
  y: number;
  zoom: number;
};

export type LogicValue = "0" | "1" | "X" | "Z" | string;

export type RenderPin = {
  id?: string;
  x: number;
  y: number;
  dir?: "in" | "out" | "inout" | string;
  name?: string;
  value?: LogicValue;
  magnet?: boolean;
  bitWidth?: number;
};

export type RenderComponent = {
  id: string;
  typeId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  selected?: boolean;
  hovered?: boolean;
  locked?: boolean;
  ghost?: boolean;
  rotation?: number;
  value?: LogicValue;
  hexDigit?: string;
  segments?: string;
  /** Bit bar / multi-bit instrument bits MSB..LSB as 0/1/X */
  bits?: string;
  /** Scope sparkline samples 0/1 */
  scope?: number[];
  /** Assert lamp satisfied */
  assertOk?: boolean;
  layerId?: string;
  /** Dimmed inactive floor */
  layerDim?: boolean;
  /** Hidden floor retained only as a faint reference. */
  layerHidden?: boolean;
  pins?: RenderPin[];
};

export type RenderWire = {
  id: string;
  points: Point[];
  selected?: boolean;
  value?: LogicValue;
  bitWidth?: number;
  label?: string;
  /** 0..1 phase along wire for timed propagation viz */
  flowT?: number;
  layerId?: string;
  layerDim?: boolean;
  layerHidden?: boolean;
  /** Saved electrical identities, independent of the drawn route. */
  start?: { componentId: string; pinId: string };
  end?: { componentId: string; pinId: string };
  netId?: string;
  junctionIds?: readonly string[];
};

export type RenderJunction = {
  id: string;
  x: number;
  y: number;
  selected?: boolean;
  layerDim?: boolean;
  layerId?: string;
  layerHidden?: boolean;
  wireIds?: readonly string[];
  value?: LogicValue;
};

export type Scene = {
  components: RenderComponent[];
  wires: RenderWire[];
  junctions?: RenderJunction[];
  gridSize: number;
  preview?:
    | {
        kind: "component";
        typeId: string;
        x: number;
        y: number;
        width: number;
        height: number;
        label?: string;
        pins?: RenderPin[];
      }
    | {
        kind: "wire";
        points: Point[];
        valid?: boolean;
        reason?: string;
      };
  groups?: {
    id: string;
    name?: string;
    x: number;
    y: number;
    w: number;
    h: number;
    selected?: boolean;
  }[];
  marquee?: { x: number; y: number; w: number; h: number };
  magnet?: { x: number; y: number } | null;
  guides?: { kind?: string; value?: number; x1?: number; y1?: number; x2?: number; y2?: number }[];
  selectionBounds?: { x: number; y: number; w: number; h: number } | null;
  wireHandles?: Point[];
  animateFlow?: boolean;
  showLabels?: boolean;
  showPinNames?: boolean;
  /** Factorio alt-mode: draw 0/1 on pins */
  showValues?: boolean;
  highlightPorts?: boolean;
  /** Highlight component ids after failed test */
  failHighlightIds?: string[];
  /** Active floor id for stack chrome */
  activeLayerId?: string;
};

export type Guide = {
  id?: string;
  kind?: "x" | "y" | "line" | string;
  value?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  orientation?: "horizontal" | "vertical";
  pos?: number;
};
