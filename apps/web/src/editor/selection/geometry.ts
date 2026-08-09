export type EditorPoint = Readonly<{ x: number; y: number }>;

export type SelectableComponent = Readonly<{
  id: string;
  x: number;
  y: number;
}>;

export type SelectableWire = Readonly<{
  id: string;
  points: readonly number[];
}>;

export type ComponentSize = Readonly<{ w: number; h: number }>;
export type SelectionBounds = Readonly<{ x: number; y: number; w: number; h: number }>;

export function selectionBoundsOf<T extends SelectableComponent>(
  ids: readonly string[],
  components: readonly T[],
  sizeOf: (component: T) => ComponentSize,
): SelectionBounds | null {
  if (ids.length === 0) return null;

  const byId = new Map(components.map((component) => [component.id, component]));
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const id of ids) {
    const component = byId.get(id);
    if (!component) continue;
    const { w, h } = sizeOf(component);
    minX = Math.min(minX, component.x);
    minY = Math.min(minY, component.y);
    maxX = Math.max(maxX, component.x + w);
    maxY = Math.max(maxY, component.y + h);
  }

  if (!Number.isFinite(minX)) return null;
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

export function componentIdsInRect<T extends SelectableComponent>(
  start: EditorPoint,
  end: EditorPoint,
  components: readonly T[],
  sizeOf: (component: T) => ComponentSize,
): string[] {
  const minX = Math.min(start.x, end.x);
  const maxX = Math.max(start.x, end.x);
  const minY = Math.min(start.y, end.y);
  const maxY = Math.max(start.y, end.y);

  return components
    .filter((component) => {
      const { w, h } = sizeOf(component);
      const centerX = component.x + w / 2;
      const centerY = component.y + h / 2;
      return centerX >= minX && centerX <= maxX && centerY >= minY && centerY <= maxY;
    })
    .map((component) => component.id);
}

export function wireIdsInRect(
  start: EditorPoint,
  end: EditorPoint,
  wires: readonly SelectableWire[],
): string[] {
  const minX = Math.min(start.x, end.x);
  const maxX = Math.max(start.x, end.x);
  const minY = Math.min(start.y, end.y);
  const maxY = Math.max(start.y, end.y);

  return wires
    .filter((wire) => {
      for (let index = 0; index + 1 < wire.points.length; index += 2) {
        const x = wire.points[index];
        const y = wire.points[index + 1];
        if (x !== undefined && y !== undefined && x >= minX && x <= maxX && y >= minY && y <= maxY) {
          return true;
        }
      }
      return false;
    })
    .map((wire) => wire.id);
}
