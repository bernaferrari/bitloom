import type { EditorPoint } from "../selection/geometry";
import { wireSegmentHandles } from "../wiring/connection";
import { resolveSelectionPointer, type SelectionPointerDecision } from "./pointerRouting";

export type PointerDownComponent = Readonly<{
  id: string;
  typeId: string;
  variant?: string;
  locked?: boolean;
  x: number;
  y: number;
}>;

export type PointerDownWire = Readonly<{ id: string; points: readonly number[] }>;
export type PointerDownJunction = Readonly<{
  id: string;
  x: number;
  y: number;
  wireIds: readonly string[];
}>;
export type PointerDownGroup = Readonly<{
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
  memberIds: readonly string[];
}>;

export type PointerDownSelectionPlan =
  | Readonly<{ kind: "junction"; junction: PointerDownJunction }>
  | Readonly<{
      kind: "wire-segment";
      wireId: string;
      segmentIndex: number;
      points: readonly EditorPoint[];
    }>
  | Readonly<{
      kind: "group";
      group: PointerDownGroup;
      starts: Readonly<Record<string, EditorPoint>>;
    }>
  | Readonly<{
      kind: "selection";
      decision: SelectionPointerDecision;
      starts: Readonly<Record<string, EditorPoint>>;
    }>;

function wirePoints(wire: PointerDownWire): EditorPoint[] {
  const points: EditorPoint[] = [];
  for (let index = 0; index + 1 < wire.points.length; index += 2) {
    points.push({ x: wire.points[index]!, y: wire.points[index + 1]! });
  }
  return points;
}

function groupContains(group: PointerDownGroup, point: EditorPoint): boolean {
  return (
    point.x >= group.x &&
    point.x <= group.x + group.w &&
    point.y >= group.y &&
    point.y <= group.y + group.h
  );
}

/** Plans the select-tool branch after mode-specific pointer handlers have returned. */
export function planPointerDownSelection(
  input: Readonly<{
    worldRaw: EditorPoint;
    tool: string;
    hitComponentId: string | null;
    hitWireId: string | null;
    hitJunction: PointerDownJunction | null;
    selectedWire: PointerDownWire | null;
    groups: readonly PointerDownGroup[];
    components: readonly PointerDownComponent[];
    selectedComponentIds: readonly string[];
    selectedWireIds: readonly string[];
    shiftKey: boolean;
    altKey: boolean;
    button: number;
    clickCount: number;
    wireHandleThresholdWorld: number;
  }>,
): PointerDownSelectionPlan {
  if (input.tool === "select" && input.hitJunction) {
    return { kind: "junction", junction: input.hitJunction };
  }

  if (input.tool === "select" && input.selectedWire) {
    const points = wirePoints(input.selectedWire);
    const handle = wireSegmentHandles(points).find(
      (candidate) =>
        Math.hypot(candidate.x - input.worldRaw.x, candidate.y - input.worldRaw.y) <=
        input.wireHandleThresholdWorld,
    );
    if (handle) {
      return {
        kind: "wire-segment",
        wireId: input.selectedWire.id,
        segmentIndex: handle.segmentIndex,
        points,
      };
    }
  }

  const group = input.groups.find(
    (candidate) => groupContains(candidate, input.worldRaw) && !input.hitComponentId,
  );
  if (group) {
    const starts: Record<string, EditorPoint> = {};
    for (const id of group.memberIds) {
      const component = input.components.find((candidate) => candidate.id === id);
      if (component && !component.locked) starts[id] = { x: component.x, y: component.y };
    }
    return { kind: "group", group, starts };
  }

  const component = input.hitComponentId
    ? input.components.find((candidate) => candidate.id === input.hitComponentId)
    : undefined;
  const decision = resolveSelectionPointer({
    hitComponentId: input.hitComponentId,
    hitWireId: input.hitWireId,
    selectedComponentIds: input.selectedComponentIds,
    selectedWireIds: input.selectedWireIds,
    shiftKey: input.shiftKey,
    altKey: input.altKey,
    button: input.button,
    clickCount: input.clickCount,
    componentType: component?.typeId,
    componentVariant: component?.variant,
  });
  const starts: Record<string, EditorPoint> = {};
  if (
    decision.kind === "component" &&
    decision.selectedComponentIds.includes(decision.componentId)
  ) {
    for (const id of decision.selectedComponentIds) {
      const selected = input.components.find((candidate) => candidate.id === id);
      if (selected && !selected.locked) starts[id] = { x: selected.x, y: selected.y };
    }
  }
  return { kind: "selection", decision, starts };
}
