import { LIBRARY, chipGeom, mask, partGeom, propsOf, type EvalIO, type NodeState, type PartDef } from "../model/library";
import type { Circuit, Part, PinRef, Project } from "../model/types";

interface Ctx {
  circuit: Circuit;
  path: string;
  parent?: Ctx;
  instanceId?: string;
  parts: Map<string, Part>;
  children: Map<string, Ctx>;
}

export interface SimNode {
  key: string;
  part: Part;
  def: PartDef;
  props: Part["props"];
  ctx: Ctx;
  ins: Int32Array;
  pulls: (number | undefined)[];
  inWidths: number[];
  outs: Int32Array;
  state: NodeState;
}

const MAX_DELTA = 2000;
const MAX_DEPTH = 24;

const incomingCache = new WeakMap<Circuit, Map<string, PinRef>>();
function incoming(c: Circuit) {
  let m = incomingCache.get(c);
  if (!m) {
    m = new Map();
    for (const w of c.wires) m.set(`${w.to.part}:${w.to.pin}`, w.from);
    incomingCache.set(c, m);
  }
  return m;
}

export interface Sample {
  v: number[];
  u: number[];
}

export interface Trace {
  key: string;
  label: string;
  width: number;
  net: number;
  kind: string;
}

export class Engine {
  nodes: SimNode[] = [];
  nodeByKey = new Map<string, SimNode>();
  netWidth: number[] = [];
  v = new Uint32Array(0);
  u = new Uint32Array(0);
  readers: number[][] = [];
  root!: Ctx;
  oscillating = false;
  slowmo = false;
  /** Nets that changed in the most recent delta cycle (for slow-motion highlights). */
  lastWave = new Set<number>();
  waves = 0;
  ticks = 0;
  version = 0;
  traces: Trace[] = [];
  history: Sample[] = [];
  historyLimit = 400;
  private dirty: number[] = [];
  private dirtyFlag = new Uint8Array(0);
  private listeners = new Set<() => void>();
  private outNet = new Map<string, number>();
  private io: EvalIO = { iv: [], iu: [], ov: [], ou: [] };

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  getVersion = () => this.version;

  private emit() {
    this.version++;
    for (const l of this.listeners) l();
  }

  compile(project: Project, rootId: string) {
    const prev = this.nodeByKey;
    const rootCircuit = project.circuits[rootId];
    this.nodes = [];
    this.nodeByKey = new Map();
    this.netWidth = [];
    this.outNet = new Map();
    if (!rootCircuit) return;

    const makeCtx = (circuit: Circuit, path: string, parent?: Ctx, instanceId?: string): Ctx => ({
      circuit,
      path,
      parent,
      instanceId,
      parts: new Map(circuit.parts.map((p) => [p.id, p])),
      children: new Map(),
    });

    const collect = (ctx: Ctx, stack: string[]) => {
      for (const part of ctx.circuit.parts) {
        if (part.kind === "chip") {
          const cid = String(part.props.circuit);
          const inner = project.circuits[cid];
          if (!inner || stack.includes(cid) || stack.length > MAX_DEPTH) continue;
          const child = makeCtx(inner, `${ctx.path}${part.id}/`, ctx, part.id);
          ctx.children.set(part.id, child);
          collect(child, [...stack, cid]);
          continue;
        }
        const def = LIBRARY[part.kind];
        if (!def) continue;
        if (ctx.parent && def.boundary) continue;
        if (!def.evaluate) continue;
        const props = propsOf(part);
        const g = def.geom(props);
        const insSpec = g.pins.filter((p) => p.dir === "in");
        const outsSpec = g.pins.filter((p) => p.dir === "out");
        const key = ctx.path + part.id;
        const outs = new Int32Array(outsSpec.length);
        outsSpec.forEach((pin, i) => {
          const n = this.netWidth.length;
          this.netWidth.push(pin.width);
          this.outNet.set(`${key}:${pin.id}`, n);
          outs[i] = n;
        });
        const old = prev.get(key);
        const sameShape = old && old.part.kind === part.kind && JSON.stringify(old.props) === JSON.stringify(props);
        const state: NodeState = sameShape ? old.state : (def.initState?.(props) ?? {});
        if (!sameShape && old && (part.kind === "switch" || part.kind === "number")) state.value = old.state.value;
        const node: SimNode = {
          key,
          part,
          def,
          props,
          ctx,
          ins: new Int32Array(insSpec.length),
          pulls: insSpec.map((p) => p.pull),
          inWidths: insSpec.map((p) => p.width),
          outs,
          state,
        };
        this.nodes.push(node);
        this.nodeByKey.set(key, node);
      }
    };

    this.root = makeCtx(rootCircuit, "");
    collect(this.root, [rootId]);

    for (const node of this.nodes) {
      const g = node.def.geom(node.props);
      g.pins
        .filter((p) => p.dir === "in")
        .forEach((pin, i) => {
          node.ins[i] = this.resolveSource(node.ctx, node.part.id, pin.id, 0);
        });
    }

    const nNets = this.netWidth.length;
    const oldV = this.v;
    const oldU = this.u;
    this.v = new Uint32Array(nNets);
    this.u = new Uint32Array(nNets);
    for (let i = 0; i < nNets; i++) this.u[i] = mask(this.netWidth[i]!);
    // Carry over settled values where the producing node survived, so edits do not flash X.
    for (const node of this.nodes) {
      const old = prev.get(node.key);
      if (!old) continue;
      for (let i = 0; i < node.outs.length && i < old.outs.length; i++) {
        const o = old.outs[i]!;
        if (o < oldV.length && this.netWidth[node.outs[i]!] === this.netWidth[o]) {
          this.v[node.outs[i]!] = oldV[o]!;
          this.u[node.outs[i]!] = oldU[o]!;
        }
      }
    }
    this.readers = Array.from({ length: nNets }, () => []);
    this.nodes.forEach((node, idx) => {
      for (const n of node.ins) if (n >= 0) this.readers[n]!.push(idx);
    });
    this.dirtyFlag = new Uint8Array(this.nodes.length);
    this.dirty = [];
    for (let i = 0; i < this.nodes.length; i++) this.mark(i);
    this.buildTraces();
    this.settle(true);
  }

