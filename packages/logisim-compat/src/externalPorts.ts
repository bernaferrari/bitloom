import type { LogisimComponent } from "./model";
import type { ComponentPort } from "./ports";

/** External-format anchors, independently measured against the pinned 4.1.0 JAR.
 * Kept separate from the old scalar fixture geometry in ports.ts.
 * Undefined means this appearance has not yet been established, never a guess.
 */
export function externalPortsForComponent(
  component: LogisimComponent,
): readonly ComponentPort[] | undefined {
  const origin = component.location;
  if (!origin) return undefined;
  const type = component.mapping.typeId;
  const facing = component.facing ?? "east";
  if (!["east", "south", "west", "north"].includes(facing)) return undefined;
  const at = (x: number, y: number) => {
    const offset =
      facing === "south"
        ? { x: -y, y: x }
        : facing === "west"
          ? { x: -x, y: -y }
          : facing === "north"
            ? { x: y, y: -x }
            : { x, y };
    return { x: origin.x + offset.x, y: origin.y + offset.y };
  };
  const port = (id: string, direction: "in" | "out", x: number, y: number): ComponentPort => ({
    id,
    direction,
    point: at(x, y),
  });
  if (type === "C-INPUT") return [port("y", "out", 0, 0)];
  if (type === "C-OUTPUT" || type === "C-LED" || type === "C-PROBE") return [port("a", "in", 0, 0)];
  if (type === "C-BUF") {
    if (component.attributes.size !== undefined) return undefined;
    return [port("y", "out", 0, 0), port("a", "in", -20, 0)];
  }
  if (type === "C-NOT") {
    const size = Number(component.attributes.size ?? 30);
    if (size !== 20 && size !== 30) return undefined;
    return [port("y", "out", 0, 0), port("a", "in", -size, 0)];
  }
  if (!["C-AND", "C-OR", "C-XOR", "C-NAND", "C-NOR", "C-XNOR"].includes(type ?? ""))
    return undefined;
  if (Number(component.attributes.inputs ?? 2) !== 2) return undefined;
  if (
    Object.entries(component.attributes).some(
      ([key, value]) => /^negate\d+$/.test(key) && value !== "false",
    )
  )
    return undefined;
  const size = Number(component.attributes.size ?? 50);
  if (![30, 50, 70].includes(size)) return undefined;
  const parityOffset = type === "C-XOR" || type === "C-XNOR" ? 10 : 0;
  const inversionOffset = type === "C-NAND" || type === "C-NOR" || type === "C-XNOR" ? 10 : 0;
  const depth = size + parityOffset + inversionOffset;
  // Logisim numbers the inputs top-to-bottom or left-to-right even after rotation.
  const spacing = (size === 30 ? 10 : 20) * (facing === "south" || facing === "west" ? -1 : 1);
  return [
    port("y", "out", 0, 0),
    port("a", "in", -depth, -spacing),
    port("b", "in", -depth, spacing),
  ];
}
