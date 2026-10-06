export type StudioPointerDrag =
  | { kind: "pan" }
  | { kind: "marquee" }
  | { kind: "move" }
  | { kind: "wire-segment" }
  | { kind: "junction" };

export function studioPointerDragKind(
  drag: { kind: string } | null | undefined,
): StudioPointerDrag["kind"] | null {
  if (!drag) return null;
  if (
    drag.kind === "pan" ||
    drag.kind === "marquee" ||
    drag.kind === "move" ||
    drag.kind === "wire-segment" ||
    drag.kind === "junction"
  ) {
    return drag.kind;
  }
  return null;
}

export function studioMoveCommands(input: {
  ids: readonly string[];
  starts: Record<string, { x: number; y: number }>;
  dx: number;
  dy: number;
  grid: number;
  locked: (id: string) => boolean;
}): Array<{ type: "component.move"; id: string; position: { x: number; y: number } }> {
  const commands: Array<{
    type: "component.move";
    id: string;
    position: { x: number; y: number };
  }> = [];
  // Snap the common translation, preserving imported geometry and group spacing.
  const dx = Math.round(input.dx / input.grid) * input.grid;
  const dy = Math.round(input.dy / input.grid) * input.grid;
  for (const id of input.ids) {
    const start = input.starts[id];
    if (!start || input.locked(id)) continue;
    commands.push({
      type: "component.move",
      id,
      position: {
        x: start.x + dx,
        y: start.y + dy,
      },
    });
  }
  return commands;
}

export function studioIdleHoverPreview(input: {
  tool: string;
  wiring: boolean;
  origin: { x: number; y: number } | null;
  snap: { x: number; y: number; valid: boolean; label: string } | null;
  world: { x: number; y: number };
}):
  | { kind: "clear" }
  | { kind: "preview"; to: { x: number; y: number } }
  | { kind: "snap"; at: { x: number; y: number }; valid: boolean; label: string } {
  if (!input.wiring && input.tool !== "place") return { kind: "clear" };
  if (input.snap) {
    return {
      kind: "snap",
      at: { x: input.snap.x, y: input.snap.y },
      valid: input.snap.valid,
      label: input.snap.label,
    };
  }
  if (input.wiring && input.origin) return { kind: "preview", to: input.world };
  return { kind: "clear" };
}

export type IdleHoverPaint = Readonly<{
  magnet: { readonly x: number; readonly y: number } | null;
  clearPreview: boolean;
  clearConnection: boolean;
  routeTo: { readonly x: number; readonly y: number } | null;
  snapLabel: string | null;
  validateWire: boolean;
}>;

export function planIdleHoverPaint(
  input: Readonly<{
    hover:
      | { kind: "clear" }
      | { kind: "preview"; to: { x: number; y: number } }
      | { kind: "snap"; at: { x: number; y: number }; valid: boolean; label: string };
    snap: { readonly x: number; readonly y: number } | null;
    tool: string;
    wiring: boolean;
    hasOrigin: boolean;
  }>,
): IdleHoverPaint {
  // Idle hover — magnet + rubber-band + hover (refresh paints)
  if (input.hover.kind === "snap" && input.snap) {
    const wireRoute = input.wiring && input.hasOrigin;
    return {
      magnet: { x: input.snap.x, y: input.snap.y },
      clearPreview: false,
      clearConnection: false,
      routeTo: wireRoute ? { x: input.snap.x, y: input.snap.y } : null,
      snapLabel: wireRoute ? input.hover.label : null,
      validateWire: wireRoute,
    };
  }
  if (input.hover.kind === "preview") {
    return {
      magnet: null,
      clearPreview: false,
      clearConnection: true,
      routeTo: input.hover.to,
      snapLabel: null,
      validateWire: false,
    };
  }
  if (input.tool === "place") {
    return {
      magnet: null,
      clearPreview: false,
      clearConnection: true,
      routeTo: null,
      snapLabel: null,
      validateWire: false,
    };
  }
  return {
    magnet: null,
    clearPreview: true,
    clearConnection: true,
    routeTo: null,
    snapLabel: null,
    validateWire: false,
  };
}
