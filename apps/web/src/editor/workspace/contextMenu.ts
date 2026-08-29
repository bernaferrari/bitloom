export type ContextMenuInput = Readonly<{
  clientX: number;
  clientY: number;
  viewportWidth: number;
  viewportHeight: number;
  menuWidth?: number;
  menuHeight?: number;
  hitComponentId?: string | null;
  hitWireId?: string | null;
  selectedComponentIds: readonly string[];
  selectedWireIds: readonly string[];
}>;

export type ContextMenuDecision =
  | Readonly<{ kind: "dismiss" }>
  | Readonly<{
      kind: "open";
      position: Readonly<{ x: number; y: number }>;
      selectedComponentIds: readonly string[];
      selectedWireIds: readonly string[];
      clearGroup: boolean;
    }>;

/**
 * Resolve right-click selection and keep the menu inside the visible viewport.
 * The editor supplies hit-test results; this module has no document or DOM state.
 */
export function resolveContextMenu(input: ContextMenuInput): ContextMenuDecision {
  const hitComponentId = input.hitComponentId ?? null;
  const hitWireId = input.hitWireId ?? null;
  let selectedComponentIds = input.selectedComponentIds;
  let selectedWireIds = input.selectedWireIds;
  let clearGroup = false;

  if (hitComponentId && !selectedComponentIds.includes(hitComponentId)) {
    selectedComponentIds = [hitComponentId];
    selectedWireIds = [];
    clearGroup = true;
  } else if (hitWireId && !selectedWireIds.includes(hitWireId)) {
    selectedComponentIds = [];
    selectedWireIds = [hitWireId];
    clearGroup = true;
  } else if (
    !hitComponentId &&
    !hitWireId &&
    !selectedComponentIds.length &&
    !selectedWireIds.length
  ) {
    return { kind: "dismiss" };
  }

  const menuWidth = input.menuWidth ?? 248;
  const menuHeight = input.menuHeight ?? 360;
  return {
    kind: "open",
    position: {
      x: Math.max(8, Math.min(input.clientX, Math.max(8, input.viewportWidth - menuWidth))),
      y: Math.max(8, Math.min(input.clientY, Math.max(8, input.viewportHeight - menuHeight))),
    },
    selectedComponentIds,
    selectedWireIds,
    clearGroup,
  };
}
