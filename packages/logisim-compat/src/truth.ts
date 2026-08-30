import type { LogisimTruthVector, LogicLevel } from "./corpus";
import {
  parseRom4Contents,
  type LogisimCircuit,
  type LogisimComponent,
  type LogisimPoint,
  type LogisimProject,
} from "./model";
import { portsForComponent, type ComponentPort } from "./ports";

export type TruthRun = Readonly<{ ok: true }> | Readonly<{ ok: false; reason: string }>;

type Placed = Readonly<{
  component: LogisimComponent;
  ports: readonly ComponentPort[];
}>;

function pointKey(point: LogisimPoint): string {
  return `${point.x},${point.y}`;
}

function not1(value: LogicLevel): LogicLevel {
  if (value === "0") return "1";
  if (value === "1") return "0";
  return "X";
}

function and2(a: LogicLevel, b: LogicLevel): LogicLevel {
  if (a === "0" || b === "0") return "0";
  if (a === "1" && b === "1") return "1";
  return "X";
}

function or2(a: LogicLevel, b: LogicLevel): LogicLevel {
  if (a === "1" || b === "1") return "1";
  if (a === "0" && b === "0") return "0";
  return "X";
}

function xor2(a: LogicLevel, b: LogicLevel): LogicLevel {
  if ((a === "0" && b === "0") || (a === "1" && b === "1")) return "0";
  if ((a === "0" && b === "1") || (a === "1" && b === "0")) return "1";
  return "X";
}

function gateOutput(typeId: string, inputs: readonly LogicLevel[]): LogicLevel {
  const a = inputs[0] ?? "X";
  const b = inputs[1] ?? "X";
  if (typeId === "C-BUF") return a;
  if (typeId === "C-NOT") return not1(a);
  if (typeId === "C-AND") return and2(a, b);
  if (typeId === "C-OR") return or2(a, b);
  if (typeId === "C-XOR") return xor2(a, b);
  if (typeId === "C-NAND") return not1(and2(a, b));
  if (typeId === "C-NOR") return not1(or2(a, b));
  if (typeId === "C-XNOR") return not1(xor2(a, b));
  return "X";
}

/// Four-state full-adder bit. Clean-room semantics (IEEE-1364 style):
/// sum = a XOR b XOR cin; cout = majority(a,b,cin). AND/OR dominance means
/// a controlling 0 (AND) or 1 (OR) resolves the carry even if another
/// operand is X/Z; otherwise any unknown propagates to X.
function fullAdder(
  a: LogicLevel,
  b: LogicLevel,
  cin: LogicLevel,
): { sum: LogicLevel; cout: LogicLevel } {
  return {
    sum: xor2(xor2(a, b), cin),
    cout: or2(and2(a, b), or2(and2(a, cin), and2(b, cin))),
  };
}

/// Four-state N-input odd parity: result is 1 when an odd number of inputs
/// is 1, 0 when an even number is 1 (Z counts as neither); any X input makes
/// the parity undecidable, so the output is X.
function oddParity(inputs: readonly LogicLevel[]): LogicLevel {
  if (inputs.some((value) => value === "X" || value === "Z")) return "X";
  const ones = inputs.filter((value) => value === "1").length;
  return ones % 2 === 1 ? "1" : "0";
}

function mainCircuit(project: LogisimProject): LogisimCircuit | undefined {
  return project.circuits.find((circuit) => circuit.name === project.mainCircuit);
}

function place(circuit: LogisimCircuit): Placed[] | string {
  const placed: Placed[] = [];
  for (const component of circuit.components) {
    if (component.mapping.classification === "unsupported") {
      return `unsupported ${component.name}`;
    }
    if (component.subcircuitRef) return `hierarchy ${component.subcircuitRef} is not flattened`;
    const ports = portsForComponent(component);
    if (!ports) return `no ports for ${component.name}`;
    placed.push({ component, ports });
  }
  return placed;
}

