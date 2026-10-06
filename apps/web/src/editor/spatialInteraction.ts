export type SpatialMode = "2.5d" | "3d";
export type SpatialPoint = Readonly<{ x: number; y: number }>;
export type SpatialMotion = Readonly<{
  kind: "orbit" | "pan";
  dx: number;
  dy: number;
  zoom?: number;
}>;
type Contact = {
  point: SpatialPoint;
  start: SpatialPoint;
  button: number;
  dragged: boolean;
};

function pair(points: readonly SpatialPoint[]) {
  const a = points[0]!;
  const b = points[1]!;
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2,
    distance: Math.hypot(a.x - b.x, a.y - b.y) };
}

/** Camera gestures never create a document command or turn a pinch into a click. */
export function createSpatialGesture() {
  const contacts = new Map<number, Contact>();
  return {
    ids: () => [...contacts.keys()],
    clear: () => contacts.clear(),
    begin(id: number, point: SpatialPoint, _pointerType: string, button: number) {
      contacts.set(id, { point, start: point, button, dragged: false });
      if (contacts.size > 1) for (const contact of contacts.values()) contact.dragged = true;
    },
    move(id: number, point: SpatialPoint, mode: SpatialMode, shift: boolean): SpatialMotion | null {
      const contact = contacts.get(id);
      if (!contact) return null;
      const before = [...contacts.values()].slice(0, 2).map((contact) => contact.point);
      const previous = contact.point;
      contact.point = point;
      if (contacts.size > 1) {
        const first = pair(before);
        const next = pair([...contacts.values()].slice(0, 2).map((contact) => contact.point));
        return { kind: "pan", dx: next.x - first.x, dy: next.y - first.y,
          zoom: first.distance > 1 && next.distance > 1 ? next.distance / first.distance : 1 };
      }
      if (!contact.dragged && Math.hypot(point.x - contact.start.x, point.y - contact.start.y) < 5)
        return null;
      const origin = contact.dragged ? previous : contact.start;
      contact.dragged = true;
      return { kind: mode === "3d" && !shift && contact.button === 0 ? "orbit" : "pan",
        dx: point.x - origin.x, dy: point.y - origin.y };
    },
    end(id: number): SpatialPoint | null {
      const contact = contacts.get(id);
      contacts.delete(id);
      return contact && !contact.dragged && contact.button === 0 && !contacts.size
        ? contact.point : null;
    },
    cancel: (id: number) => contacts.delete(id),
  };
}

export type SpatialKeyAction =
  | SpatialMotion
  | Readonly<{ kind: "zoom"; factor: number }>
  | Readonly<{ kind: "fit" | "reset" | "escape" | "inspect" | "toggle" }>;

export function spatialKeyAction(
  key: string,
  mode: SpatialMode,
  shift: boolean,
  primaryModifier = false,
): SpatialKeyAction | null {
  if (primaryModifier) return null;
  const normalized = key.toLowerCase();
  if (normalized === "escape") return { kind: "escape" };
  if (normalized === "f" || normalized === "home") return { kind: "fit" };
  if (normalized === "r") return { kind: "reset" };
  if (normalized === "enter") return { kind: "inspect" };
  if (normalized === " ") return { kind: "toggle" };
  if (normalized === "+" || normalized === "=") return { kind: "zoom", factor: 1.15 };
  if (normalized === "-" || normalized === "_") return { kind: "zoom", factor: 1 / 1.15 };
  const direction: Record<string, SpatialPoint> = {
    arrowleft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
    arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 },
    arrowup: { x: 0, y: -1 }, w: { x: 0, y: -1 },
    arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
  };
  const delta = direction[normalized];
  return delta ? { kind: mode === "3d" && !shift ? "orbit" : "pan",
    dx: delta.x * 24, dy: delta.y * 24 } : null;
}

export function spatialWheelFactor(delta: number, deltaMode: number): number {
  if (Number.isNaN(delta)) return 1;
  const pixels = delta * (deltaMode === 1 ? 16 : deltaMode === 2 ? 600 : 1);
  return Math.exp(-Math.max(-600, Math.min(600, pixels)) * 0.0015);
}
