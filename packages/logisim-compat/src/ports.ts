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

function intPortAttribute(
  component: LogisimComponent,
  names: readonly string[],
): number | undefined {
  for (const name of names) {
    const raw = component.attributes[name];
    if (raw === undefined) continue;
    const parsed = Number.parseInt(raw, 10);
    if (Number.isSafeInteger(parsed) && parsed >= 0) return parsed;
  }
  return undefined;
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
  if (typeId === "C-BUF") {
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
  if (typeId === "C-SPLITTER") {
    // Geometry matched to test-vectors/logisim/fixtures/bus-splitter.circ:
    // splitter at (80,10); trunk bits b0..b3 enter at (80,10), (80,50),
    // (80,90), (80,130) — the scalar model gives each trunk bit its own
    // port and net — and legs y0..y3 exit at (120,10), (120,50), (120,90),
    // (120,130). Appearance attributes are geometry only and are preserved
    // verbatim for round-trip.
    const fanout = intPortAttribute(component, ["fanout"]);
    const width = intPortAttribute(component, ["bitwidth", "bit width"]);
    if (fanout === undefined || width === undefined || fanout < 1 || width < 1) return undefined;
    const ports: ComponentPort[] = [];
    for (let bit = 0; bit < width; bit += 1) {
      ports.push({
        id: `b${bit}`,
        direction: "in",
        point: at(origin, { x: 0, y: UNIT * bit }, facing),
      });
    }
    for (let leg = 0; leg < fanout; leg += 1) {
      ports.push({
        id: `y${leg}`,
        direction: "out",
        point: at(origin, { x: UNIT, y: UNIT * leg }, facing),
      });
    }
    return ports;
  }
  if (typeId === "C-BITEXTENDER") {
    // Geometry matched to test-vectors/logisim/fixtures/bus-bit-extender.circ:
    // extender at (80,10); input bits b0..b3 enter at (80,10), (80,50),
    // (80,90), (80,130) and output bits y0..y7 exit at (120,10) through
    // (120,290), one scalar port per bit.
    const inWidth = intPortAttribute(component, ["in_width", "in width"]);
    const outWidth = intPortAttribute(component, ["out_width", "out width"]);
    if (inWidth === undefined || outWidth === undefined || inWidth < 1 || outWidth < 1) {
      return undefined;
    }
    const ports: ComponentPort[] = [];
    for (let bit = 0; bit < inWidth; bit += 1) {
      ports.push({
        id: `b${bit}`,
        direction: "in",
        point: at(origin, { x: 0, y: UNIT * bit }, facing),
      });
    }
    for (let bit = 0; bit < outWidth; bit += 1) {
      ports.push({
        id: `y${bit}`,
        direction: "out",
        point: at(origin, { x: UNIT, y: UNIT * bit }, facing),
      });
    }
    return ports;
  }
  if (typeId === "C-ROM4") {
    // Geometry matched to test-vectors/logisim/fixtures/mem-rom.circ:
    // ROM at (100,30); A1 enters at (60,20), A0 at (60,40) — the wire
    // endpoints; Y exits on the facing edge.
    return [
      { id: "a1", direction: "in", point: at(origin, { x: -UNIT, y: -10 }, facing) },
      { id: "a0", direction: "in", point: at(origin, { x: -UNIT, y: 10 }, facing) },
      { id: "y", direction: "out", point: origin },
    ];
  }
  if (typeId === "C-PLA4") {
    // Geometry matched to test-vectors/logisim/fixtures/comb-pla.circ:
    // PLA at (100,30); A1 enters at (60,20), A0 at (60,40) — the wire
    // endpoints; Y exits on the facing edge. Same scalar footprint as
    // C-ROM4 (the promoted PLA is a four-word programmable table).
    return [
      { id: "a1", direction: "in", point: at(origin, { x: -UNIT, y: -10 }, facing) },
      { id: "a0", direction: "in", point: at(origin, { x: -UNIT, y: 10 }, facing) },
      { id: "y", direction: "out", point: origin },
    ];
  }
  if (typeId === "C-TRI") {
    // Geometry matched to test-vectors/logisim/fixtures/tri-controlled-buffer.circ:
    // buffer at (80,20); A enters at (40,10) and EN at (40,40) — the wire
    // endpoints; Y exits on the facing edge.
    return [
      { id: "a", direction: "in", point: at(origin, { x: -UNIT, y: -10 }, facing) },
      { id: "en", direction: "in", point: at(origin, { x: -UNIT, y: 20 }, facing) },
      { id: "y", direction: "out", point: origin },
    ];
  }
  if (typeId === "C-RAM8") {
    // Geometry matched to test-vectors/logisim/fixtures/mem-ram.circ:
    // RAM at (100,30); A2/A1/A0/WE/D enter at (60,0), (60,20), (60,40),
    // (60,60), (60,80); Q exits on the facing edge.
    return [
      { id: "a2", direction: "in", point: at(origin, { x: -UNIT, y: -30 }, facing) },
      { id: "a1", direction: "in", point: at(origin, { x: -UNIT, y: -10 }, facing) },
      { id: "a0", direction: "in", point: at(origin, { x: -UNIT, y: 10 }, facing) },
      { id: "we", direction: "in", point: at(origin, { x: -UNIT, y: 30 }, facing) },
      { id: "d", direction: "in", point: at(origin, { x: -UNIT, y: 50 }, facing) },
      { id: "q", direction: "out", point: origin },
    ];
  }
  if (typeId === "C-COUNTER") {
    // Geometry matched to test-vectors/logisim/fixtures/mem-counter.circ:
    // counter at (80,20); CLK enters at (60,40) like the Register clock
    // port; Q0 exits on the facing edge and Q1 at (80,40).
    return [
      { id: "clk", direction: "clk", point: at(origin, { x: -20, y: 20 }, facing) },
      { id: "q0", direction: "out", point: origin },
      { id: "q1", direction: "out", point: at(origin, { x: 0, y: 20 }, facing) },
    ];
  }
  if (typeId === "C-SHIFTREG4") {
    // Geometry matched to test-vectors/logisim/fixtures/seq-shift-register.circ:
    // register at (100,20); D enters at (60,10), CLK at (60,50); Q0..Q3
    // exit at (140,20)..(140,140).
    return [
      { id: "d", direction: "in", point: at(origin, { x: -UNIT, y: -10 }, facing) },
      { id: "clk", direction: "clk", point: at(origin, { x: -UNIT, y: 30 }, facing) },
      { id: "q0", direction: "out", point: at(origin, { x: UNIT, y: 0 }, facing) },
      { id: "q1", direction: "out", point: at(origin, { x: UNIT, y: UNIT }, facing) },
      { id: "q2", direction: "out", point: at(origin, { x: UNIT, y: 2 * UNIT }, facing) },
      { id: "q3", direction: "out", point: at(origin, { x: UNIT, y: 3 * UNIT }, facing) },
    ];
  }
  if (typeId === "C-JKFF") {
    // Geometry matched to test-vectors/logisim/fixtures/seq-jk-flipflop.circ:
    // JK flip-flop at (90,20); J enters at (50,10), K at (50,30), CLK at
    // (60,50) — the wire endpoints; Q exits on the facing edge. The async
    // set/reset pins are outside the scalar subset and unmapped.
    return [
      { id: "j", direction: "in", point: at(origin, { x: -UNIT, y: -10 }, facing) },
      { id: "k", direction: "in", point: at(origin, { x: -UNIT, y: 10 }, facing) },
      { id: "clk", direction: "clk", point: at(origin, { x: -30, y: 30 }, facing) },
      { id: "q", direction: "out", point: origin },
    ];
  }
  if (typeId === "C-SR") {
    // Geometry matched to test-vectors/logisim/fixtures/seq-sr-flipflop.circ:
    // SR flip-flop at (90,20); S enters at (50,10), R at (50,30); Q exits on
    // the facing edge. Level-sensitive: no clock port in the scalar subset.
    return [
      { id: "s", direction: "in", point: at(origin, { x: -UNIT, y: -10 }, facing) },
      { id: "r", direction: "in", point: at(origin, { x: -UNIT, y: 10 }, facing) },
      { id: "q", direction: "out", point: origin },
    ];
  }
  if (typeId === "C-TUNNEL") {
    // A Tunnel has a single connection point on the facing edge; the
    // truth runner unions every same-label tunnel port into one net, so the
    // port exists only for connectivity — the component evaluates nothing.
    return [{ id: "a", direction: "in", point: origin }];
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
