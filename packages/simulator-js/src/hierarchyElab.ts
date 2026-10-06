import type { Gate, GateKind, Netlist } from "./engine";
import { defaultCodeBlockSource, layoutCodeBlock, parseCodeBlock } from "./codeBlock";

function defaultCodeSource(): string {
  return defaultCodeBlockSource();
}

function defaultGateDelayPs(kind: GateKind): number {
  switch (kind) {
    case "NOT":
    case "BUF":
      return 80;
    case "NAND":
    case "NOR":
    case "TRI":
      return 100;
    case "AND":
    case "OR":
    case "PULL":
      return 120;
    case "XOR":
    case "XNOR":
    case "HALFADD":
      return 160;
    case "MUX2":
    case "DEMUX12":
    case "DECODER24":
    case "ADDER":
    case "ROM4":
    case "RAM8":
      return 140;
    case "REGISTER":
    case "DFF":
    case "TFF":
    case "JKFF":
    case "LATCH":
    case "SR":
    case "COUNTER":
    case "SHIFTREG4":
      return 50;
    default:
      return 0;
  }
}

export type CircuitBodyLib = Record<
  string,
  | {
      components?: readonly {
        id: string;
        typeId: string;
        x: number;
        y: number;
        label?: string;
        variant?: string;
        refCircuitId?: string;
        code?: string;
        layerId?: string;
      }[];
      wires?: readonly {
        id: string;
        points: number[] | { x: number; y: number }[];
        start?: CircuitWireEndpoint;
        end?: CircuitWireEndpoint;
        junctionIds?: readonly string[];
        layerId?: string;
      }[];
    }
  | unknown
>;

type ElabComp = {
  id: string;
  typeId: string;
  x: number;
  y: number;
  label?: string;
  variant?: string;
  refCircuitId?: string;
  code?: string;
  layerId?: string;
};

function asCircuitBody(entry: unknown): {
  components: ElabComp[];
  wires: {
    id: string;
    points: number[] | { x: number; y: number }[];
    start?: CircuitWireEndpoint;
    end?: CircuitWireEndpoint;
    junctionIds?: readonly string[];
    layerId?: string;
  }[];
} | null {
  if (!entry || typeof entry !== "object") return null;
  const e = entry as {
    components?: ElabComp[];
    wires?: {
      id: string;
      points: number[] | { x: number; y: number }[];
      start?: CircuitWireEndpoint;
      end?: CircuitWireEndpoint;
      junctionIds?: readonly string[];
      layerId?: string;
    }[];
  };
  if (!Array.isArray(e.components)) return null;
  return {
    components: e.components as ElabComp[],
    wires: Array.isArray(e.wires)
      ? (e.wires as {
          id: string;
          points: number[] | { x: number; y: number }[];
          start?: CircuitWireEndpoint;
          end?: CircuitWireEndpoint;
          junctionIds?: readonly string[];
          layerId?: string;
        }[])
      : [],
  };
}

/** Match packages/components layoutSubcircuitBox + portsFromCircuitComponents pin ids. */
function subcircuitPorts(components: readonly ElabComp[]): {
  id: string;
  name: string;
  dir: "in" | "out";
  ox: number;
  oy: number;
  childCompId: string;
  childPin: string;
}[] {
  const ios = components.filter((c) => c.typeId === "C-INPUT" || c.typeId === "C-OUTPUT");
  const left = ios.filter((c) => c.typeId === "C-INPUT");
  const right = ios.filter((c) => c.typeId === "C-OUTPUT");
  const rows = Math.max(left.length, right.length, 1);
  const height = Math.max(80, 28 + rows * 22);
  const width = Math.max(120, 96);
  const out: {
    id: string;
    name: string;
    dir: "in" | "out";
    ox: number;
    oy: number;
    childCompId: string;
    childPin: string;
  }[] = [];
  left.forEach((c, i) => {
    const name = c.label || "IN";
    const id = name.toLowerCase();
    out.push({
      id,
      name,
      dir: "in",
      ox: 0,
      oy: 20 + i * ((height - 40) / Math.max(1, left.length - 1 || 1)),
      childCompId: c.id,
      childPin: "y",
    });
  });
  right.forEach((c, i) => {
    const name = c.label || "OUT";
    const id = name.toLowerCase();
    out.push({
      id,
      name,
      dir: "out",
      ox: width,
      oy: 20 + i * ((height - 40) / Math.max(1, right.length - 1 || 1)),
      childCompId: c.id,
      childPin: "a",
    });
  });
  return out;
}

