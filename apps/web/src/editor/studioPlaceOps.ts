import { flatWirePoints } from "./studioSelectionCut";

export type PlaceOp = Readonly<{
  kind: string;
  typeId?: string;
  x?: number;
  y?: number;
  label?: string;
  points?: readonly { x: number; y: number }[];
}>;

export type GeneratedPlacement = Readonly<{
  components: readonly { typeId: string; x: number; y: number; label?: string }[];
  wires: readonly { points: readonly { x: number; y: number }[] }[];
}>;

function labeledComponent(input: {
  typeId: string;
  x: number;
  y: number;
  label?: string | undefined;
}): { typeId: string; x: number; y: number; label?: string } {
  return {
    typeId: input.typeId,
    x: input.x,
    y: input.y,
    ...(input.label ? { label: input.label } : {}),
  };
}

function wiresFromFlat(
  points: readonly number[],
): readonly { points: readonly { x: number; y: number }[] }[] {
  const paired = flatWirePoints(points);
  return paired.length >= 2 ? [{ points: paired }] : [];
}

export function placementFromOps(ops: readonly PlaceOp[]): GeneratedPlacement {
  return {
    components: ops.flatMap((op) =>
      op.kind === "component" && op.typeId && op.x != null && op.y != null
        ? [labeledComponent({ typeId: op.typeId, x: op.x, y: op.y, label: op.label })]
        : [],
    ),
    wires: ops.flatMap((op) =>
      op.kind === "wire" && op.points && op.points.length >= 2 ? [{ points: op.points }] : [],
    ),
  };
}

export function fsmBuiltToOps(
  built: Readonly<{
    components: readonly { typeId: string; x: number; y: number; label?: string }[];
    wires: readonly { points: number[] }[];
  }>,
): readonly PlaceOp[] {
  return [
    ...built.components.map((component) => ({
      kind: "component",
      typeId: component.typeId,
      x: component.x,
      y: component.y,
      ...(component.label ? { label: component.label } : {}),
    })),
    ...built.wires.map((wire) => ({
      kind: "wire",
      points: [...flatWirePoints(wire.points)],
    })),
  ];
}

export function acceptSnapshotPlacement(
  snap: Readonly<{
    components: readonly { typeId: string; x: number; y: number; label?: string }[];
    wires: readonly { points: number[] }[];
  }>,
): GeneratedPlacement {
  return {
    components: snap.components.map((component) => labeledComponent(component)),
    wires: snap.wires.flatMap((wire) => wiresFromFlat(wire.points)),
  };
}

export function acceptDraftPlacement(
  draft: Readonly<{
    components: readonly { id: string; typeId: string; x: number; y: number; label?: string }[];
    wires: readonly { points: number[] }[];
  }>,
  ids: readonly string[],
  onlySelected: boolean,
): GeneratedPlacement {
  const allow = new Set(ids);
  return {
    components: draft.components
      .filter((component) => allow.has(component.id))
      .map((component) => labeledComponent(component)),
    wires: !onlySelected ? draft.wires.flatMap((wire) => wiresFromFlat(wire.points)) : [],
  };
}
