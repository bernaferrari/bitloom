export function wireJunctionMidpoint(
  points: readonly number[],
): { readonly x: number; readonly y: number } | null {
  if (points.length < 4) return null;
  return {
    x: (points[0]! + points[points.length - 2]!) / 2,
    y: (points[1]! + points[points.length - 1]!) / 2,
  };
}

export function zOrderStatusKey(
  action: "front" | "back" | "forward" | "backward",
): "status.broughtFront" | "status.sentBack" | "status.broughtForward" | "status.sentBackward" {
  if (action === "front") return "status.broughtFront";
  if (action === "back") return "status.sentBack";
  if (action === "forward") return "status.broughtForward";
  return "status.sentBackward";
}

export function cycleLayerId(
  layers: readonly { id: string }[],
  activeId: string,
  direction: number,
): string | null {
  const index = Math.max(
    0,
    layers.findIndex((layer) => layer.id === activeId),
  );
  const next = layers[Math.max(0, Math.min(layers.length - 1, index + direction))];
  return next?.id ?? null;
}

export function nudgeMoveCommands(
  components: readonly { id: string; x: number; y: number; locked?: boolean }[],
  ids: readonly string[],
  dx: number,
  dy: number,
  grid: number,
): readonly { type: "component.move"; id: string; position: { x: number; y: number } }[] {
  const commands: { type: "component.move"; id: string; position: { x: number; y: number } }[] = [];
  for (const id of ids) {
    const component = components.find((candidate) => candidate.id === id);
    if (!component || component.locked) continue;
    commands.push({
      type: "component.move",
      id,
      position: {
        x: Math.round((component.x + dx) / grid) * grid,
        y: Math.round((component.y + dy) / grid) * grid,
      },
    });
  }
  return commands;
}

const POINTER_STATIC_KEYS = {
  hoverPinConnect: "status.hoverPinConnect",
  clickPinStart: "status.clickPinStart",
  pickDifferentPort: "status.pickDifferentPort",
  commentDefault: "comment.newDefault",
  commentAdded: "status.commentAdded",
  chipSelected: "status.chipSelected",
  junctionSelected: "status.junctionSelected",
  selected: "status.selected",
  duplicated: "sel.duplicated",
  buttonDown: "status.buttonDown",
  wireDeselected: "status.wireDeselected",
  shiftDragAdd: "status.shiftDragAdd",
  dragToSelect: "status.dragToSelect",
} as const;

export type PointerDownMessagePlan =
  | { kind: "static"; i18nKey: string }
  | { kind: "fromPickTarget"; src: string }
  | { kind: "groupMove"; name: string }
  | { kind: "wiresN"; n: string };

export function pointerDownMessagePlan(key: string, value?: string): PointerDownMessagePlan {
  if (key === "fromPickTarget") return { kind: "fromPickTarget", src: value ?? "port" };
  if (key === "groupMove") return { kind: "groupMove", name: value ?? "group" };
  if (key === "wiresN") return { kind: "wiresN", n: value ?? "0" };
  const i18nKey = Object.hasOwn(POINTER_STATIC_KEYS, key)
    ? POINTER_STATIC_KEYS[key as keyof typeof POINTER_STATIC_KEYS]
    : "status.selected";
  return { kind: "static", i18nKey };
}

export type MarqueeStatusPlan =
  | { kind: "partsWiresPlus"; parts: number; wires: number }
  | { kind: "partsWires"; parts: number; wires: number }
  | { kind: "cleared" };

export function marqueeStatusPlan(
  input: Readonly<{
    additive: boolean;
    componentCount: number;
    wireCount: number;
    hitComponentCount: number;
    hitWireCount: number;
  }>,
): MarqueeStatusPlan {
  if (input.additive) {
    return input.componentCount || input.wireCount
      ? { kind: "partsWiresPlus", parts: input.componentCount, wires: input.wireCount }
      : { kind: "cleared" };
  }
  return input.hitComponentCount || input.hitWireCount
    ? { kind: "partsWires", parts: input.hitComponentCount, wires: input.hitWireCount }
    : { kind: "cleared" };
}

const CAMERA_STATUS = {
  "empty-frame": { key: "status.nothingTo", action: "status.actionFrame" },
  "empty-center": { key: "status.nothingTo", action: "status.actionCenter" },
  "framed-selection": { key: "status.framedSelection" },
  "framed-all": { key: "status.framedAll" },
  centered: { key: "status.centered" },
} as const;

export function cameraStatusPlan(kind: keyof typeof CAMERA_STATUS) {
  return CAMERA_STATUS[kind];
}
