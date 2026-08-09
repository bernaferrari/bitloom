/**
 * BooleanNetwork → board placement + pin-aware multi-pin auto-route + net labels.
 */
import type { BooleanNetwork } from "./implementationDepth";
import { getComponentDef } from "@signal-foundry/components";

export type PlaceOp = {
  typeId: string;
  x: number;
  y: number;
  label?: string;
};

export type WireOp = {
  points: { x: number; y: number }[];
  label?: string;
  bitWidth?: number | undefined;
};

export type ElaboratePlacement = {
  components: PlaceOp[];
  wires: WireOp[];
};

type Placed = PlaceOp & { idKey: string };

function pinWorld(
  typeId: string,
  origin: { x: number; y: number },
  pinId: string,
): { x: number; y: number } {
  const def = getComponentDef(typeId);
  const pin = def?.pins.find((p) => p.id === pinId);
  if (!pin) {
    if (pinId === "y" || pinId === "q") {
      return { x: origin.x + (def?.width ?? 40), y: origin.y + (def?.height ?? 28) / 2 };
    }
    if (pinId === "b") return { x: origin.x, y: origin.y + (def?.height ?? 40) * 0.7 };
    return { x: origin.x, y: origin.y + (def?.height ?? 28) / 2 };
  }
  return { x: origin.x + pin.offset.x, y: origin.y + pin.offset.y };
}

function hasPin(typeId: string, pinId: string): boolean {
  return !!getComponentDef(typeId)?.pins.some((p) => p.id === pinId);
}

/** Obstacle-lite orthogonal route with lane offset for multi-pin clarity. */
export function routeOrthogonal(
  from: { x: number; y: number },
  to: { x: number; y: number },
  lane = 0,
): { x: number; y: number }[] {
  if (from.x === to.x || from.y === to.y) return [from, to];
  const jog = 16 + lane * 10;
  const midX = from.x + Math.max(24, (to.x - from.x) / 2) + (lane % 2 === 0 ? jog : -jog / 2);
  return [from, { x: midX, y: from.y }, { x: midX, y: to.y }, to];
}

function outPin(typeId: string): string {
  if (hasPin(typeId, "y")) return "y";
  if (hasPin(typeId, "q")) return "q";
  return "y";
}

function inPin(typeId: string, index: number): string {
  if (index === 0 && hasPin(typeId, "a")) return "a";
  if (index === 0 && hasPin(typeId, "d")) return "d";
  if (index >= 1 && hasPin(typeId, "b")) return "b";
  if (index >= 1 && hasPin(typeId, "clk")) return "clk";
  return "a";
}

/** Layout inputs left, gates middle, outputs right + labeled wires. */
export function placementFromNetwork(
  net: BooleanNetwork,
  origin = { x: 200, y: 200 },
  opts?: { bitWidth?: number; netPrefix?: string },
): ElaboratePlacement {
  const bitWidth = opts?.bitWidth ?? 1;
  const prefix = opts?.netPrefix ?? "";
  const components: PlaceOp[] = [];
  const wires: WireOp[] = [];
  const placed = new Map<string, Placed>();
  const labelNet = (name: string) => (prefix ? `${prefix}${name}` : name);

  net.inputs.forEach((name, i) => {
    const y = origin.y + i * 88;
    const op: Placed = { idKey: `in:${name}`, typeId: "C-INPUT", x: origin.x, y, label: name };
    components.push(op);
    placed.set(name, op);
  });

  net.gates.forEach((g, i) => {
    const srcYs = g.inputs.map((inp) => placed.get(inp)?.y).filter((y): y is number => y != null);
    const y =
      srcYs.length > 0
        ? Math.round(srcYs.reduce((a, b) => a + b, 0) / srcYs.length)
        : origin.y + i * 96;
    const depth = 1 + Math.min(3, i);
    const op: Placed = {
      idKey: `g:${g.id}`,
      typeId: g.typeId,
      x: origin.x + 140 + depth * 20,
      y,
      label: g.id,
    };
    components.push(op);
    placed.set(g.id, op);
    placed.set(g.output, op);

    g.inputs.forEach((inp, pi) => {
      const src = placed.get(inp);
      if (!src) return;
      const from = pinWorld(src.typeId, src, outPin(src.typeId));
      const pin = inPin(g.typeId, pi);
      const to = pinWorld(g.typeId, op, pin);
      const w: WireOp = {
        points: routeOrthogonal(from, to, i * 2 + pi),
        label: labelNet(inp),
      };
      if (bitWidth > 1) w.bitWidth = bitWidth;
      wires.push(w);
    });
  });

  net.outputs.forEach((outName, i) => {
    const driver =
      [...net.gates].reverse().find((g) => g.output === outName) ?? net.gates[net.gates.length - 1];
    const y = origin.y + i * 88;
    const op: Placed = {
      idKey: `out:${outName}`,
      typeId: "C-OUTPUT",
      x: origin.x + 360,
      y,
      label: outName,
    };
    components.push(op);
    if (driver) {
      const src = placed.get(driver.id);
      if (src) {
        const from = pinWorld(src.typeId, src, outPin(src.typeId));
        const to = pinWorld("C-OUTPUT", op, "a");
        const w: WireOp = {
          points: routeOrthogonal(from, to, 20 + i),
          label: labelNet(outName),
        };
        if (bitWidth > 1) w.bitWidth = bitWidth;
        wires.push(w);
      }
    }
  });

  return { components, wires };
}

/** Expand a 1-bit network across Bit#(n) slices stacked vertically. */
export function placementFromVectorNetwork(
  net1: BooleanNetwork,
  width: number,
  origin = { x: 200, y: 160 },
): ElaboratePlacement {
  if (width <= 1) return placementFromNetwork(net1, origin, { bitWidth: 1 });
  const components: PlaceOp[] = [];
  const wires: WireOp[] = [];
  const sliceH = 110;
  for (let b = 0; b < width; b++) {
    const outMap = new Map<string, string>();
    net1.gates.forEach((g) => {
      outMap.set(g.output, `${g.output}_b${b}`);
    });
    const sliced: BooleanNetwork = {
      ...net1,
      id: `${net1.id}.b${b}`,
      title: `${net1.title}[${b}]`,
      inputs: net1.inputs.map((n) => `${n}${b}`),
      outputs: net1.outputs.map((n) => `${n}${b}`),
      gates: net1.gates.map((g) => ({
        ...g,
        id: `${g.id}_b${b}`,
        inputs: g.inputs.map((inp) => {
          const ii = net1.inputs.indexOf(inp);
          if (ii >= 0) return `${inp}${b}`;
          return outMap.get(inp) ?? `${inp}_b${b}`;
        }),
        output: net1.outputs.includes(g.output) ? `${g.output}${b}` : `${g.output}_b${b}`,
      })),
    };
    if (net1.expr) sliced.expr = `${net1.expr} // bit ${b}`;
    else delete sliced.expr;
    const part = placementFromNetwork(sliced, { x: origin.x, y: origin.y + b * sliceH });
    for (const w of part.wires) {
      wires.push({
        ...w,
        label: w.label ? `${String(w.label).replace(/\d+$/, "")}[${b}]` : `[${b}]`,
      });
    }
    components.push(...part.components);
  }
  return { components, wires };
}
