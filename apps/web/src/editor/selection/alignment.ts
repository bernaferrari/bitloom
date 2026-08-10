import type { Guide } from "@signal-foundry/renderer";
import type { ComponentSize, EditorPoint, SelectableComponent } from "./geometry";

export function alignmentGuides<T extends SelectableComponent>(
  movingIds: readonly string[],
  components: readonly T[],
  sizeOf: (component: T) => ComponentSize,
): Guide[] {
  const others = components.filter((component) => !movingIds.includes(component.id));
  if (!others.length || !movingIds.length) return [];
  const moving = components.filter((component) => movingIds.includes(component.id));
  const targets = { vertical: [] as number[], horizontal: [] as number[] };
  for (const component of others) {
    const { w, h } = sizeOf(component);
    targets.vertical.push(component.x, component.x + w / 2, component.x + w);
    targets.horizontal.push(component.y, component.y + h / 2, component.y + h);
  }
  const guides: Guide[] = [];
  const usedVertical = new Set<number>();
  const usedHorizontal = new Set<number>();
  for (const component of moving) {
    const { w, h } = sizeOf(component);
    for (const x of [component.x, component.x + w / 2, component.x + w]) {
      for (const target of targets.vertical) {
        if (Math.abs(x - target) <= 4 && !usedVertical.has(target)) {
          usedVertical.add(target);
          guides.push({ kind: "x", value: target });
        }
      }
    }
    for (const y of [component.y, component.y + h / 2, component.y + h]) {
      for (const target of targets.horizontal) {
        if (Math.abs(y - target) <= 4 && !usedHorizontal.has(target)) {
          usedHorizontal.add(target);
          guides.push({ kind: "y", value: target });
        }
      }
    }
  }
  return guides.slice(0, 6);
}

export function snapMoveToAlignment<T extends SelectableComponent>(
  ids: readonly string[],
  starts: Readonly<Record<string, EditorPoint>>,
  origin: EditorPoint,
  world: EditorPoint,
  components: readonly T[],
  sizeOf: (component: T) => ComponentSize,
): { dx: number; dy: number; guides: Guide[] } {
  let dx = world.x - origin.x;
  let dy = world.y - origin.y;
  const others = components.filter((component) => !ids.includes(component.id));
  const vertical = others.flatMap((component) => {
    const { w } = sizeOf(component);
    return [component.x, component.x + w / 2, component.x + w];
  });
  const horizontal = others.flatMap((component) => {
    const { h } = sizeOf(component);
    return [component.y, component.y + h / 2, component.y + h];
  });
  const threshold = 5;
  let xAdjustment = 0;
  let yAdjustment = 0;
  let closestX = threshold + 1;
  let closestY = threshold + 1;
  for (const id of ids) {
    const start = starts[id];
    const component = components.find((entry) => entry.id === id);
    if (!start || !component) continue;
    const { w, h } = sizeOf(component);
    for (const edge of [start.x + dx, start.x + dx + w / 2, start.x + dx + w]) {
      for (const target of vertical) {
        const delta = target - edge;
        if (Math.abs(delta) < closestX) {
          closestX = Math.abs(delta);
          xAdjustment = delta;
        }
      }
    }
    for (const edge of [start.y + dy, start.y + dy + h / 2, start.y + dy + h]) {
      for (const target of horizontal) {
        const delta = target - edge;
        if (Math.abs(delta) < closestY) {
          closestY = Math.abs(delta);
          yAdjustment = delta;
        }
      }
    }
  }
  if (closestX <= threshold) dx += xAdjustment;
  if (closestY <= threshold) dy += yAdjustment;
  const moved = components
    .filter((component) => ids.includes(component.id))
    .map((component) => ({
      ...component,
      x: (starts[component.id]?.x ?? component.x) + dx,
      y: (starts[component.id]?.y ?? component.y) + dy,
    }));
  return {
    dx,
    dy,
    guides: alignmentGuides(
      moved.map(({ id }) => id),
      [...others, ...moved],
      sizeOf,
    ).slice(0, 4),
  };
}
