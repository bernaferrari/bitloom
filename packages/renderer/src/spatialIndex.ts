import type { Camera, RenderComponent, RenderWire, Scene } from "./types";

export type WorldBounds = { x: number; y: number; width: number; height: number };

export type VisibleScene = {
  components: readonly RenderComponent[];
  wires: readonly RenderWire[];
  groups: readonly NonNullable<Scene["groups"]>[number][];
};

type EntryKind = "component" | "wire" | "group";
type Entry = { kind: EntryKind; index: number; bounds: WorldBounds };

const DEFAULT_CELL_SIZE = 256;
const MAX_CELLS_PER_ENTRY = 256;

function intersects(a: WorldBounds, b: WorldBounds): boolean {
  return (
    a.x <= b.x + b.width && a.x + a.width >= b.x && a.y <= b.y + b.height && a.y + a.height >= b.y
  );
}

function componentBounds(component: RenderComponent): WorldBounds {
  const normalized = (((component.rotation ?? 0) % 360) + 360) % 360;
  if (normalized !== 90 && normalized !== 270) {
    return { x: component.x, y: component.y, width: component.width, height: component.height };
  }
  const centerX = component.x + component.width / 2;
  const centerY = component.y + component.height / 2;
  return {
    x: centerX - component.height / 2,
    y: centerY - component.width / 2,
    width: component.height,
    height: component.width,
  };
}

function wireBounds(wire: RenderWire): WorldBounds {
  if (wire.points.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const point of wire.points) {
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

export function viewportWorldBounds(
  camera: Camera,
  viewportWidth: number,
  viewportHeight: number,
  // Rendering is synchronous with camera updates, so one component-width of
  // overscan is enough to protect labels and rotated bodies without drawing a
  // second off-screen band at the minimum zoom.
  overscanPx = 64,
): WorldBounds {
  const zoom = Math.max(camera.zoom, 0.0001);
  const overscan = overscanPx / zoom;
  return {
    x: camera.x - overscan,
    y: camera.y - overscan,
    width: viewportWidth / zoom + overscan * 2,
    height: viewportHeight / zoom + overscan * 2,
  };
}

export class SceneSpatialIndex {
  private readonly cells = new Map<string, Entry[]>();
  private readonly globalEntries: Entry[] = [];

  constructor(
    private readonly scene: Scene,
    private readonly cellSize = DEFAULT_CELL_SIZE,
  ) {
    scene.components.forEach((component, index) =>
      this.insert({ kind: "component", index, bounds: componentBounds(component) }),
    );
    scene.wires.forEach((wire, index) =>
      this.insert({ kind: "wire", index, bounds: wireBounds(wire) }),
    );
    (scene.groups ?? []).forEach((group, index) =>
      this.insert({
        kind: "group",
        index,
        bounds: { x: group.x, y: group.y, width: group.w, height: group.h },
      }),
    );
  }

  private insert(entry: Entry): void {
    const minCellX = Math.floor(entry.bounds.x / this.cellSize);
    const minCellY = Math.floor(entry.bounds.y / this.cellSize);
    const maxCellX = Math.floor((entry.bounds.x + entry.bounds.width) / this.cellSize);
    const maxCellY = Math.floor((entry.bounds.y + entry.bounds.height) / this.cellSize);
    const cellCount = (maxCellX - minCellX + 1) * (maxCellY - minCellY + 1);
    if (cellCount > MAX_CELLS_PER_ENTRY) {
      this.globalEntries.push(entry);
      return;
    }
    for (let y = minCellY; y <= maxCellY; y++) {
      for (let x = minCellX; x <= maxCellX; x++) {
        const key = `${x}:${y}`;
        const bucket = this.cells.get(key);
        if (bucket) bucket.push(entry);
        else this.cells.set(key, [entry]);
      }
    }
  }

  query(bounds: WorldBounds): VisibleScene {
    const entries = new Set<Entry>(this.globalEntries);
    const minCellX = Math.floor(bounds.x / this.cellSize);
    const minCellY = Math.floor(bounds.y / this.cellSize);
    const maxCellX = Math.floor((bounds.x + bounds.width) / this.cellSize);
    const maxCellY = Math.floor((bounds.y + bounds.height) / this.cellSize);
    for (let y = minCellY; y <= maxCellY; y++) {
      for (let x = minCellX; x <= maxCellX; x++) {
        for (const entry of this.cells.get(`${x}:${y}`) ?? []) entries.add(entry);
      }
    }

    const componentIndices: number[] = [];
    const wireIndices: number[] = [];
    const groupIndices: number[] = [];
    for (const entry of entries) {
      if (!intersects(entry.bounds, bounds)) continue;
      if (entry.kind === "component") componentIndices.push(entry.index);
      else if (entry.kind === "wire") wireIndices.push(entry.index);
      else groupIndices.push(entry.index);
    }
    componentIndices.sort((a, b) => a - b);
    wireIndices.sort((a, b) => a - b);
    groupIndices.sort((a, b) => a - b);
    return {
      components: componentIndices.map((index) => this.scene.components[index]!),
      wires: wireIndices.map((index) => this.scene.wires[index]!),
      groups: groupIndices.map((index) => this.scene.groups![index]!),
    };
  }
}
