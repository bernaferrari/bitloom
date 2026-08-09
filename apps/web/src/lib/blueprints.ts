import type { YComponent, YWire } from "@signal-foundry/collab";

export type Blueprint = {
  id: string;
  name: string;
  createdAt: string;
  components: {
    typeId: string;
    x: number;
    y: number;
    label?: string | undefined;
    variant?: string | undefined;
    rotation?: number;
  }[];
  wires: { points: number[] }[];
};

const KEY = "circuit-studio.blueprints.v1";

function readAll(): Blueprint[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Blueprint[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(list: Blueprint[]) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function listBlueprints(): Blueprint[] {
  return readAll().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function saveBlueprint(bp: Blueprint): void {
  const all = readAll().filter((x) => x.id !== bp.id);
  all.unshift(bp);
  writeAll(all);
}

export function deleteBlueprint(id: string): void {
  writeAll(readAll().filter((x) => x.id !== id));
}

export function createBlueprintFromSelection(
  name: string,
  components: YComponent[],
  wires: YWire[],
  selectedIds: string[],
): Blueprint | null {
  const selected = components.filter((c) => selectedIds.includes(c.id as string));
  if (!selected.length) return null;

  const minX = Math.min(...selected.map((c) => c.x));
  const minY = Math.min(...selected.map((c) => c.y));
  const idSet = new Set(selected.map((c) => c.id as string));

  // keep wires whose endpoints fall near selected component boxes
  const keptWires = wires.filter((w) => {
    const pts = w.points;
    if (pts.length < 4) return false;
    const endpoints = [
      { x: pts[0]!, y: pts[1]! },
      { x: pts[pts.length - 2]!, y: pts[pts.length - 1]! },
    ];
    return endpoints.every((p) =>
      selected.some((c) => p.x >= c.x - 8 && p.x <= c.x + 64 && p.y >= c.y - 8 && p.y <= c.y + 56),
    );
  });

  const bp: Blueprint = {
    id: `bp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim() || "Blueprint",
    createdAt: new Date().toISOString(),
    components: selected.map((c) => {
      const item: Blueprint["components"][number] = {
        typeId: c.typeId,
        x: c.x - minX,
        y: c.y - minY,
      };
      if (c.label !== undefined) item.label = c.label;
      if (c.variant !== undefined) item.variant = c.variant;
      if (c.rotation !== undefined) item.rotation = c.rotation;
      return item;
    }),
    wires: keptWires.map((w) => ({
      points: w.points.map((v, i) => (i % 2 === 0 ? v - minX : v - minY)),
    })),
  };
  // silence unused in tree-shake edge
  void idSet;
  saveBlueprint(bp);
  return bp;
}
