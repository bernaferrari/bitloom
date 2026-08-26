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

export function smartSpacingGuides<T extends SelectableComponent>(
  movingIds: readonly string[],
  components: readonly T[],
  sizeOf: (component: T) => ComponentSize,
): Guide[] {
  const moving = components.filter((component) => movingIds.includes(component.id));
  const others = components.filter((component) => !movingIds.includes(component.id));
  if (moving.length !== 1 || others.length < 2) return [];
  const subject = moving[0]!;
  const size = sizeOf(subject);
  const guides: Guide[] = [];
  const byX = [...others].sort((left, right) => left.x - right.x);
  const left = byX.filter((component) => component.x + sizeOf(component).w <= subject.x + 4).at(-1);
  const right = byX.find((component) => component.x >= subject.x + size.w - 4);
  if (left && right) {
    const leftGap = subject.x - (left.x + sizeOf(left).w);
    const rightGap = right.x - (subject.x + size.w);
    if (leftGap > 0 && rightGap > 0 && Math.abs(leftGap - rightGap) <= 5) {
      const y = subject.y + size.h / 2;
      guides.push(
        { kind: "line", x1: left.x + sizeOf(left).w, y1: y, x2: subject.x, y2: y },
        { kind: "line", x1: subject.x + size.w, y1: y, x2: right.x, y2: y },
      );
    }
  }
  const byY = [...others].sort((top, bottom) => top.y - bottom.y);
  const above = byY
    .filter((component) => component.y + sizeOf(component).h <= subject.y + 4)
    .at(-1);
  const below = byY.find((component) => component.y >= subject.y + size.h - 4);
  if (above && below) {
    const topGap = subject.y - (above.y + sizeOf(above).h);
    const bottomGap = below.y - (subject.y + size.h);
    if (topGap > 0 && bottomGap > 0 && Math.abs(topGap - bottomGap) <= 5) {
      const x = subject.x + size.w / 2;
      guides.push(
        { kind: "line", x1: x, y1: above.y + sizeOf(above).h, x2: x, y2: subject.y },
        { kind: "line", x1: x, y1: subject.y + size.h, x2: x, y2: below.y },
      );
    }
  }
  return guides;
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
  const next = [...others, ...moved];
  const movedIds = moved.map(({ id }) => id);
  return {
    dx,
    dy,
    guides: [
      ...alignmentGuides(movedIds, next, sizeOf),
      ...smartSpacingGuides(movedIds, next, sizeOf),
    ].slice(0, 6),
  };
}
