import type { LogisimComponent, LogisimPoint } from "./model";

export type PortDirection = "in" | "out" | "clk";

export type ComponentPort = Readonly<{
  id: string;
  direction: PortDirection;
  point: LogisimPoint;
}>;

const UNIT = 40;

function facingDelta(facing: string | undefined): LogisimPoint {
  switch ((facing ?? "east").toLowerCase()) {
    case "north":
      return { x: 0, y: -1 };
    case "south":
      return { x: 0, y: 1 };
    case "west":
      return { x: -1, y: 0 };
    default:
      return { x: 1, y: 0 };
  }
}

function rotate(point: LogisimPoint, facing: string | undefined): LogisimPoint {
  const delta = facingDelta(facing);
  return {
    x: point.x * delta.x - point.y * delta.y,
    y: point.x * delta.y + point.y * delta.x,
  };
}

function at(origin: LogisimPoint, offset: LogisimPoint, facing: string | undefined): LogisimPoint {
  const rotated = rotate(offset, facing);
  return { x: origin.x + rotated.x, y: origin.y + rotated.y };
}

export function portsForComponent(component: LogisimComponent): readonly ComponentPort[] | undefined {
  const origin = component.location;
  const typeId = component.mapping.typeId;
  if (!origin || !typeId) return undefined;
  const facing = component.facing;
  if (typeId === "C-INPUT" || typeId === "C-CLOCK") {
    return [{ id: "y", direction: "out", point: origin }];
  }
  if (typeId === "C-OUTPUT" || typeId === "C-LED" || typeId === "C-PROBE") {
    return [{ id: "a", direction: "in", point: origin }];
  }
  if (typeId === "C-NOT") {
    return [
      { id: "a", direction: "in", point: at(origin, { x: -UNIT, y: 0 }, facing) },
      { id: "y", direction: "out", point: origin },
    ];
  }
  if (
    typeId === "C-AND" ||
    typeId === "C-OR" ||
    typeId === "C-XOR" ||
    typeId === "C-NAND" ||
    typeId === "C-NOR" ||
    typeId === "C-XNOR"
  ) {
    return [
      { id: "a", direction: "in", point: at(origin, { x: -UNIT, y: -10 }, facing) },
      { id: "b", direction: "in", point: at(origin, { x: -UNIT, y: 10 }, facing) },
      { id: "y", direction: "out", point: origin },
    ];
  }
  if (typeId === "C-REGISTER") {
    return [
      { id: "d", direction: "in", point: at(origin, { x: -UNIT, y: 0 }, facing) },
      { id: "clk", direction: "clk", point: at(origin, { x: -20, y: 20 }, facing) },
      { id: "q", direction: "out", point: origin },
    ];
  }
  return undefined;
}