  private resolveSource(ctx: Ctx, partId: string, pinId: string, depth: number): number {
    if (depth > 64) return -1;
    const src = incoming(ctx.circuit).get(`${partId}:${pinId}`);
    if (!src) return -1;
    return this.resolveOutput(ctx, src.part, src.pin, depth + 1);
  }

  private resolveOutput(ctx: Ctx, partId: string, pinId: string, depth: number): number {
    const part = ctx.parts.get(partId);
    if (!part) return -1;
    if (part.kind === "chip") {
      const child = ctx.children.get(partId);
      if (!child) return -1;
      return this.resolveSource(child, pinId, "i", depth + 1);
    }
    if (part.kind === "tag-recv") {
      // a tag is transparent: it carries whatever drives the Send tag with the same name
      const sender = part.label ? ctx.circuit.parts.find((p) => p.kind === "tag-send" && p.label === part.label) : undefined;
      return sender ? this.resolveSource(ctx, sender.id, "i", depth + 1) : -1;
    }
    const def = LIBRARY[part.kind];
    if (def?.boundary === "input" && ctx.parent && ctx.instanceId) {
      return this.resolveSource(ctx.parent, ctx.instanceId, part.id, depth + 1);
    }
    return this.outNet.get(`${ctx.path}${partId}:${pinId}`) ?? -1;
  }

  /** Net carrying the value at a pin of a part in the root circuit (inputs follow their wire). */
  netAt(partId: string, pinId: string, dir: "in" | "out"): number {
    if (!this.root) return -1;
    return dir === "out" ? this.resolveOutput(this.root, partId, pinId, 0) : this.resolveSource(this.root, partId, pinId, 0);
  }

  value(net: number, width: number) {
    if (net < 0) return { v: 0, u: mask(width) };
    return { v: this.v[net]!, u: this.u[net]! };
  }

  private mark(i: number) {
    if (!this.dirtyFlag[i]) {
      this.dirtyFlag[i] = 1;
      this.dirty.push(i);
    }
  }

