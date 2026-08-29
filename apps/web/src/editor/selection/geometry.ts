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

  // Diagnostic navigation and keyboard framing usually target one or two
  // objects in a large document. Avoid allocating an index for that hot path;
  // reserve the map for broad selection framing where it amortizes the lookup.
  const selected =
    ids.length <= 8
      ? ids
          .map((id) => components.find((component) => component.id === id))
          .filter((component): component is T => !!component)
      : null;
  const byId = selected ? null : new Map(components.map((component) => [component.id, component]));
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const component of selected ??
    ids.map((id) => byId!.get(id)).filter((entry): entry is T => !!entry)) {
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
      let previous: EditorPoint | undefined;
      for (let index = 0; index + 1 < wire.points.length; index += 2) {
        const x = wire.points[index];
        const y = wire.points[index + 1];
        if (x === undefined || y === undefined || !Number.isFinite(x) || !Number.isFinite(y)) {
          previous = undefined;
          continue;
        }
        const point = { x, y };
        if (pointInRect(point, minX, minY, maxX, maxY)) {
          return true;
        }
        if (previous && segmentIntersectsRect(previous, point, minX, minY, maxX, maxY)) return true;
        previous = point;
      }
      return false;
    })
    .map((wire) => wire.id);
}

function pointInRect(
  point: EditorPoint,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
): boolean {
  return point.x >= minX && point.x <= maxX && point.y >= minY && point.y <= maxY;
}

function segmentIntersectsRect(
  start: EditorPoint,
  end: EditorPoint,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
): boolean {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const p = [-dx, dx, -dy, dy];
  const q = [start.x - minX, maxX - start.x, start.y - minY, maxY - start.y];
  let entry = 0;
  let exit = 1;

  for (let index = 0; index < p.length; index += 1) {
    const edge = p[index]!;
    const distance = q[index]!;
    if (edge === 0) {
      if (distance < 0) return false;
      continue;
    }
    const ratio = distance / edge;
    if (edge < 0) entry = Math.max(entry, ratio);
    else exit = Math.min(exit, ratio);
    if (entry > exit) return false;
  }
  return true;
}
