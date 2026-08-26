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

export function portsForComponent(
  component: LogisimComponent,
): readonly ComponentPort[] | undefined {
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
  if (typeId === "C-ODDPARITY") {
    // Logisim "Odd Parity Gate": N left-side inputs; this fixture uses two
    // (a top, b bottom) with the output on the facing edge.
    return [
      { id: "a", direction: "in", point: at(origin, { x: -UNIT, y: -10 }, facing) },
      { id: "b", direction: "in", point: at(origin, { x: -UNIT, y: 10 }, facing) },
      { id: "y", direction: "out", point: origin },
    ];
  }
  if (typeId === "C-ADDER") {
    // Geometry matched to test-vectors/logisim/fixtures/comb-adder.circ:
    // adder at (90,20); A enters at (40,10), B at (40,30), CIN at (40,50),
    // SUM exits at the origin-facing edge, COUT at (90,50).
    return [
      { id: "a", direction: "in", point: at(origin, { x: -50, y: -10 }, facing) },
      { id: "b", direction: "in", point: at(origin, { x: -50, y: 10 }, facing) },
      { id: "cin", direction: "in", point: at(origin, { x: -50, y: 30 }, facing) },
      { id: "y", direction: "out", point: origin },
      { id: "cout", direction: "out", point: at(origin, { x: 0, y: UNIT - 10 }, facing) },
    ];
  }
  if (typeId === "C-DEMUX") {
    // Geometry matched to test-vectors/logisim/fixtures/comb-demux12.circ:
    // demux at (80,20); D enters at (50,10), SEL at (50,40) — the wire
    // endpoints; Y0 exits at (110,10), Y1 at (110,30).
    return [
      { id: "d", direction: "in", point: at(origin, { x: -30, y: -10 }, facing) },
      { id: "s", direction: "in", point: at(origin, { x: -30, y: 20 }, facing) },
      { id: "y0", direction: "out", point: at(origin, { x: 30, y: -10 }, facing) },
      { id: "y1", direction: "out", point: at(origin, { x: 30, y: 10 }, facing) },
    ];
  }
  if (typeId === "C-COMPARATOR") {
    // Geometry matched to test-vectors/logisim/fixtures/comb-comparator.circ:
    // comparator at (90,20); A enters at (50,10), B at (50,30); LT/GT/EQ
    // exit at (130,20), (130,40), (130,60).
    return [
      { id: "a", direction: "in", point: at(origin, { x: -UNIT, y: -10 }, facing) },
      { id: "b", direction: "in", point: at(origin, { x: -UNIT, y: 10 }, facing) },
      { id: "lt", direction: "out", point: at(origin, { x: UNIT, y: 0 }, facing) },
      { id: "gt", direction: "out", point: at(origin, { x: UNIT, y: 20 }, facing) },
      { id: "eq", direction: "out", point: at(origin, { x: UNIT, y: UNIT }, facing) },
    ];
  }
  return undefined;
}
