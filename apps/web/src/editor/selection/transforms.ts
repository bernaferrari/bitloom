import type { ComponentId } from "@signal-foundry/core";
import type { AtomicEditorCommand } from "../document/commands";
import type { ComponentSize } from "./geometry";

export type TransformComponent = Readonly<{
  id: string;
  x: number;
  y: number;
  rotation?: number;
  locked?: boolean;
}>;

export function mirrorSelectionCommands<T extends TransformComponent>(
  components: readonly T[],
  axis: "h" | "v",
  sizeOf: (component: T) => ComponentSize,
): AtomicEditorCommand[] {
  components = components.filter((component) => !component.locked);
  if (!components.length) return [];
  const bounds = components.reduce(
    (value, component) => {
      const { w, h } = sizeOf(component);
      return {
        minX: Math.min(value.minX, component.x),
        minY: Math.min(value.minY, component.y),
        maxX: Math.max(value.maxX, component.x + w),
        maxY: Math.max(value.maxY, component.y + h),
      };
    },
    { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
  );
  return components.flatMap((component) => {
    const { w, h } = sizeOf(component);
    const position =
      axis === "h"
        ? { x: bounds.minX + bounds.maxX - component.x - w, y: component.y }
        : { x: component.x, y: bounds.minY + bounds.maxY - component.y - h };
    const current = (component.rotation ?? 0) as 0 | 90 | 180 | 270;
    const rotation = ((axis === "h" ? 180 - current : 360 - current) + 360) % 360 as
      0 | 90 | 180 | 270;
    if (position.x === component.x && position.y === component.y && rotation === current) return [];
    return [{ type: "component.update", id: component.id as ComponentId,
      fields: { x: position.x, y: position.y, rotation } }];
  });
}

export function rotateSelectionCommands<T extends TransformComponent>(
  components: readonly T[],
  delta: 90 | -90,
  _grid: number,
  sizeOf: (component: T) => ComponentSize,
): AtomicEditorCommand[] {
  components = components.filter((component) => !component.locked);
  if (!components.length) return [];
  const bounds = components.reduce(
    (value, component) => {
      const { w, h } = sizeOf(component);
      return {
        minX: Math.min(value.minX, component.x),
        minY: Math.min(value.minY, component.y),
        maxX: Math.max(value.maxX, component.x + w),
        maxY: Math.max(value.maxY, component.y + h),
      };
    },
    { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
  );
  const center = { x: (bounds.minX + bounds.maxX) / 2, y: (bounds.minY + bounds.maxY) / 2 };
  return components.flatMap((component) => {
    const { w, h } = sizeOf(component);
    const offset = { x: component.x + w / 2 - center.x, y: component.y + h / 2 - center.y };
    const rotated = delta > 0 ? { x: -offset.y, y: offset.x } : { x: offset.y, y: -offset.x };
    const rotation = (((((component.rotation ?? 0) + delta) % 360) + 360) % 360) as
      0 | 90 | 180 | 270;
    const nextSize = sizeOf({ ...component, rotation });
    // Snapping the new bounding-box origin moves a rectangle's center each turn.
    const position = {
      x: center.x + rotated.x - nextSize.w / 2,
      y: center.y + rotated.y - nextSize.h / 2,
    };
    return [
      { type: "component.update", id: component.id as ComponentId,
        fields: { x: position.x, y: position.y, rotation } },
    ];
  });
}

export type AlignmentMode = "left" | "right" | "top" | "bottom" | "hcenter" | "vcenter";

export function alignSelectionCommands<T extends TransformComponent>(
  components: readonly T[],
  mode: AlignmentMode,
  sizeOf: (component: T) => ComponentSize,
): AtomicEditorCommand[] {
  components = components.filter((component) => !component.locked);
  if (components.length < 2) return [];
  const bounds = components.reduce(
    (value, component) => {
      const { w, h } = sizeOf(component);
      return {
        left: Math.min(value.left, component.x),
        top: Math.min(value.top, component.y),
        right: Math.max(value.right, component.x + w),
        bottom: Math.max(value.bottom, component.y + h),
      };
    },
    { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity },
  );
  return components.flatMap((component) => {
      const { w, h } = sizeOf(component);
      const position = { x: component.x, y: component.y };
      if (mode === "left") position.x = bounds.left;
      if (mode === "right") position.x = bounds.right - w;
      if (mode === "top") position.y = bounds.top;
      if (mode === "bottom") position.y = bounds.bottom - h;
      if (mode === "hcenter") position.x = Math.round((bounds.left + bounds.right - w) / 2);
      if (mode === "vcenter") position.y = Math.round((bounds.top + bounds.bottom - h) / 2);
      return position.x === component.x && position.y === component.y ? [] :
        [{ type: "component.move", id: component.id as ComponentId, position }];
    });
}

export function distributeSelectionCommands<T extends TransformComponent>(
  components: readonly T[],
  axis: "h" | "v",
  sizeOf: (component: T) => ComponentSize,
): AtomicEditorCommand[] {
  const sorted = components.filter((component) => !component.locked)
    .sort((a, b) => (axis === "h" ? a.x - b.x : a.y - b.y));
  if (sorted.length < 3) return [];
  const start = axis === "h" ? sorted[0]!.x : sorted[0]!.y;
  const last = sorted.at(-1)!;
  const lastSize = sizeOf(last);
  const end = axis === "h" ? last.x + lastSize.w : last.y + lastSize.h;
  const occupied = sorted.reduce((total, component) => {
    const size = sizeOf(component);
    return total + (axis === "h" ? size.w : size.h);
  }, 0);
  const gap = (end - start - occupied) / (sorted.length - 1);
  let cursor = start;
  return sorted.flatMap((component, index) => {
    const size = sizeOf(component);
    const position =
      axis === "h"
        ? { x: Math.round(cursor), y: component.y }
        : { x: component.x, y: Math.round(cursor) };
    cursor += (axis === "h" ? size.w : size.h) + gap;
    if (index === 0 || index === sorted.length - 1 ||
      (position.x === component.x && position.y === component.y)) return [];
    return [{ type: "component.move" as const, id: component.id as ComponentId, position }];
  });
}