function netMap(circuit: LogisimCircuit, placed: readonly Placed[]): Map<string, string> {
  const parent = new Map<string, string>();
  function find(id: string): string {
    const current = parent.get(id) ?? id;
    if (current === id) return id;
    const root = find(current);
    parent.set(id, root);
    return root;
  }
  function union(left: string, right: string): void {
    const leftRoot = find(left);
    const rightRoot = find(right);
    if (leftRoot !== rightRoot) parent.set(rightRoot, leftRoot);
  }
  for (const item of placed) {
    for (const port of item.ports) {
      const key = `port:${item.component.id}:${port.id}`;
      parent.set(key, key);
      const point = `pt:${pointKey(port.point)}`;
      if (!parent.has(point)) parent.set(point, point);
      union(key, point);
    }
  }
  // Tunnel aliasing: every same-label tunnel port joins one net (parse
  // already gated each label group on width agreement). A tunnel evaluates
  // nothing itself — the union is the entire semantic.
  const tunnelAnchors = new Map<string, string>();
  for (const item of placed) {
    if (item.component.mapping.typeId !== "C-TUNNEL") continue;
    const label = item.component.label ?? "";
    for (const port of item.ports) {
      const key = `port:${item.component.id}:${port.id}`;
      const anchor = tunnelAnchors.get(label);
      if (anchor === undefined) tunnelAnchors.set(label, key);
      else union(anchor, key);
    }
  }
  for (const wire of circuit.wires) {
    if (!wire.from || !wire.to) continue;
    const from = `pt:${pointKey(wire.from)}`;
    const to = `pt:${pointKey(wire.to)}`;
    if (!parent.has(from)) parent.set(from, from);
    if (!parent.has(to)) parent.set(to, to);
    union(from, to);
  }
  const nets = new Map<string, string>();
  for (const item of placed) {
    for (const port of item.ports) {
      nets.set(`${item.component.id}:${port.id}`, find(`port:${item.component.id}:${port.id}`));
    }
  }
  return nets;
}

function portNet(
  nets: Map<string, string>,
  component: LogisimComponent,
  portId: string,
): string | undefined {
  return nets.get(`${component.id}:${portId}`);
}

function intAttribute(component: LogisimComponent, names: readonly string[]): number | undefined {
  for (const name of names) {
    const raw = component.attributes[name];
    if (raw === undefined) continue;
    const parsed = Number.parseInt(raw, 10);
    if (Number.isSafeInteger(parsed) && parsed >= 0) return parsed;
  }
  return undefined;
}

type EvalState = Readonly<{
  placed: readonly Placed[];
  nets: Map<string, string>;
  registers: Map<string, LogicLevel>;
  clocks: Map<string, LogicLevel>;
  /** Multi-bit state per component id: RAM8 cells (8), COUNTER count
   * ([q0, q1]), SHIFTREG4 bits ([q0, q1, q2, q3]). */
  memories: Map<string, LogicLevel[]>;
}>;