  /** Process one delta cycle (one gate delay). Returns true if anything changed. */
  wave(): boolean {
    const io = this.io;
    const pendingNet: number[] = [];
    const pendingV: number[] = [];
    const pendingU: number[] = [];
    const wave = this.dirty;
    this.dirty = [];
    for (const i of wave) this.dirtyFlag[i] = 0;
    for (const i of wave) {
      const node = this.nodes[i]!;
      const n = node.ins.length;
      io.iv.length = io.iu.length = n;
      for (let k = 0; k < n; k++) {
        const net = node.ins[k]!;
        if (net >= 0) {
          io.iv[k] = this.v[net]!;
          io.iu[k] = this.u[net]!;
        } else {
          const pull = node.pulls[k];
          io.iv[k] = pull ?? 0;
          io.iu[k] = pull === undefined ? mask(node.inWidths[k]!) : 0;
        }
      }
      io.ov.length = io.ou.length = node.outs.length;
      node.def.evaluate!(io, node.props, node.state);
      for (let k = 0; k < node.outs.length; k++) {
        const net = node.outs[k]!;
        const m = mask(this.netWidth[net]!);
        const nv = (io.ov[k]! & m) >>> 0;
        const nu = (io.ou[k]! & m) >>> 0;
        if (nv !== this.v[net] || nu !== this.u[net]) {
          pendingNet.push(net);
          pendingV.push(nv);
          pendingU.push(nu);
        }
      }
    }
    this.lastWave = new Set(pendingNet);
    for (let k = 0; k < pendingNet.length; k++) {
      const net = pendingNet[k]!;
      this.v[net] = pendingV[k]!;
      this.u[net] = pendingU[k]!;
      for (const r of this.readers[net]!) this.mark(r);
    }
    return pendingNet.length > 0;
  }

  /** Run delta cycles until stable. In slow motion this is deferred to stepWave(). */
  settle(force = false) {
    if (this.slowmo && !force) return false;
    let cycles = 0;
    let changed = false;
    while (this.dirty.length && cycles < MAX_DELTA) {
      if (this.wave()) changed = true;
      cycles++;
    }
    this.lastWave = new Set();
    this.oscillating = cycles >= MAX_DELTA;
    if (this.oscillating) {
      for (const i of this.dirty) this.dirtyFlag[i] = 0;
      this.dirty = [];
    }
    return changed;
  }

  /** True while signals are still propagating (only observable in slow motion). */
  get busy() {
    return this.dirty.length > 0;
  }

  /** Advance one gate delay and show it — used by slow motion. */
  stepWave() {
    if (!this.dirty.length) return;
    this.wave();
    this.waves++;
    if (!this.dirty.length) {
      this.lastWave = new Set();
      this.record();
    }
    this.emit();
  }

  setSlowmo(on: boolean) {
    this.slowmo = on;
    if (!on) {
      this.settle(true);
      this.record();
    }
    this.emit();
  }

  /** Change an input part's value at the root (switch, button, number). */
  setInput(key: string, value: number) {
    const node = this.nodeByKey.get(key);
    if (!node) return;
    node.state.value = value >>> 0;
    this.mark(this.nodes.indexOf(node));
    this.settle();
    if (!this.slowmo) this.record();
    this.emit();
  }

  getInput(key: string) {
    return (this.nodeByKey.get(key)?.state.value as number | undefined) ?? 0;
  }

  hasClock() {
    return this.nodes.some((n) => n.part.kind === "clock");
  }

  /** Half a clock period: every clock flips. */
  tick() {
    this.nodes.forEach((n, i) => {
      if (n.part.kind === "clock") {
        n.state.value = (n.state.value ?? 0) ^ 1;
        this.mark(i);
      }
    });
    this.ticks++;
    this.settle();
    if (!this.slowmo) this.record();
    this.emit();
  }

  /** Reset all memory (flip-flops, registers, RAM) and clocks; keep switch positions. */
  reset() {
    this.nodes.forEach((n, i) => {
      // Keep held input values, but re-drive their nets after every net is cleared below.
      if (n.part.kind !== "switch" && n.part.kind !== "number") n.state = n.def.initState?.(n.props) ?? {};
      this.mark(i);
    });
    for (let i = 0; i < this.u.length; i++) {
      this.u[i] = mask(this.netWidth[i]!);
      this.v[i] = 0;
    }
    this.ticks = 0;
    this.history = [];
    this.settle(true);
    this.record();
    this.emit();
  }

  notify() {
    this.emit();
  }

  /* ---------- Waveforms ---------- */

