export type SelectionPointerInput = Readonly<{
  hitComponentId?: string | null;
  hitWireId?: string | null;
  selectedComponentIds: readonly string[];
  selectedWireIds: readonly string[];
  shiftKey: boolean;
  altKey: boolean;
  button: number;
  clickCount: number;
  componentType?: string | undefined;
  componentVariant?: string | undefined;
}>;

export type PointerDownMode = "context" | "stamp" | "pan" | "place" | "wire" | "comment" | "select";

export type PointerDownModeInput = Readonly<{
  button: number;
  spaceDown: boolean;
  tool: string;
  blueprintArmed: boolean;
  commentMode: boolean;
}>;

/** Resolve canvas gesture precedence before any document mutation occurs. */
export function resolvePointerDownMode(input: PointerDownModeInput): PointerDownMode {
  if (input.button === 2) return "context";
  if (input.blueprintArmed && input.button === 0) return "stamp";
  if (input.button === 1 || input.spaceDown || input.tool === "pan") return "pan";
  if (input.tool === "place") return "place";
  if (input.tool === "wire") return "wire";
  if (input.commentMode || input.tool === "comment") return "comment";
  return "select";
}

export type SelectionPointerDecision =
  | Readonly<{
      kind: "component";
      componentId: string;
      selectedComponentIds: readonly string[];
      selectedWireIds: readonly string[];
      clearGroup: boolean;
      duplicate: boolean;
      inputAction: "momentary" | "toggle" | null;
      openCode: boolean;
    }>
  | Readonly<{
      kind: "wire";
      wireId: string;
      selectedComponentIds: readonly string[];
      selectedWireIds: readonly string[];
      clearGroup: boolean;
    }>
  | Readonly<{
      kind: "marquee";
      additive: boolean;
      clearComponents: boolean;
    }>;

/**
 * Resolve the selection part of a canvas pointer gesture without touching
 * document state. Geometry/hit-testing stays in the editor; this module owns
 * the keyboard modifiers and double-click semantics that decide what gesture
 * follows the hit.
 */
export function resolveSelectionPointer(input: SelectionPointerInput): SelectionPointerDecision {
  const hitComponentId = input.hitComponentId ?? null;
  const hitWireId = input.hitWireId ?? null;
  if (hitComponentId) {
    const selectedComponentIds = input.shiftKey
      ? input.selectedComponentIds.includes(hitComponentId)
        ? input.selectedComponentIds.filter((id) => id !== hitComponentId)
        : [...input.selectedComponentIds, hitComponentId]
      : input.selectedComponentIds.includes(hitComponentId)
        ? input.selectedComponentIds
        : [hitComponentId];
    const inputAction =
      input.componentType === "C-INPUT"
        ? input.componentVariant === "button"
          ? "momentary"
          : input.componentVariant === "switch" || input.clickCount >= 2
            ? "toggle"
            : null
        : /^C-BUS(?:1|4|8)-INPUT$/.test(input.componentType ?? "") && input.clickCount >= 2
          ? "toggle"
          : null;
    return {
      kind: "component",
      componentId: hitComponentId,
      selectedComponentIds,
      selectedWireIds: input.shiftKey ? input.selectedWireIds : [],
      clearGroup: !input.shiftKey,
      duplicate: input.altKey && input.button === 0,
      inputAction,
      openCode:
        !!input.componentType &&
        input.clickCount >= 2 &&
        input.componentType !== "C-INPUT" &&
        !/^C-BUS(?:1|4|8)-INPUT$/.test(input.componentType),
    };
  }
  if (hitWireId) {
    const selectedWireIds = input.shiftKey
      ? input.selectedWireIds.includes(hitWireId)
        ? input.selectedWireIds.filter((id) => id !== hitWireId)
        : [...input.selectedWireIds, hitWireId]
      : [hitWireId];
    return {
      kind: "wire",
      wireId: hitWireId,
      selectedComponentIds: input.shiftKey ? input.selectedComponentIds : [],
      selectedWireIds,
      clearGroup: !input.shiftKey,
    };
  }
  return { kind: "marquee", additive: input.shiftKey, clearComponents: !input.shiftKey };
}
