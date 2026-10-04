import type { AddWireOptions } from "../document/commands";
import type { SelectableWire } from "./geometry";

export type SelectionClipboard = {
  comps: {
    sourceId?: string;
    typeId: string;
    dx: number;
    dy: number;
    label?: string;
    variant?: string;
    rotation?: 0 | 90 | 180 | 270;
    inputValue?: string;
    refCircuitId?: string;
    code?: string;
    layerId?: string;
    groupId?: string;
  }[];
  wires: {
    sourceId?: string;
    points: { dx: number; dy: number }[];
    options?: Omit<AddWireOptions, "id" | "origin" | "junctionIds">;
  }[];
  junctions?: { sourceId: string; dx: number; dy: number; wireIds: string[] }[];
  originX: number;
  originY: number;
};
export type ClipboardComponent = Readonly<{
  id: string;
  typeId: string;
  x: number;
  y: number;
  label?: string;
  variant?: string;
  rotation?: number;
  inputValue?: string;
  refCircuitId?: string;
  code?: string;
  layerId?: string;
  groupId?: string;
}>;
export type ClipboardWire = SelectableWire &
  Pick<
    AddWireOptions,
    "bitWidth" | "label" | "layerId" | "start" | "end" | "busTap" | "junctionIds"
  >;
export type ClipboardJunction = Readonly<{
  id: string;
  x: number;
  y: number;
  wireIds: readonly string[];
}>;