type ElabResult = Netlist & {
  /** Maps local `${compId}.${pin}` (no prefix) → canonical node after UF. */
  aliases?: Record<string, string>;
  connectivityMode?: "explicit" | "legacy-geometry" | "mixed";
};

type CircuitWireEndpoint = Readonly<{
  componentId: string;
  pinId: string;
  role?: "source" | "target" | "inout";
}>;

export function netlistFromCircuit(
  components: readonly {
    id: string;
    typeId: string;
    x: number;
    y: number;
    label?: string;
    variant?: string;
    refCircuitId?: string;
    code?: string;
    layerId?: string;
  }[],
  wires: readonly {
    id: string;
    points: number[] | { x: number; y: number }[];
    start?: CircuitWireEndpoint;
    end?: CircuitWireEndpoint;
    junctionIds?: readonly string[];
    layerId?: string;
  }[],
  lib?: CircuitBodyLib | Record<string, unknown>,
  opts?: { prefix?: string; stack?: string[]; nested?: boolean },
): ElabResult {
  const prefix = opts?.prefix ?? "";
  const stack = opts?.stack ?? [];
  const nested = opts?.nested === true;
  const pid = (id: string) => (prefix ? `${prefix}${id}` : id);

  const gates: Gate[] = [];
  const pinPos: { node: string; x: number; y: number; dir: "in" | "out"; compId: string }[] = [];
  const ties: [string, string][] = [];

  const normPts = (points: number[] | { x: number; y: number }[] | undefined): number[] => {
    if (!points || !points.length) return [];
    if (typeof points[0] === "number") return points as number[];
    const out: number[] = [];
    for (const p of points as { x: number; y: number }[]) {
      if (p && typeof p.x === "number" && typeof p.y === "number") out.push(p.x, p.y);
    }
    return out;
  };

  const pinLayout: Record<
    string,
    { w: number; h: number; pins: { id: string; dir: "in" | "out"; ox: number; oy: number }[] }
  > = {
    "C-INPUT": { w: 28, h: 28, pins: [{ id: "y", dir: "out", ox: 28, oy: 14 }] },
    "C-OUTPUT": { w: 28, h: 28, pins: [{ id: "a", dir: "in", ox: 0, oy: 14 }] },
    "C-NOT": {
      w: 40,
      h: 28,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 14 },
        { id: "y", dir: "out", ox: 40, oy: 14 },
      ],
    },
    "C-AND": {
      w: 48,
      h: 40,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 12 },
        { id: "b", dir: "in", ox: 0, oy: 28 },
        { id: "y", dir: "out", ox: 48, oy: 20 },
      ],
    },
    "C-OR": {
      w: 48,
      h: 40,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 12 },
        { id: "b", dir: "in", ox: 0, oy: 28 },
        { id: "y", dir: "out", ox: 48, oy: 20 },
      ],
    },
    "C-XOR": {
      w: 48,
      h: 40,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 12 },
        { id: "b", dir: "in", ox: 0, oy: 28 },
        { id: "y", dir: "out", ox: 48, oy: 20 },
      ],
    },
    "C-XNOR": {
      w: 48,
      h: 40,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 12 },
        { id: "b", dir: "in", ox: 0, oy: 28 },
        { id: "y", dir: "out", ox: 48, oy: 20 },
      ],
    },
    "C-MUX2": {
      w: 52,
      h: 44,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 10 },
        { id: "b", dir: "in", ox: 0, oy: 22 },
        { id: "s", dir: "in", ox: 0, oy: 34 },
        { id: "y", dir: "out", ox: 52, oy: 22 },
      ],
    },
    "C-NAND": {
      w: 48,
      h: 40,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 12 },
        { id: "b", dir: "in", ox: 0, oy: 28 },
        { id: "y", dir: "out", ox: 48, oy: 20 },
      ],
    },
    "C-NOR": {
      w: 48,
      h: 40,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 12 },
        { id: "b", dir: "in", ox: 0, oy: 28 },
        { id: "y", dir: "out", ox: 48, oy: 20 },
      ],
    },
    "C-LED": { w: 28, h: 28, pins: [{ id: "a", dir: "in", ox: 0, oy: 14 }] },
    "C-SPEAKER": { w: 36, h: 36, pins: [{ id: "a", dir: "in", ox: 0, oy: 18 }] },
    "C-PIXEL": { w: 32, h: 32, pins: [{ id: "a", dir: "in", ox: 0, oy: 16 }] },
    "C-VIA": { w: 24, h: 24, pins: [{ id: "a", dir: "in", ox: 12, oy: 12 }] },
    "C-PROBE": { w: 36, h: 28, pins: [{ id: "a", dir: "in", ox: 0, oy: 14 }] },
    "C-HEXDIG": {
      w: 40,
      h: 44,
      pins: [
        { id: "d3", dir: "in", ox: 0, oy: 8 },
        { id: "d2", dir: "in", ox: 0, oy: 18 },
        { id: "d1", dir: "in", ox: 0, oy: 28 },
        { id: "d0", dir: "in", ox: 0, oy: 38 },
      ],
    },
    "C-SEVEN_SEG": {
      w: 44,
      h: 56,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 6 },
        { id: "b", dir: "in", ox: 0, oy: 14 },
        { id: "c", dir: "in", ox: 0, oy: 22 },
        { id: "d", dir: "in", ox: 0, oy: 30 },
        { id: "e", dir: "in", ox: 0, oy: 38 },
        { id: "f", dir: "in", ox: 0, oy: 46 },
        { id: "g", dir: "in", ox: 0, oy: 54 },
      ],
    },
    "C-BITBAR": {
      w: 72,
      h: 28,
      pins: [
        { id: "b3", dir: "in", ox: 0, oy: 7 },
        { id: "b2", dir: "in", ox: 0, oy: 13 },
        { id: "b1", dir: "in", ox: 0, oy: 19 },
        { id: "b0", dir: "in", ox: 0, oy: 25 },
      ],
    },
    "C-SCOPE": { w: 80, h: 40, pins: [{ id: "a", dir: "in", ox: 0, oy: 20 }] },
    "C-ASSERT": { w: 48, h: 32, pins: [{ id: "a", dir: "in", ox: 0, oy: 16 }] },
    "C-LABEL": { w: 72, h: 32, pins: [{ id: "a", dir: "in", ox: 0, oy: 16 }] },
    "C-CLOCK": { w: 36, h: 36, pins: [{ id: "y", dir: "out", ox: 36, oy: 18 }] },
    "C-REGISTER": {
      w: 56,
      h: 40,
      pins: [
        { id: "d", dir: "in", ox: 0, oy: 12 },
        { id: "clk", dir: "in", ox: 0, oy: 28 },
        { id: "q", dir: "out", ox: 56, oy: 20 },
      ],
    },
    "C-BUF": {
      w: 40,
      h: 28,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 14 },
        { id: "y", dir: "out", ox: 40, oy: 14 },
      ],
    },
    "C-TRI": {
      w: 48,
      h: 40,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 12 },
        { id: "en", dir: "in", ox: 0, oy: 28 },
        { id: "y", dir: "out", ox: 48, oy: 20 },
      ],
    },
    "C-PULL": { w: 36, h: 28, pins: [{ id: "y", dir: "out", ox: 36, oy: 14 }] },
    "C-DEMUX12": {
      w: 56,
      h: 44,
      pins: [
        { id: "d", dir: "in", ox: 0, oy: 14 },
        { id: "s", dir: "in", ox: 0, oy: 30 },
        { id: "y0", dir: "out", ox: 56, oy: 14 },
        { id: "y1", dir: "out", ox: 56, oy: 30 },
      ],
    },
    "C-DEMUX": {
      w: 60,
      h: 44,
      pins: [
        { id: "d", dir: "in", ox: 0, oy: 14 },
        { id: "s", dir: "in", ox: 0, oy: 30 },
        { id: "y0", dir: "out", ox: 60, oy: 14 },
        { id: "y1", dir: "out", ox: 60, oy: 30 },
      ],
    },
    "C-COMPARATOR": {
      w: 64,
      h: 52,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 12 },
        { id: "b", dir: "in", ox: 0, oy: 32 },
        // Pin order matches the fixture output pin layout: LT, GT, EQ.
        { id: "lt", dir: "out", ox: 64, oy: 10 },
        { id: "gt", dir: "out", ox: 64, oy: 26 },
        { id: "eq", dir: "out", ox: 64, oy: 42 },
      ],
    },
    "C-DECODER24": {
      w: 64,
      h: 56,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 16 },
        { id: "b", dir: "in", ox: 0, oy: 40 },
        { id: "y0", dir: "out", ox: 64, oy: 10 },
        { id: "y1", dir: "out", ox: 64, oy: 22 },
        { id: "y2", dir: "out", ox: 64, oy: 34 },
        { id: "y3", dir: "out", ox: 64, oy: 46 },
      ],
    },
    "C-HALFADD": {
      w: 56,
      h: 44,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 12 },
        { id: "b", dir: "in", ox: 0, oy: 32 },
        { id: "s", dir: "out", ox: 56, oy: 12 },
        { id: "c", dir: "out", ox: 56, oy: 32 },
      ],
    },
    "C-ADDER": {
      w: 64,
      h: 52,
      pins: [
        { id: "a", dir: "in", ox: 0, oy: 10 },
        { id: "b", dir: "in", ox: 0, oy: 26 },
        { id: "cin", dir: "in", ox: 0, oy: 42 },
        { id: "s", dir: "out", ox: 64, oy: 18 },
        { id: "cout", dir: "out", ox: 64, oy: 36 },
      ],
    },
    "C-DFF": {
      w: 56,
      h: 40,
      pins: [
        { id: "d", dir: "in", ox: 0, oy: 12 },
        { id: "clk", dir: "in", ox: 0, oy: 28 },
        { id: "q", dir: "out", ox: 56, oy: 20 },
      ],
    },
    "C-TFF": {
      w: 56,
      h: 40,
      pins: [
        { id: "t", dir: "in", ox: 0, oy: 12 },
        { id: "clk", dir: "in", ox: 0, oy: 28 },
        { id: "q", dir: "out", ox: 56, oy: 20 },
      ],
    },
    "C-JKFF": {
      w: 60,
      h: 48,
      pins: [
        { id: "j", dir: "in", ox: 0, oy: 12 },
        { id: "k", dir: "in", ox: 0, oy: 24 },
        { id: "clk", dir: "in", ox: 0, oy: 36 },
        { id: "q", dir: "out", ox: 60, oy: 24 },
      ],
    },
    "C-LATCH": {
      w: 56,
      h: 40,
      pins: [
        { id: "d", dir: "in", ox: 0, oy: 12 },
        { id: "en", dir: "in", ox: 0, oy: 28 },
        { id: "q", dir: "out", ox: 56, oy: 20 },
      ],
    },
    "C-SR": {
      w: 56,
      h: 40,
      pins: [
        { id: "s", dir: "in", ox: 0, oy: 12 },
        { id: "r", dir: "in", ox: 0, oy: 28 },
        { id: "q", dir: "out", ox: 56, oy: 20 },
      ],
    },
    "C-COUNTER": {
      w: 60,
      h: 48,
      pins: [
        { id: "clk", dir: "in", ox: 0, oy: 12 },
        { id: "rst", dir: "in", ox: 0, oy: 28 },
        { id: "q0", dir: "out", ox: 60, oy: 14 },
        { id: "q1", dir: "out", ox: 60, oy: 36 },
      ],
    },
    "C-SHIFTREG4": {
      w: 60,
      h: 56,
      pins: [
        { id: "sin", dir: "in", ox: 0, oy: 12 },
        { id: "clk", dir: "in", ox: 0, oy: 32 },
        { id: "q0", dir: "out", ox: 60, oy: 10 },
        { id: "q1", dir: "out", ox: 60, oy: 22 },
        { id: "q2", dir: "out", ox: 60, oy: 34 },
        { id: "q3", dir: "out", ox: 60, oy: 46 },
      ],
    },
    "C-ROM4": {
      w: 56,
      h: 44,
      pins: [
        { id: "a1", dir: "in", ox: 0, oy: 12 },
        { id: "a0", dir: "in", ox: 0, oy: 32 },
        { id: "y", dir: "out", ox: 56, oy: 22 },
      ],
    },
    "C-RAM8": {
      w: 72,
      h: 56,
      pins: [
        { id: "a2", dir: "in", ox: 0, oy: 10 },
        { id: "a1", dir: "in", ox: 0, oy: 20 },
        { id: "a0", dir: "in", ox: 0, oy: 30 },
        { id: "we", dir: "in", ox: 0, oy: 40 },
        { id: "d", dir: "in", ox: 0, oy: 50 },
        { id: "q", dir: "out", ox: 72, oy: 28 },
      ],
    },
  };

  for (const c of components) {
    const cid = pid(c.id);

    if (c.typeId === "C-SUBCIRCUIT" && c.refCircuitId) {
      const ref = c.refCircuitId;
      if (stack.includes(ref)) continue;
      const body = asCircuitBody(lib?.[ref]);
      if (!body || !body.components.length) continue;
      const ports = subcircuitPorts(body.components);
      for (const p of ports) {
        const node = `${cid}.${p.id}`;
        pinPos.push({
          node,
          x: c.x + p.ox,
          y: c.y + p.oy,
          dir: p.dir,
          compId: cid,
        });
      }
      const childNl = netlistFromCircuit(body.components, body.wires, lib, {
        prefix: `${cid}/`,
        stack: [...stack, ref],
        nested: true,
      }) as ElabResult;
      gates.push(...childNl.gates);
      for (const p of ports) {
        const parentNode = `${cid}.${p.id}`;
        const localKey = `${p.childCompId}.${p.childPin}`;
        const childNode = childNl.aliases?.[localKey] ?? `${cid}/${p.childCompId}.${p.childPin}`;
        ties.push([parentNode, childNode]);
      }
      continue;
    }

    if (c.typeId === "C-CODE") {
      const model = parseCodeBlock(c.code ?? defaultCodeSource());
      const box = layoutCodeBlock(model);
      const inNames = model.inputs.map((p) => p.name);
      const outNames = model.outputs.map((p) => p.name);
      const inNodes = model.inputs.map((p) => `${cid}.${p.id}`);
      const outNodes = model.outputs.map((p) => `${cid}.${p.id}`);
      for (const pin of box.pins) {
        pinPos.push({
          node: `${cid}.${pin.id}`,
          x: c.x + pin.offset.x,
          y: c.y + pin.offset.y,
          dir: pin.direction === "out" ? "out" : "in",
          compId: cid,
        });
      }
      gates.push({
        id: cid,
        kind: "CODE",
        inputs: inNodes,
        output: outNodes[0]!,
        outputs: outNodes,
        code: model.body,
        inNames,
        outNames,
      });
      continue;
    }

    const layout = pinLayout[c.typeId];
    if (!layout) continue;
    const inNodes: string[] = [];
    let outNode = "";
    for (const p of layout.pins) {
      const node = `${cid}.${p.id}`;
      pinPos.push({ node, x: c.x + p.ox, y: c.y + p.oy, dir: p.dir, compId: cid });
      if (p.dir === "in") inNodes.push(node);
      else outNode = node;
    }
    if (c.typeId === "C-INPUT") {
      if (!nested) {
        gates.push({ id: cid, kind: "INPUT", inputs: [], output: outNode, drive: "0" });
      }
    } else if (c.typeId === "C-OUTPUT") {
      if (!nested) {
        gates.push({ id: cid, kind: "OUTPUT", inputs: inNodes, output: inNodes[0] ?? `${cid}.a` });
      }
    } else if (c.typeId === "C-NOT") {
      gates.push({
        id: cid,
        kind: "NOT",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("NOT"),
      });
    } else if (c.typeId === "C-AND") {
      gates.push({
        id: cid,
        kind: "AND",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("AND"),
      });
    } else if (c.typeId === "C-OR") {
      gates.push({
        id: cid,
        kind: "OR",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("OR"),
      });
    } else if (c.typeId === "C-XOR") {
      gates.push({
        id: cid,
        kind: "XOR",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("XOR"),
      });
    } else if (c.typeId === "C-XNOR") {
      gates.push({
        id: cid,
        kind: "XNOR",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("XNOR"),
      });
    } else if (c.typeId === "C-MUX2") {
      gates.push({
        id: cid,
        kind: "MUX2",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("MUX2"),
      });
    } else if (c.typeId === "C-NAND") {
      gates.push({
        id: cid,
        kind: "NAND",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("NAND"),
      });
    } else if (c.typeId === "C-NOR") {
      gates.push({
        id: cid,
        kind: "NOR",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("NOR"),
      });
    } else if (c.typeId === "C-LED" || c.typeId === "C-SPEAKER" || c.typeId === "C-PIXEL") {
      gates.push({ id: cid, kind: "LED", inputs: inNodes, output: inNodes[0] ?? `${cid}.a` });
    } else if (c.typeId === "C-VIA") {
      gates.push({ id: cid, kind: "VIA", inputs: inNodes, output: inNodes[0] ?? `${cid}.a` });
    } else if (c.typeId === "C-PROBE") {
      gates.push({ id: cid, kind: "PROBE", inputs: inNodes, output: inNodes[0] ?? `${cid}.a` });
    } else if (c.typeId === "C-HEXDIG") {
      gates.push({ id: cid, kind: "HEXDIG", inputs: inNodes, output: inNodes[0] ?? `${cid}.d0` });
    } else if (c.typeId === "C-SEVEN_SEG") {
      gates.push({ id: cid, kind: "SEVENSEG", inputs: inNodes, output: inNodes[0] ?? `${cid}.a` });
    } else if (c.typeId === "C-BITBAR") {
      gates.push({ id: cid, kind: "BITBAR", inputs: inNodes, output: inNodes[0] ?? `${cid}.b0` });
    } else if (c.typeId === "C-SCOPE") {
      gates.push({ id: cid, kind: "SCOPE", inputs: inNodes, output: inNodes[0] ?? `${cid}.a` });
    } else if (c.typeId === "C-ASSERT") {
      gates.push({ id: cid, kind: "ASSERT", inputs: inNodes, output: inNodes[0] ?? `${cid}.a` });
    } else if (c.typeId === "C-LABEL") {
      gates.push({ id: cid, kind: "LABEL", inputs: inNodes, output: inNodes[0] ?? `${cid}.a` });
    } else if (c.typeId === "C-CLOCK") {
      gates.push({ id: cid, kind: "CLOCK", inputs: [], output: outNode, drive: "0" });
    } else if (c.typeId === "C-REGISTER" || c.typeId === "C-DFF") {
      gates.push({
        id: cid,
        kind: c.typeId === "C-DFF" ? "DFF" : "REGISTER",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs(c.typeId === "C-DFF" ? "DFF" : "REGISTER"),
      });
    } else if (c.typeId === "C-BUF") {
      gates.push({
        id: cid,
        kind: "BUF",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("BUF"),
      });
    } else if (c.typeId === "C-TRI") {
      gates.push({
        id: cid,
        kind: "TRI",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("TRI"),
      });
    } else if (c.typeId === "C-PULL") {
      const drive = String((c as { label?: string }).label || "up")
        .toLowerCase()
        .includes("down")
        ? ("0" as const)
        : ("1" as const);
      gates.push({
        id: cid,
        kind: "PULL",
        inputs: [],
        output: outNode,
        drive,
        delayPs: defaultGateDelayPs("PULL"),
      });
    } else if (c.typeId === "C-TFF") {
      gates.push({
        id: cid,
        kind: "TFF",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("TFF"),
      });
    } else if (c.typeId === "C-JKFF") {
      gates.push({
        id: cid,
        kind: "JKFF",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("JKFF"),
      });
    } else if (c.typeId === "C-LATCH") {
      gates.push({
        id: cid,
        kind: "LATCH",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("LATCH"),
      });
    } else if (c.typeId === "C-SR") {
      gates.push({
        id: cid,
        kind: "SR",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("SR"),
      });
    } else if (c.typeId === "C-ROM4") {
      const code = String(
        (c as { label?: string; code?: string }).code || (c as { label?: string }).label || "1010",
      );
      gates.push({
        id: cid,
        kind: "ROM4",
        inputs: inNodes,
        output: outNode,
        code: /^[01]{4}$/.test(code) ? code : "1010",
        delayPs: defaultGateDelayPs("ROM4"),
      });
    } else if (c.typeId === "C-RAM8") {
      const code = String((c as { code?: string }).code ?? "");
      gates.push({
        id: cid,
        kind: "RAM8",
        inputs: inNodes,
        output: outNode,
        code: /^[01]{8}$/.test(code) ? code : "00000000",
        delayPs: defaultGateDelayPs("RAM8"),
      });
    } else if (
      c.typeId === "C-DEMUX12" ||
      c.typeId === "C-DECODER24" ||
      c.typeId === "C-HALFADD" ||
      c.typeId === "C-ADDER" ||
      c.typeId === "C-DEMUX" ||
      c.typeId === "C-COMPARATOR" ||
      c.typeId === "C-COUNTER" ||
      c.typeId === "C-SHIFTREG4"
    ) {
      const kind =
        c.typeId === "C-DEMUX12"
          ? "DEMUX12"
          : c.typeId === "C-DECODER24"
            ? "DECODER24"
            : c.typeId === "C-HALFADD"
              ? "HALFADD"
              : c.typeId === "C-ADDER"
                ? "ADDER"
                : c.typeId === "C-DEMUX"
                  ? "DEMUX"
                  : c.typeId === "C-COUNTER"
                    ? "COUNTER"
                    : c.typeId === "C-SHIFTREG4"
                      ? "SHIFTREG4"
                      : "COMPARATOR";
      const outNodes = layout.pins.filter((p) => p.dir === "out").map((p) => `${cid}.${p.id}`);
      gates.push({
        id: cid,
        kind,
        inputs: inNodes,
        output: outNodes[0] ?? outNode,
        outputs: outNodes,
        delayPs: defaultGateDelayPs(kind),
      });
    } else if (c.typeId === "C-ODDPARITY") {
      gates.push({
        id: cid,
        kind: "ODDPARITY",
        inputs: inNodes,
        output: outNode,
        delayPs: defaultGateDelayPs("ODDPARITY"),
      });
    }
  }

  const parent = new Map<string, string>();
  const find = (a: string): string => {
    let x = a;
    while (parent.get(x) && parent.get(x) !== x) x = parent.get(x)!;
    return x;
  };
  const union = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };
  for (const p of pinPos) parent.set(p.node, p.node);
  for (const g of gates) {
    for (const n of [...g.inputs, g.output, ...(g.outputs ?? [])]) {
      parent.set(n, parent.get(n) ?? n);
    }
  }
  for (const [a, b] of ties) {
    parent.set(a, parent.get(a) ?? a);
    parent.set(b, parent.get(b) ?? b);
    union(a, b);
  }

  const viaNodes = new Set(
    components.filter((c) => c.typeId === "C-VIA").map((c) => `${pid(c.id)}.a`),
  );
  const layerByComponent = new Map(
    components.map((component) => [pid(component.id), component.layerId ?? "L0"]),
  );
  const hit = (x: number, y: number, layerId: string): string | null => {
    let best: string | null = null;
    let bestScore = 16;
    for (const p of pinPos) {
      if (!viaNodes.has(p.node) && layerByComponent.get(p.compId) !== layerId) continue;
      const d = Math.hypot(p.x - x, p.y - y);
      const score = viaNodes.has(p.node) ? d - 2 : d;
      if (score < bestScore) {
        bestScore = score;
        best = p.node;
      }
    }
    return best;
  };

  let explicitWireCount = 0;
  let legacyWireCount = 0;
  const wireNodes = new Map<string, string>();
  for (const w of wires) {
    const wireNode = `@wire:${pid(w.id)}`;
    parent.set(wireNode, wireNode);
    wireNodes.set(w.id, wireNode);
    const explicit = [w.start, w.end].filter(
      (endpoint): endpoint is CircuitWireEndpoint => !!endpoint,
    );
    if (explicit.length > 0) {
      explicitWireCount += 1;
      const nodes = explicit
        .map((endpoint) => `${pid(endpoint.componentId)}.${endpoint.pinId}`)
        .filter((node) => parent.has(node));
      if (nodes[0]) {
        union(nodes[0], wireNode);
        for (const node of nodes.slice(1)) union(nodes[0], node);
      }
      continue;
    }
    legacyWireCount += 1;
    const pts = normPts(w.points as never);
    if (pts.length < 4) continue;
    const x0 = pts[0]!;
    const y0 = pts[1]!;
    const x1 = pts[pts.length - 2]!;
    const y1 = pts[pts.length - 1]!;
    const a = hit(x0, y0, w.layerId ?? "L0");
    const b = hit(x1, y1, w.layerId ?? "L0");
    if (a) union(a, wireNode);
    if (a && b) union(a, b);
    if (b && !a) union(b, wireNode);
  }

  // Every persisted wire has an identity, even when it has no component endpoint.
  // This lets junction chains conduct through free-ended segments without
  // treating any geometric crossing as an electrical connection.
  const junctionGroups = new Map<string, string[]>();
  for (const wire of wires) {
    for (const junctionId of wire.junctionIds ?? []) {
      const members = junctionGroups.get(junctionId) ?? [];
      members.push(wire.id);
      junctionGroups.set(junctionId, members);
    }
  }
  for (const members of junctionGroups.values()) {
    const anchors = members.flatMap((wireId) => wireNodes.get(wireId) ?? []);
    for (let index = 1; index < anchors.length; index += 1) union(anchors[0]!, anchors[index]!);
  }

  const rename = (n: string) => find(n);
  for (const g of gates) {
    g.inputs = g.inputs.map(rename);
    g.output = rename(g.output);
    if (g.outputs) g.outputs = g.outputs.map(rename);
  }
  const nodeList = [
    ...new Set(gates.flatMap((g) => [...g.inputs, g.output, ...(g.outputs ?? [])])),
  ];

  const aliases: Record<string, string> = {};
  for (const c of components) {
    if (c.typeId === "C-INPUT") {
      const local = `${c.id}.y`;
      aliases[local] = find(pid(c.id) + ".y");
    } else if (c.typeId === "C-OUTPUT") {
      const local = `${c.id}.a`;
      aliases[local] = find(pid(c.id) + ".a");
    }
  }

  if (nested) {
    return {
      gates,
      nodes: nodeList,
      aliases,
      connectivityMode:
        explicitWireCount > 0 && legacyWireCount > 0
          ? "mixed"
          : explicitWireCount > 0
            ? "explicit"
            : "legacy-geometry",
    };
  }
  return {
    gates,
    nodes: nodeList,
    connectivityMode:
      explicitWireCount > 0 && legacyWireCount > 0
        ? "mixed"
        : explicitWireCount > 0
          ? "explicit"
          : "legacy-geometry",
  };
}
