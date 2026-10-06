import type { YComponent, YWire } from "@signal-foundry/collab";
import type { ComponentId, WireId } from "@signal-foundry/core";

export type LibComp = {
  id: string;
  typeId: string;
  x: number;
  y: number;
  label?: string;
  variant?: string;
  refCircuitId?: string;
  code?: string;
  inputValue?: string;
  rotation?: number;
  locked?: boolean;
  groupId?: string;
  zIndex?: number;
  layerId?: string;
};

export function toLibComp(c: {
  id: string | ComponentId;
  typeId: string;
  x: number;
  y: number;
  label?: string;
  variant?: string;
  refCircuitId?: string;
  code?: string;
  inputValue?: string;
  rotation?: number;
  locked?: boolean;
  groupId?: string;
  zIndex?: number;
  layerId?: string;
}): LibComp {
  const row: LibComp = { id: String(c.id), typeId: c.typeId, x: c.x, y: c.y };
  if (c.label) row.label = c.label;
  if (c.variant !== undefined) row.variant = c.variant;
  if (c.refCircuitId !== undefined) row.refCircuitId = c.refCircuitId;
  if (c.code !== undefined) row.code = c.code;
  if (c.inputValue !== undefined) row.inputValue = c.inputValue;
  if (c.rotation !== undefined) row.rotation = c.rotation;
  if (c.locked !== undefined) row.locked = c.locked;
  if (c.groupId !== undefined) row.groupId = c.groupId;
  if (c.zIndex !== undefined) row.zIndex = c.zIndex;
  if (c.layerId !== undefined) row.layerId = c.layerId;
  return row;
}

export function toYComponents(
  list: { id: string; typeId: string; x: number; y: number; label?: string; variant?: string }[],
): YComponent[] {
  return list.map((c) => {
    const row: YComponent = {
      id: c.id as ComponentId,
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      rotation: 0,
      label: c.label ?? "",
    };
    if (c.variant !== undefined) row.variant = c.variant;
    return row;
  });
}

export function toYWires(list: { id: string; points: number[] }[]): YWire[] {
  return list.map((w) => ({ id: w.id as WireId, points: w.points }));
}