  private buildTraces() {
    const traces: Trace[] = [];
    const parts = [...this.root.circuit.parts].sort((a, b) => a.y - b.y || a.x - b.x);
    const order = (k: string) => (k === "clock" ? 0 : LIBRARY[k]?.boundary === "input" ? 1 : 2);
    parts.sort((a, b) => order(a.kind) - order(b.kind));
    let counters: Record<string, number> = {};
    for (const p of parts) {
      const def = LIBRARY[p.kind];
      if (!def) continue;
      const isIn = def.boundary === "input" || p.kind === "clock";
      const isOut = def.boundary === "output";
      if (!isIn && !isOut) continue;
      const net = isIn ? this.netAt(p.id, "o", "out") : this.netAt(p.id, "i", "in");
      counters[p.kind] = (counters[p.kind] ?? 0) + 1;
      const fallback = p.kind === "clock" ? "clk" : `${def.name.toLowerCase()} ${counters[p.kind]}`;
      const width = net >= 0 ? this.netWidth[net]! : 1;
      traces.push({ key: p.id, label: p.label || fallback, width, net, kind: p.kind });
    }
    counters = {};
    const sameTraces =
      traces.length === this.traces.length && traces.every((t, i) => t.key === this.traces[i]!.key && t.width === this.traces[i]!.width);
    this.traces = traces;
    if (!sameTraces) this.history = [];
  }

  record() {
    const s: Sample = { v: [], u: [] };
    for (const t of this.traces) {
      const val = this.value(t.net, t.width);
      s.v.push(val.v);
      s.u.push(val.u);
    }
    this.history.push(s);
    if (this.history.length > this.historyLimit) this.history.splice(0, this.history.length - this.historyLimit);
  }

  /* ---------- Stats ---------- */

  stats() {
    let gates = 0;
    let transistors = 0;
    for (const n of this.nodes) {
      if (n.def.isGate) gates += n.part.kind === "not" || n.part.kind === "buf" ? 1 : Math.max(1, Number(n.props.inputs ?? 2) - 1);
      transistors += n.def.transistors(n.props);
    }
    // Longest combinational path, counted in gate delays.
    const depth = new Int32Array(this.nodes.length).fill(-1);
    const onStack = new Uint8Array(this.nodes.length);
    const producer = new Int32Array(this.netWidth.length).fill(-1);
    this.nodes.forEach((n, i) => n.outs.forEach((o) => (producer[o] = i)));
    let loops = false;
    const sequential = (n: SimNode) => n.def.category === "memory" || n.def.boundary === "input" || n.part.kind === "clock" || n.part.kind === "const";
    const visit = (i: number): number => {
      if (depth[i]! >= 0) return depth[i]!;
      if (onStack[i]) {
        loops = true;
        return 0;
      }
      const n = this.nodes[i]!;
      if (sequential(n)) return (depth[i] = 0);
      onStack[i] = 1;
      let d = 0;
      for (const net of n.ins) if (net >= 0 && producer[net]! >= 0) d = Math.max(d, visit(producer[net]!));
      onStack[i] = 0;
      return (depth[i] = d + (n.def.isGate ? 1 : n.def.category === "wiring" ? 0 : 2));
    };
    let critical = 0;
    let end = -1;
    for (let i = 0; i < this.nodes.length; i++) {
      const d = visit(i);
      if (d > critical) {
        critical = d;
        end = i;
      }
    }
    // Walk back along the deepest predecessor to recover the path.
    const path: string[] = [];
    const seen = new Set<number>();
    let cur = end;
    while (cur >= 0 && !seen.has(cur)) {
      seen.add(cur);
      const n = this.nodes[cur]!;
      path.push(n.key);
      if (sequential(n)) break;
      let best = -1;
      let bestD = -1;
      for (const net of n.ins) {
        const p = net >= 0 ? producer[net]! : -1;
        if (p >= 0 && depth[p]! > bestD) {
          bestD = depth[p]!;
          best = p;
        }
      }
      cur = best;
    }
    return { gates, transistors, critical, loops, parts: this.nodes.length, path };
  }
}

/** Evaluate how many logic gates a circuit uses for level scoring (ignoring IO). */
export function chipPinWidths(c: Circuit) {
  return chipGeom(c).pins;
}

export function pinWidthAt(part: Part, pinId: string, project: Project) {
  return partGeom(part, project).pins.find((p) => p.id === pinId)?.width ?? 1;
}
