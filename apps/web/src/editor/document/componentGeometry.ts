import {
  getComponentDef,
  getVariant,
  layoutSubcircuitBox,
  portsFromCircuitComponents,
} from "@signal-foundry/components";
import type { Point } from "@signal-foundry/core";
import {
  defaultCodeBlockSource,
  layoutCodeBlock,
  parseCodeBlock,
} from "@signal-foundry/simulator-js";
import { CONTRACT_TYPE, DEFAULT_FRAME_SIZE } from "../../lib/contractFrame";

export type GeometryComponent = Readonly<{
  typeId: string;
  variant?: string;
  rotation?: number;
  code?: string;
  refCircuitId?: string;
}>;
export type GeometryCircuitLibrary = Readonly<
  Record<
    string,
    Readonly<{
      components: readonly { id: string; typeId: string; label?: string }[];
    }>
  >
>;
export type ComponentGeometry = {
  width: number;
  height: number;
  baseWidth?: number;
  baseHeight?: number;
  pins: {
    id: string;
    name: string;
    direction: "in" | "out" | "inout";
    offset: Point;
    bitWidth?: number;
  }[];
};

export function componentSize(component: GeometryComponent): { w: number; h: number } {
  if (component.typeId === "C-CONTRACT" || component.typeId === CONTRACT_TYPE)
    return { ...DEFAULT_FRAME_SIZE };
  const variant = getVariant(component.typeId, component.variant);
  const width = variant?.width ?? getComponentDef(component.typeId)?.width ?? 40;
  const height = variant?.height ?? getComponentDef(component.typeId)?.height ?? 28;
  return component.rotation === 90 || component.rotation === 270
    ? { w: height, h: width }
    : { w: width, h: height };
}

export function componentGeometry(
  component: GeometryComponent,
  library: GeometryCircuitLibrary,
): ComponentGeometry {
  if (component.typeId === "C-CODE") {
    const box = layoutCodeBlock(parseCodeBlock(component.code || defaultCodeBlockSource()));
    return {
      width: box.width,
      height: box.height,
      baseWidth: box.width,
      baseHeight: box.height,
      pins: box.pins,
    };
  }
  if (component.typeId === "C-SUBCIRCUIT" && component.refCircuitId) {
    const child = library[component.refCircuitId];
    if (child) {
      const ports = portsFromCircuitComponents(
        child.components.map((entry) => ({
          typeId: entry.typeId,
          id: entry.id,
          ...(entry.label ? { label: entry.label } : {}),
        })),
      );
      if (ports.length) {
        const box = layoutSubcircuitBox(ports);
        return {
          width: box.width,
          height: box.height,
          pins: box.pins.map((pin) => ({
            id: pin.id,
            name: pin.name,
            direction: pin.direction,
            offset: pin.offset,
            ...("bitWidth" in pin && typeof pin.bitWidth === "number"
              ? { bitWidth: pin.bitWidth }
              : {}),
          })),
        };
      }
    }
  }
  const variant = getVariant(component.typeId, component.variant);
  const definition = getComponentDef(component.typeId);
  const pins = (variant?.pins ?? definition?.pins ?? []).map((pin) => ({
    id: pin.id,
    name: pin.name,
    direction: pin.direction,
    offset: pin.offset,
    ...(pin.bitWidth ? { bitWidth: pin.bitWidth } : {}),
  }));
  const baseWidth = variant?.width ?? definition?.width ?? 40;
  const baseHeight = variant?.height ?? definition?.height ?? 28;
  const swapped = component.rotation === 90 || component.rotation === 270;
  return {
    width: swapped ? baseHeight : baseWidth,
    height: swapped ? baseWidth : baseHeight,
    baseWidth,
    baseHeight,
    pins,
  };
}

export function componentWorldPins(
  component: GeometryComponent & Readonly<{ x: number; y: number }>,
  library: GeometryCircuitLibrary,
) {
  const geometry = componentGeometry(component, library);
  const rotation = component.rotation ?? 0;
  const width = geometry.baseWidth ?? geometry.width;
  const height = geometry.baseHeight ?? geometry.height;
  return geometry.pins.map((pin) => {
    const offset =
      rotation === 90
        ? { x: height - pin.offset.y, y: pin.offset.x }
        : rotation === 180
          ? { x: width - pin.offset.x, y: height - pin.offset.y }
          : rotation === 270
            ? { x: pin.offset.y, y: width - pin.offset.x }
            : pin.offset;
    return {
      id: pin.id,
      name: pin.name,
      dir: pin.direction,
      width: pin.bitWidth ?? 1,
      x: component.x + offset.x,
      y: component.y + offset.y,
    };
  });
}

export function nextPortLabel(
  typeId: "C-INPUT" | "C-OUTPUT",
  components: readonly { typeId: string }[],
): string {
  const count = components.filter((component) => component.typeId === typeId).length;
  return typeId === "C-INPUT"
    ? String.fromCharCode(65 + (count % 26))
    : count === 0
      ? "Y"
      : `Y${count + 1}`;
}
