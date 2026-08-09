import {
  addWire,
  placeComponent,
  type CircuitBinding,
  type YComponent,
} from "@signal-foundry/collab";
import { layoutSubcircuitBox, portsFromCircuitComponents } from "@signal-foundry/components";
import type { Point } from "@signal-foundry/core";

export type ChildPart = {
  id: string;
  typeId: string;
  x: number;
  y: number;
  label?: string | undefined;
};

/**
 * After folding I/O into a module, re-create labeled parent ports and
 * auto-wire them to the subcircuit box so the machine stays runnable.
 */
export function promoteFoldPorts(
  binding: CircuitBinding,
  subId: string,
  origin: Point,
  childComponents: ChildPart[],
  opts?: { gap?: number },
): { portIds: string[]; wireCount: number } {
  const gap = opts?.gap ?? 72;
  const ports = portsFromCircuitComponents(
    childComponents.map((part) => ({
      typeId: part.typeId,
      ...(part.label !== undefined ? { label: part.label } : {}),
    })),
  );
  if (!ports.length) return { portIds: [], wireCount: 0 };
  const box = layoutSubcircuitBox(ports);
  const portIds: string[] = [];
  let wireCount = 0;

  for (const p of box.pins) {
    const isIn = p.direction === "in";
    const typeId = isIn ? "C-INPUT" : "C-OUTPUT";
    // Parent I/O pin local offset: INPUT out at (28,14), OUTPUT in at (0,14)
    const pinLocal = isIn ? { x: 28, y: 14 } : { x: 0, y: 14 };
    const worldPin = {
      x: origin.x + p.offset.x,
      y: origin.y + p.offset.y,
    };
    const placeAt = {
      x: isIn ? worldPin.x - gap - pinLocal.x : worldPin.x + gap - pinLocal.x,
      y: worldPin.y - pinLocal.y,
    };
    const id = placeComponent(binding, typeId, placeAt, {
      label: p.name,
    }) as string;
    portIds.push(id as string);
    const ioPin = {
      x: placeAt.x + pinLocal.x,
      y: placeAt.y + pinLocal.y,
    };
    addWire(binding, [ioPin, worldPin]);
    wireCount += 1;
  }

  void subId;
  return { portIds, wireCount };
}

/** True when the folded selection included at least one I/O port. */
export function childHasIoPorts(childComponents: readonly { typeId: string }[]): boolean {
  return childComponents.some((c) => c.typeId === "C-INPUT" || c.typeId === "C-OUTPUT");
}
