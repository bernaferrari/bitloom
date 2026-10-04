export type MoveCommand = Readonly<{
  type: "component.move";
  id: string;
  position: Readonly<{ x: number; y: number }>;
}>;

export type UpdateCommand = Readonly<{
  type: "component.update";
  id: string;
  fields: Readonly<{
    label?: string;
    variant?: string;
    locked?: boolean;
    typeId?: string;
    groupId?: string;
  }>;
}>;

type Part = Readonly<{
  id: string;
  x?: number;
  y?: number;
  typeId?: string;
  label?: string;
  variant?: string;
  locked?: boolean;
  groupId?: string;
  zIndex?: number;
}>;

function snapped(value: number, grid: number): number {
  return Math.round(value / grid) * grid;
}

export function snapComponentCommands(
  components: readonly Part[],
  grid: number,
  ids?: readonly string[],
): readonly MoveCommand[] {
  const allow = ids ? new Set(ids) : null;
  const commands: MoveCommand[] = [];
  for (const part of components) {
    if (allow && !allow.has(part.id)) continue;
    if (part.locked) continue;
    const x = snapped(part.x ?? 0, grid);
    const y = snapped(part.y ?? 0, grid);
    if (x === (part.x ?? 0) && y === (part.y ?? 0)) continue;
    commands.push({ type: "component.move", id: part.id, position: { x, y } });
  }
  return commands;
}

export function styleClipboardFrom(part: Readonly<{ label?: string; variant?: string }>): Readonly<{
  label?: string;
  variant?: string;
}> {
  return {
    ...(part.label ? { label: part.label } : {}),
    ...(part.variant && part.variant !== "default" ? { variant: part.variant } : {}),
  };
}

export function stylePasteCommands(
  components: readonly Part[],
  ids: readonly string[],
  style: Readonly<{ label?: string; variant?: string }>,
): readonly UpdateCommand[] {
  const commands: UpdateCommand[] = [];
  for (const id of ids) {
    const part = components.find((candidate) => candidate.id === id);
    if (!part || part.locked) continue;
    const fields: { label?: string; variant?: string } = {};
    if (style.label !== undefined) fields.label = style.label;
    if (style.variant !== undefined) fields.variant = style.variant;
    commands.push({ type: "component.update", id, fields });
  }
  return commands;
}

export function replaceTypeCommands(
  components: readonly Part[],
  ids: readonly string[],
  typeId: string,
): readonly UpdateCommand[] {
  const commands: UpdateCommand[] = [];
  for (const id of ids) {
    const part = components.find((candidate) => candidate.id === id);
    if (!part || part.locked) continue;
    if (part.typeId === typeId) continue;
    commands.push({
      type: "component.update",
      id,
      fields: { typeId, variant: "default" },
    });
  }
  return commands;
}

export function invertSelectedIds(
  allIds: readonly string[],
  currentIds: readonly string[],
): readonly string[] {
  const current = new Set(currentIds);
  return allIds.filter((id) => !current.has(id));
}

export function sameTypeIds(
  components: readonly Part[],
  currentIds: readonly string[],
): readonly string[] {
  const types = new Set(
    currentIds
      .map((id) => components.find((part) => part.id === id)?.typeId)
      .filter((typeId): typeId is string => !!typeId),
  );
  if (!types.size) return [];
  return components.filter((part) => part.typeId && types.has(part.typeId)).map((part) => part.id);
}

export function lockSelectionPlan(
  components: readonly Part[],
  ids: readonly string[],
): Readonly<{ locking: boolean; commands: readonly UpdateCommand[] }> {
  const locking = ids.some((id) => !components.find((part) => part.id === id)?.locked);
  return {
    locking,
    commands: ids.map((id) => ({
      type: "component.update" as const,
      id,
      fields: { locked: locking },
    })),
  };
}

export function ungroupCommands(
  components: readonly Part[],
  selectedIds: readonly string[],
  selectedGroupId: string | null,
): readonly UpdateCommand[] {
  const selected = new Set(selectedIds);
  const commands: UpdateCommand[] = [];
  for (const part of components) {
    if (!part.groupId) continue;
    if ((selectedGroupId && part.groupId === selectedGroupId) || selected.has(part.id)) {
      if (part.locked) continue;
      commands.push({ type: "component.update", id: part.id, fields: { groupId: "" } });
    }
  }
  return commands;
}

export {
  copiedLineCount,
  copiedWiresSuffix,
  cutSelectionPlan,
  deleteCountLabels,
  deleteSelectionPlan,
  duplicatePasteOrigin,
  flatWirePoints,
} from "./studioSelectionCut";

export function unlockedSelectedIds(
  components: readonly Part[],
  ids: readonly string[],
): readonly string[] {
  return ids.filter((id) => {
    const part = components.find((candidate) => candidate.id === id);
    return !!part && !part.locked;
  });
}

export function groupFieldCommands(
  ids: readonly string[],
  groupId: string,
): readonly UpdateCommand[] {
  return ids.map((id) => ({
    type: "component.update" as const,
    id,
    fields: { groupId },
  }));
}

export function pickByIds<T extends { readonly id: string }>(
  items: readonly T[],
  ids: readonly string[],
): readonly T[] {
  return items.filter((item) => ids.includes(item.id));
}

/** Reordering keeps selected parts' existing visual order and forms one undo step. */
export function zOrderSelectionCommands(
  components: readonly Part[],
  ids: readonly string[],
  direction: 1 | -1,
) {
  const selected = new Set(ids);
  const ordered = [...components].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
  const movable = ordered.filter((part) => selected.has(part.id) && !part.locked);
  if (!movable.length) return [];
  const edge = direction > 0 ? ordered.slice(-movable.length) : ordered.slice(0, movable.length);
  if (edge.every((part, index) => part.id === movable[index]?.id)) return [];
  const start = direction > 0
    ? Math.max(...components.map((part) => part.zIndex ?? 0)) + 1
    : Math.min(...components.map((part) => part.zIndex ?? 0)) - movable.length;
  return movable.map((part, index) => ({
    type: "component.update" as const,
    id: part.id as import("@signal-foundry/core").ComponentId,
    fields: { zIndex: start + index },
  }));
}