function evaluateStep(
  state: EvalState,
  inputs: Readonly<Record<string, LogicLevel>>,
): Map<string, LogicLevel> {
  const { placed, nets, registers, clocks } = state;
  const values = new Map<string, LogicLevel>();
  for (const item of placed) {
    const label = item.component.label;
    const typeId = item.component.mapping.typeId;
    if ((typeId === "C-INPUT" || typeId === "C-CLOCK") && label && label in inputs) {
      const net = portNet(nets, item.component, "y");
      if (net) values.set(net, inputs[label]!);
    }
    if (typeId === "C-REGISTER" || typeId === "C-JKFF" || typeId === "C-SR") {
      const net = portNet(nets, item.component, "q");
      if (net) values.set(net, registers.get(item.component.id) ?? "0");
    }
    if (typeId === "C-COUNTER" || typeId === "C-SHIFTREG4") {
      const bits = state.memories.get(item.component.id) ?? [];
      const portIds = typeId === "C-COUNTER" ? ["q0", "q1"] : ["q0", "q1", "q2", "q3"];
      portIds.forEach((portId, i) => {
        const net = portNet(nets, item.component, portId);
        if (net) values.set(net, bits[i] ?? "0");
      });
    }
  }

  for (let pass = 0; pass < 32; pass += 1) {
    let changed = false;
    for (const item of placed) {
      const typeId = item.component.mapping.typeId;
      if (
        !typeId ||
        typeId === "C-INPUT" ||
        typeId === "C-CLOCK" ||
        typeId === "C-REGISTER" ||
        typeId === "C-JKFF" ||
        typeId === "C-SR"
      )
        continue;
      if (
        typeId === "C-COUNTER" ||
        typeId === "C-SHIFTREG4" ||
        typeId === "C-TUNNEL" ||
        typeId === "C-OUTPUT" ||
        typeId === "C-LED" ||
        typeId === "C-PROBE"
      )
        continue;
      const inputValues = item.ports
        .filter((port) => port.direction === "in")
        .map((port) => values.get(portNet(nets, item.component, port.id) ?? "") ?? "X");
      // Multi-output components write several nets and are handled below;
      // they have no single "y" output net.
      const multiOut =
        typeId === "C-ADDER" ||
        typeId === "C-DEMUX" ||
        typeId === "C-COMPARATOR" ||
        typeId === "C-SPLITTER" ||
        typeId === "C-BITEXTENDER";
      const outNet = portNet(nets, item.component, typeId === "C-RAM8" ? "q" : "y");
      if (!multiOut && !outNet) continue;
      if (typeId === "C-ROM4" || typeId === "C-PLA4") {
        // Ports: a1, a0 in; y out. Both kinds are four-word tables: ROM4
        // reads its programmed contents, and the scalar PLA subset (exactly
        // two input bits, one output bit) has the identical lookup contract —
        // the programmed table IS the PLA's semantics there. Word i of the
        // simple 4-entry list (absent → 1010 default) drives y for address i.
        // Four-state rule: any X/Z address bit → X (the word cannot be
        // named).
        const read = (portId: string): LogicLevel =>
          values.get(portNet(nets, item.component, portId) ?? "") ?? "X";
        const a1 = read("a1");
        const a0 = read("a0");
        const contents = parseRom4Contents(item.component.attributes["contents"]) ?? "1010";
        let next: LogicLevel;
        if ((a1 !== "0" && a1 !== "1") || (a0 !== "0" && a0 !== "1")) {
          next = "X";
        } else {
          const index = (a1 === "1" ? 2 : 0) + (a0 === "1" ? 1 : 0);
          next = contents[index] as LogicLevel;
        }
        if (outNet !== undefined && values.get(outNet) !== next) {
          values.set(outNet, next);
          changed = true;
        }
        continue;
      }
      if (typeId === "C-RAM8") {
        // Ports: a2, a1, a0, we, d in; q out. State is the 8-cell store in
        // state.memories. Four-state rules: X/Z address or WE → X out, no
        // write; WE=1 with X/Z data poisons the addressed cell (reads X
        // until overwritten with a known value).
        const read = (portId: string): LogicLevel =>
          values.get(portNet(nets, item.component, portId) ?? "") ?? "X";
        const address = [read("a2"), read("a1"), read("a0")];
        const we = read("we");
        const d = read("d");
        const cells = state.memories.get(item.component.id) ?? Array<LogicLevel>(8).fill("0");
        state.memories.set(item.component.id, cells);
        let next: LogicLevel;
        if (address.some((bit) => bit !== "0" && bit !== "1") || (we !== "0" && we !== "1")) {
          next = "X";
        } else {
          const index =
            (address[0] === "1" ? 4 : 0) +
            (address[1] === "1" ? 2 : 0) +
            (address[2] === "1" ? 1 : 0);
          if (we === "1") cells[index] = d === "0" || d === "1" ? d : "X";
          next = cells[index] ?? "0";
        }
        if (outNet !== undefined && values.get(outNet) !== next) {
          values.set(outNet, next);
          changed = true;
        }
        continue;
      }
      if (typeId === "C-ADDER") {
        // Ports: a, b, cin in; sum on "y", carry on "cout".
        const read = (portId: string): LogicLevel =>
          values.get(portNet(nets, item.component, portId) ?? "") ?? "X";
        const result = fullAdder(read("a"), read("b"), read("cin"));
        const coutNet = portNet(nets, item.component, "cout");
        const nextCout = values.get(coutNet ?? "");
        const changedCout = coutNet !== undefined && nextCout !== result.cout;
        if (coutNet !== undefined && nextCout !== result.cout) {
          values.set(coutNet, result.cout);
        }
        if (outNet !== undefined && (values.get(outNet) !== result.sum || changedCout)) {
          values.set(outNet, result.sum);
          changed = true;
        }
        continue;
      }
      if (typeId === "C-DEMUX") {
        // Ports: d, s in; y0, y1 out. Four-state rules: S=0 → Y0=D, Y1=0;
        // S=1 → Y0=0, Y1=D — the unselected leg drives 0. S=X/Z → both legs
        // X (the select cannot resolve which leg is active). D=X flows into
        // the selected leg only.
        const read = (portId: string): LogicLevel =>
          values.get(portNet(nets, item.component, portId) ?? "") ?? "X";
        const d = read("d");
        const s = read("s");
        const results: [string, LogicLevel][] = [
          ["y0", s === "0" ? d : s === "1" ? "0" : "X"],
          ["y1", s === "1" ? d : s === "0" ? "0" : "X"],
        ];
        for (const [portId, next] of results) {
          const net = portNet(nets, item.component, portId);
          if (net === undefined) continue;
          if (values.get(net) !== next) {
            values.set(net, next);
            changed = true;
          }
        }
        continue;
      }
      if (typeId === "C-COMPARATOR") {
        // Ports: a, b in; lt, gt, eq out (fixture pin order). Four-state
        // rules: both operands known → exactly one flag is 1. Any operand
        // X or Z → all three flags X: with one scalar bit per operand there
        // is no other bit that could disprove equality, so it stays
        // undecidable.
        const read = (portId: string): LogicLevel =>
          values.get(portNet(nets, item.component, portId) ?? "") ?? "X";
        const a = read("a");
        const b = read("b");
        let eq: LogicLevel;
        let gt: LogicLevel;
        let lt: LogicLevel;
        if ((a !== "0" && a !== "1") || (b !== "0" && b !== "1")) {
          eq = "X";
          gt = "X";
          lt = "X";
        } else {
          eq = a === b ? "1" : "0";
          gt = a === "1" && b === "0" ? "1" : "0";
          lt = a === "0" && b === "1" ? "1" : "0";
        }
        for (const [portId, next] of [
          ["lt", lt],
          ["gt", gt],
          ["eq", eq],
        ] as [string, LogicLevel][]) {
          const net = portNet(nets, item.component, portId);
          if (net === undefined) continue;
          if (values.get(net) !== next) {
            values.set(net, next);
            changed = true;
          }
        }
        continue;
      }
      if (typeId === "C-ODDPARITY") {
        const next = oddParity(inputValues);
        if (outNet !== undefined && values.get(outNet) !== next) {
          values.set(outNet, next);
          changed = true;
        }
        continue;
      }
      if (typeId === "C-SPLITTER") {
        // Logisim Splitter, common even-split case, scalar model: trunk bits
        // arrive one per input port (b0..b{width-1}, LSB first) and leg j
        // (port yj) carries trunk bits [j*w, (j+1)*w) with w = width/fanout.
        // Scalar nets carry one bit, so w must be 1 for legs to be honest —
        // leg j = trunk bit j, and an X trunk bit lands on exactly its leg.
        // Wider legs fail closed to X on every leg; the packed layers own
        // multi-bit legs.
        const fanout = intAttribute(item.component, ["fanout"]);
        const width = intAttribute(item.component, ["bitwidth", "bit width"]);
        const legWidth =
          fanout !== undefined && width !== undefined && fanout > 0 ? width / fanout : undefined;
        for (let j = 0; fanout !== undefined && j < fanout; j += 1) {
          const net = portNet(nets, item.component, `y${j}`);
          if (net === undefined) continue;
          const read = (portId: string): LogicLevel =>
            values.get(portNet(nets, item.component, portId) ?? "") ?? "X";
          const next: LogicLevel = legWidth === 1 ? read(`b${j}`) : "X";
          if (values.get(net) !== next) {
            values.set(net, next);
            changed = true;
          }
        }
        continue;
      }
      if (typeId === "C-BITEXTENDER") {
        // Logisim Bit Extender, scalar model: input bits b0..b{in-1} widen to
        // output bits y0..y{out-1} (LSB first). Bits below the input width
        // pass through; the extension fills with 0 (zero) or the sign bit
        // b{in-1} (sign). An X sign bit taints exactly the extension bits.
        const inWidth = intAttribute(item.component, ["in_width", "in width", "inwidth"]);
        const outWidth = intAttribute(item.component, ["out_width", "out width", "outwidth"]);
        const extend =
          item.component.attributes["extend_type"] ??
          item.component.attributes["extend type"] ??
          item.component.attributes["extendtype"] ??
          "zero";
        const sign = String(extend).toLowerCase() === "sign";
        const read = (portId: string): LogicLevel =>
          values.get(portNet(nets, item.component, portId) ?? "") ?? "X";
        for (let k = 0; outWidth !== undefined && k < outWidth; k += 1) {
          const net = portNet(nets, item.component, `y${k}`);
          if (net === undefined) continue;
          const next: LogicLevel =
            inWidth === undefined
              ? "X"
              : k < inWidth
                ? read(`b${k}`)
                : sign
                  ? read(`b${inWidth - 1}`)
                  : "0";
          if (values.get(net) !== next) {
            values.set(net, next);
            changed = true;
          }
        }
        continue;
      }
      if (typeId === "C-TRI") {
        // Controlled Buffer (tri-state), ports: a, en in; y out. Four-state
        // rules: EN=1 passes A through (any value, X and Z included);
        // EN=0 presents high impedance Z on the output net; an unknown
        // control (X/Z) fails closed to X — neither a drive nor a disable
        // may be claimed.
        const read = (portId: string): LogicLevel =>
          values.get(portNet(nets, item.component, portId) ?? "") ?? "X";
        const a = read("a");
        const en = read("en");
        const next: LogicLevel = en === "1" ? a : en === "0" ? "Z" : "X";
        if (outNet !== undefined && values.get(outNet) !== next) {
          values.set(outNet, next);
          changed = true;
        }
        continue;
      }
      const next = gateOutput(typeId, inputValues);
      if (outNet !== undefined && values.get(outNet) !== next) {
        values.set(outNet, next);
        changed = true;
      }
    }
    if (!changed) break;
  }

  for (const item of placed) {
    const typeId = item.component.mapping.typeId;
    if (
      typeId !== "C-REGISTER" &&
      typeId !== "C-COUNTER" &&
      typeId !== "C-SHIFTREG4" &&
      typeId !== "C-JKFF" &&
      typeId !== "C-SR"
    ) {
      continue;
    }
    if (typeId === "C-REGISTER") {
      const data = values.get(portNet(nets, item.component, "d") ?? "") ?? "X";
      const clock = values.get(portNet(nets, item.component, "clk") ?? "") ?? "X";
      const previousClock = clocks.get(item.component.id) ?? "0";
      const previousQ = registers.get(item.component.id) ?? "0";
      const nextQ = previousClock === "0" && clock === "1" ? data : previousQ;
      registers.set(item.component.id, nextQ);
      clocks.set(item.component.id, clock);
      const qNet = portNet(nets, item.component, "q");
      if (qNet) values.set(qNet, nextQ);
      continue;
    }
    if (typeId === "C-JKFF") {
      // Edge-triggered JK. Only a 0→1 clock transition acts; an X/Z clock
      // never produces an edge (a known edge also requires a known-low
      // previous clock), so the stored bit holds. At the edge: J=K=0 holds,
      // J=1 K=0 sets, J=0 K=1 resets, J=K=1 toggles. An unknown J or K at
      // the edge makes the next state X; an edge resolves an unknown stored
      // bit to the power-up value 0 before the table applies (both engines
      // share this convention), and without an edge an unknown stored bit
      // resolves to 0 as well.
      const j = values.get(portNet(nets, item.component, "j") ?? "") ?? "X";
      const k = values.get(portNet(nets, item.component, "k") ?? "") ?? "X";
      const clock = values.get(portNet(nets, item.component, "clk") ?? "") ?? "X";
      const previousClock = clocks.get(item.component.id) ?? "0";
      const rise = previousClock === "0" && clock === "1";
      clocks.set(item.component.id, clock);
      const previousQ = registers.get(item.component.id) ?? "0";
      const q = previousQ === "0" || previousQ === "1" ? previousQ : "0";
      let next: LogicLevel;
      if (!rise) {
        next = q;
      } else if (j === "0" && k === "0") {
        next = q;
      } else if (j === "0" && k === "1") {
        next = "0";
      } else if (j === "1" && k === "0") {
        next = "1";
      } else if (j === "1" && k === "1") {
        next = q === "1" ? "0" : "1";
      } else {
        next = "X";
      }
      registers.set(item.component.id, next);
      const qNet = portNet(nets, item.component, "q");
      if (qNet) values.set(qNet, next);
      continue;
    }
    if (typeId === "C-SR") {
      // Level-sensitive SR, sampled once per settled step: S=1 R=0 sets,
      // S=0 R=1 resets, S=0 R=0 holds, and the forbidden S=R=1 pair resolves
      // to X — never to a silent last-wins choice. A known control dominates
      // an unknown partner (R=1 resets even with S=X; S=1 sets even with
      // R=X); an unknown control is otherwise treated as inactive, and a
      // hold resolves an unknown stored bit to the power-up value 0.
      const s = values.get(portNet(nets, item.component, "s") ?? "") ?? "X";
      const r = values.get(portNet(nets, item.component, "r") ?? "") ?? "X";
      const previousQ = registers.get(item.component.id) ?? "0";
      let next: LogicLevel;
      if (s === "1" && r === "1") {
        next = "X";
      } else if (s === "1") {
        next = "1";
      } else if (r === "1") {
        next = "0";
      } else {
        next = previousQ === "0" || previousQ === "1" ? previousQ : "0";
      }
      registers.set(item.component.id, next);
      const qNet = portNet(nets, item.component, "q");
      if (qNet) values.set(qNet, next);
      continue;
    }
    // Edge-triggered multi-bit state. Only a 0→1 clock transition acts; an
    // X/Z clock never produces an edge, so the state holds.
    const clock = values.get(portNet(nets, item.component, "clk") ?? "") ?? "X";
    const previousClock = clocks.get(item.component.id) ?? "0";
    const rise = previousClock === "0" && clock === "1";
    clocks.set(item.component.id, clock);
    if (typeId === "C-COUNTER") {
      // Two-bit saturating counter: rise increments, saturating at 3.
      const bits = state.memories.get(item.component.id) ?? ["0", "0"];
      const count = (bits[1] === "1" ? 2 : 0) + (bits[0] === "1" ? 1 : 0);
      const next = rise ? Math.min(count + 1, 3) : count;
      const nextBits: LogicLevel[] = [next & 1 ? "1" : "0", next & 2 ? "1" : "0"];
      state.memories.set(item.component.id, nextBits);
      for (const [portId, bit] of [
        ["q0", nextBits[0]!],
        ["q1", nextBits[1]!],
      ] as [string, LogicLevel][]) {
        const net = portNet(nets, item.component, portId);
        if (net) values.set(net, bit);
      }
      continue;
    }
    // Four-bit shift register: rise shifts left (Q0 samples D, Q1..Q3 take
    // the previous Q0..Q2); X serial data taints exactly Q0.
    const bits = state.memories.get(item.component.id) ?? ["0", "0", "0", "0"];
    const d = values.get(portNet(nets, item.component, "d") ?? "") ?? "X";
    const nextBits = rise
      ? ([
          d === "0" || d === "1" ? d : "X",
          bits[0] ?? "0",
          bits[1] ?? "0",
          bits[2] ?? "0",
        ] as LogicLevel[])
      : bits;
    state.memories.set(item.component.id, nextBits);
    for (const [index, portId] of ["q0", "q1", "q2", "q3"].entries()) {
      const net = portNet(nets, item.component, portId);
      if (net) values.set(net, nextBits[index] ?? "0");
    }
  }
  return values;
}

