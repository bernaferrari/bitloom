import type { ComponentDef, PinDef } from "./types";
import { P0_CATALOG, getComponentDef, listPalette } from "./catalog";

export function listPaletteAll(): ComponentDef[] {
  return [...listPalette()];
}

/** Variants share geometry for P0; reserved for future multi-shape parts. */
export function getVariant(
  defOrTypeId: ComponentDef | string,
  _variant?: string,
): ComponentDef | undefined {
  if (typeof defOrTypeId === "string") return getComponentDef(defOrTypeId);
  return defOrTypeId;
}

export type SubcircuitPortIn = {
  id?: string;
  name: string;
  /** Prefer direction; side kept for older callers. */
  direction?: "in" | "out" | "inout";
  side?: "left" | "right" | "in" | "out";
};

/**
 * Layout a hierarchical module box.
 * Returns PinDef-compatible `pins` (id, name, direction, offset) plus size.
 */
export function layoutSubcircuitBox(
  ports: SubcircuitPortIn[],
  opts?: { minW?: number; minH?: number },
) {
  const isIn = (p: SubcircuitPortIn) => {
    if (p.direction === "out") return false;
    if (p.direction === "in" || p.direction === "inout") return true;
    if (p.side === "right" || p.side === "out") return false;
    return true; // default left/in
  };
  const left = ports.filter(isIn);
  const right = ports.filter((p) => !isIn(p));
  const rows = Math.max(left.length, right.length, 1);
  const height = Math.max(opts?.minH ?? 80, 28 + rows * 22);
  const width = Math.max(opts?.minW ?? 120, 96);
  const pins: PinDef[] = [];
  left.forEach((p, i) => {
    const id = (p.id || p.name || `in${i}`).toLowerCase();
    pins.push({
      id,
      name: p.name || id,
      direction: "in",
      offset: {
        x: 0,
        y: 20 + i * ((height - 40) / Math.max(1, left.length - 1 || 1)),
      },
    });
  });
  right.forEach((p, i) => {
    const id = (p.id || p.name || `out${i}`).toLowerCase();
    pins.push({
      id,
      name: p.name || id,
      direction: "out",
      offset: {
        x: width,
        y: 20 + i * ((height - 40) / Math.max(1, right.length - 1 || 1)),
      },
    });
  });
  // Back-compat alias used by older call sites
  const placed = pins.map((p) => ({
    name: p.name,
    x: p.offset.x,
    y: p.offset.y,
    dir: p.direction === "out" ? ("out" as const) : ("in" as const),
    id: p.id,
  }));
  return { width, height, pins, ports: placed };
}

export function portsFromCircuitComponents(
  components: { typeId: string; label?: string }[],
): PinDef[] {
  return components
    .filter((c) => c.typeId === "C-INPUT" || c.typeId === "C-OUTPUT")
    .map((c, i) => {
      const isIn = c.typeId === "C-INPUT";
      const name = c.label || (isIn ? "IN" : "OUT");
      return {
        id: name.toLowerCase(),
        name,
        direction: isIn ? ("in" as const) : ("out" as const),
        offset: { x: isIn ? 0 : 120, y: 20 + i * 18 },
      };
    });
}

export { P0_CATALOG };
