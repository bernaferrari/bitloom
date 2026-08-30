import { uiText as t, type LocaleId } from "../lib/i18n";
import type { StudioCircuitDiff } from "./VersionHistoryPanel";
import type { YComponent, YWire } from "@signal-foundry/collab";

export type StudioDiffLookupPart = {
  id: string;
  typeId: string;
  label?: string;
  x?: number;
  y?: number;
  from?: { x: number; y: number };
};

export type StudioVersionSnapPart = {
  id: unknown;
  typeId: string;
  x: number;
  y: number;
  label?: string;
  variant?: string;
};

export type StudioVersionSnapWire = {
  id: unknown;
  points: readonly unknown[];
};

export function studioVersionPartFields(part: StudioVersionSnapPart): {
  id: string;
  typeId: string;
  x: number;
  y: number;
  label: string;
  variant?: string;
} {
  return {
    id: String(part.id),
    typeId: part.typeId,
    x: part.x,
    y: part.y,
    label: part.label ?? "",
    ...(part.variant !== undefined ? { variant: part.variant } : {}),
  };
}

export function studioVersionWireFields(wire: StudioVersionSnapWire): {
  id: string;
  points: unknown[];
} {
  return { id: String(wire.id), points: [...wire.points] };
}

export function studioVersionLookupPart(
  id: string,
  left: ReadonlyMap<string, StudioVersionSnapPart>,
  right: ReadonlyMap<string, StudioVersionSnapPart>,
): StudioDiffLookupPart | undefined {
  const next = right.get(id);
  const prev = left.get(id);
  if (next && prev) {
    return {
      id,
      typeId: next.typeId ?? prev.typeId,
      label: next.label ?? prev.label ?? "",
      x: Number(next.x) || 0,
      y: Number(next.y) || 0,
      from: { x: Number(prev.x) || 0, y: Number(prev.y) || 0 },
    };
  }
  const part = next ?? prev;
  return part
    ? {
        id,
        typeId: part.typeId,
        label: part.label ?? "",
        x: Number(part.x) || 0,
        y: Number(part.y) || 0,
      }
    : undefined;
}

export function applyStudioVersionCompare(input: {
  locale: LocaleId;
  left: { components: readonly StudioVersionSnapPart[]; wires: readonly StudioVersionSnapWire[] };
  right: { components: readonly StudioVersionSnapPart[]; wires: readonly StudioVersionSnapWire[] };
  toYComponents: (parts: ReturnType<typeof studioVersionPartFields>[]) => YComponent[];
  toYWires: (wires: ReturnType<typeof studioVersionWireFields>[]) => YWire[];
  diffCircuits: (
    left: { components: YComponent[]; wires: YWire[] },
    right: { components: YComponent[]; wires: YWire[] },
  ) => {
    added: readonly string[];
    removed: readonly string[];
    moved: readonly string[];
    changed: string[];
    wireAdded: string[];
    wireRemoved: string[];
  };
}): { rich: StudioCircuitDiff; summary: string } {
  const leftParts = input.left.components.map(studioVersionPartFields);
  const rightParts = input.right.components.map(studioVersionPartFields);
  const delta = input.diffCircuits(
    {
      components: input.toYComponents(leftParts),
      wires: input.toYWires(input.left.wires.map(studioVersionWireFields)),
    },
    {
      components: input.toYComponents(rightParts),
      wires: input.toYWires(input.right.wires.map(studioVersionWireFields)),
    },
  );
  const byIdLeft = new Map(input.left.components.map((part) => [String(part.id), part]));
  const byIdRight = new Map(input.right.components.map((part) => [String(part.id), part]));
  const rich = studioCircuitDiffFromParts({
    locale: input.locale,
    added: delta.added,
    removed: delta.removed,
    moved: delta.moved,
    changed: delta.changed,
    wireAdded: delta.wireAdded,
    wireRemoved: delta.wireRemoved,
    lookup: (id) => studioVersionLookupPart(id, byIdLeft, byIdRight),
  });
  return { rich, summary: rich.summary };
}

export function studioCircuitDiffFromParts(input: {
  locale: LocaleId;
  added: readonly string[];
  removed: readonly string[];
  moved: readonly string[];
  changed: string[];
  wireAdded: string[];
  wireRemoved: string[];
  lookup: (id: string) => StudioDiffLookupPart | undefined;
}): StudioCircuitDiff {
  return {
    changed: input.changed,
    wireAdded: input.wireAdded,
    wireRemoved: input.wireRemoved,
    summary: t("versions.diffSummary", input.locale)
      .replace("{added}", String(input.added.length))
      .replace("{removed}", String(input.removed.length))
      .replace("{moved}", String(input.moved.length)),
    added: input.added.map((id) => {
      const part = input.lookup(String(id));
      return {
        id: String(id),
        typeId: part?.typeId ?? "C-UNKNOWN",
        label: part?.label ?? "",
        ...(part?.x !== undefined ? { x: part.x } : {}),
        ...(part?.y !== undefined ? { y: part.y } : {}),
      };
    }),
    removed: input.removed.map((id) => {
      const part = input.lookup(String(id));
      return {
        id: String(id),
        typeId: part?.typeId ?? "C-UNKNOWN",
        label: part?.label ?? "",
      };
    }),
    moved: input.moved.map((id) => {
      const part = input.lookup(String(id));
      return {
        id: String(id),
        typeId: part?.typeId ?? "C-UNKNOWN",
        from: part?.from ?? { x: 0, y: 0 },
        to: { x: part?.x ?? 0, y: part?.y ?? 0 },
      };
    }),
  };
}
