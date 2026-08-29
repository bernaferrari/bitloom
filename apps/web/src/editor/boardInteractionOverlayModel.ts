import type { BoardInteractionOverlaysProps } from "./BoardInteractionOverlays";

export type WireConnectionPreview = Readonly<{ valid: boolean }>;

export function boardWireHint(
  input: Readonly<{
    preview: WireConnectionPreview | null;
    position: Readonly<{ x: number; y: number }> | null;
    label: string;
  }>,
): BoardInteractionOverlaysProps["wireHint"] {
  return {
    visible: input.preview !== null,
    valid: input.preview?.valid ?? false,
    left: input.position?.x ?? 0,
    top: input.position?.y ?? 0,
    label: input.preview ? input.label : "",
  };
}

export function boardToolHints(
  input: Readonly<{
    tool: string;
    empty: boolean;
    wireActive: boolean;
    placementLabel: string;
    wireActiveLabel: string;
    wireIdleLabel: string;
  }>,
): BoardInteractionOverlaysProps["toolHints"] {
  return {
    placementVisible: input.tool === "place" && !input.empty,
    wireVisible: input.tool === "wire",
    wireActive: input.wireActive,
    placementLabel: input.placementLabel,
    wireActiveLabel: input.wireActiveLabel,
    wireIdleLabel: input.wireIdleLabel,
  };
}

export function nextBreakpointState(
  previous: readonly string[],
  previousBreakValues: Readonly<Record<string, string>>,
  node: string,
  currentValue: string | undefined,
): Readonly<{
  breakpoints: readonly string[];
  previousBreakValues: Readonly<Record<string, string>>;
}> {
  const removing = previous.includes(node);
  if (removing) {
    const remaining = { ...previousBreakValues };
    delete remaining[node];
    return {
      breakpoints: previous.filter((entry) => entry !== node),
      previousBreakValues: remaining,
    };
  }
  return {
    breakpoints: [...previous, node],
    previousBreakValues:
      currentValue === undefined
        ? previousBreakValues
        : { ...previousBreakValues, [node]: currentValue },
  };
}

export function isSelectableInputType(typeId: string | undefined): boolean {
  const id = typeId ?? "";
  return (
    id === "C-INPUT" || id === "C-BUTTON" || id === "C-SWITCH" || /^C-BUS(1|4|8)-INPUT$/.test(id)
  );
}

export function selectionToolbarVisible(
  input: Readonly<{
    debugOpen: boolean;
    hasPosition: boolean;
    selectedCount: number;
    empty: boolean;
    tool: string;
  }>,
): boolean {
  return (
    !input.debugOpen &&
    input.hasPosition &&
    input.selectedCount > 0 &&
    !input.empty &&
    input.tool === "select"
  );
}

export function canEnterSelectedModule(
  input: Readonly<{
    selectedCount: number;
    typeId: string | undefined;
    refCircuitId: string | undefined;
  }>,
): boolean {
  return (
    input.selectedCount === 1 && input.typeId === "C-SUBCIRCUIT" && Boolean(input.refCircuitId)
  );
}

export function canvasAriaDescription(
  input: Readonly<{
    partsWires: string;
    selected: string | null;
    simulation: string | null;
  }>,
): string {
  return [input.partsWires, input.selected, input.simulation]
    .filter((part) => part !== null)
    .join(" · ");
}

export function downloadTextFile(filename: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function junctionMidpoint(
  points: readonly number[],
): Readonly<{ x: number; y: number }> | null {
  if (points.length < 4) return null;
  const startX = points[0];
  const startY = points[1];
  const endX = points[points.length - 2];
  const endY = points[points.length - 1];
  if (startX === undefined || startY === undefined || endX === undefined || endY === undefined) {
    return null;
  }
  return { x: (startX + endX) / 2, y: (startY + endY) / 2 };
}