function readOutputs(
  placed: readonly Placed[],
  nets: Map<string, string>,
  values: Map<string, LogicLevel>,
  expected: Readonly<Record<string, LogicLevel>>,
): string | undefined {
  for (const [label, want] of Object.entries(expected)) {
    const item = placed.find(
      (candidate) =>
        candidate.component.label === label &&
        (candidate.component.mapping.typeId === "C-OUTPUT" ||
          candidate.component.mapping.typeId === "C-LED" ||
          candidate.component.mapping.typeId === "C-PROBE"),
    );
    if (!item) return `missing output ${label}`;
    const got = values.get(portNet(nets, item.component, "a") ?? "") ?? "X";
    if (got !== want) return `${label} expected ${want} got ${got}`;
  }
  return undefined;
}

function prepare(
  project: LogisimProject,
): { placed: Placed[]; nets: Map<string, string> } | string {
  const circuit = mainCircuit(project);
  if (!circuit) return `missing main circuit ${project.mainCircuit}`;
  const placed = place(circuit);
  if (typeof placed === "string") return placed;
  return { placed, nets: netMap(circuit, placed) };
}

export function runImportedTruth(
  project: LogisimProject,
  vectors: readonly LogisimTruthVector[],
): TruthRun {
  const prepared = prepare(project);
  if (typeof prepared === "string") return { ok: false, reason: prepared };
  const state: EvalState = {
    placed: prepared.placed,
    nets: prepared.nets,
    registers: new Map(),
    clocks: new Map(),
    memories: new Map(),
  };
  for (const vector of vectors) {
    const values = evaluateStep(state, vector.inputs);
    const mismatch = readOutputs(prepared.placed, prepared.nets, values, vector.outputs);
    if (mismatch) return { ok: false, reason: mismatch };
  }
  return { ok: true };
}

export function runImportedTiming(
  project: LogisimProject,
  steps: readonly LogisimTruthVector[],
): TruthRun {
  const prepared = prepare(project);
  if (typeof prepared === "string") return { ok: false, reason: prepared };
  const state: EvalState = {
    placed: prepared.placed,
    nets: prepared.nets,
    registers: new Map(),
    clocks: new Map(),
    memories: new Map(),
  };
  for (const step of steps) {
    const values = evaluateStep(state, step.inputs);
    const mismatch = readOutputs(prepared.placed, prepared.nets, values, step.outputs);
    if (mismatch) return { ok: false, reason: mismatch };
  }
  return { ok: true };
}
