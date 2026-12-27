import { LIBRARY, chipGeom, mask, partGeom, propsOf, type EvalIO, type NodeState, type PartDef } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";
import { incoming, tagConnections } from "./wiring";
import { ExplanationRecorder, type CapturedSignal, type CapturedOutput, type EvaluationEvent } from "./explanation";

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

export type SettleFailure = "feedback" | "budget";
const MAX_DELTA = 2000;
const MAX_DEPTH = 24;

export interface Sample {
  v: number[];
  u: number[];
  /** Upper lanes use the same row indices, allocated only for wide traces. */
  high?: number[];
  highU?: number[];
}

/** Live previews and recorded waveform samples must retain the same bits. */
export function sampleTraces(engine: Pick<Engine, "traces" | "value">): Sample {
  const sample: Sample = { v: [], u: [] };
  for (const trace of engine.traces) {
    const value = engine.value(trace.net, trace.width);
    const row = sample.v.length;
    sample.v.push(value.v);
    sample.u.push(value.u);
    if (trace.width > 32) {
      (sample.high ??= [])[row] = value.high ?? 0;
      (sample.highU ??= [])[row] = value.highU ?? 0;
    }
  }
  return sample;
}

export interface Trace {
  key: string;
  label: string;
  width: number;
  net: number;
  kind: string;
}

import {Timeline} from "./timeline";
export class Engine {
  constructor(readonly timeline?:Timeline){}
  nodes: SimNode[] = [];
  nodeByKey = new Map<string, SimNode>();
  netWidth: number[] = [];
  v = new Uint32Array(0);
  u = new Uint32Array(0);
  high = new Uint32Array(0);
  highUnknown = new Uint32Array(0);
  z = new Uint32Array(0);
  readers: number[][] = [];
  private drivers:SimNode[]=[];
  producer(net:number){return this.drivers[net];}
  root!: Ctx;
  /** Both failures invalidate simulation results. Only a repeated state proves feedback. */
  settleFailure: SettleFailure | null = null;
  get oscillating() { return this.settleFailure !== null; }
  slowmo = false;
  /** Nets that changed in the most recent delta cycle (for slow-motion highlights). */
  lastWave = new Set<number>();
  waves = 0;
  ticks = 0;
  version = 0;
  traces: Trace[] = [];
  history: Sample[] = [];
  historyLimit = 400;
  /** Samples ever recorded: history[i] is sample number `recorded - history.length + i` (stable across trimming). */
  recorded = 0;
  /** Sample number of the first sample after the timeline last started over (the ruler's zero). */
  historyOrigin = 0;
  readonly explanation = new ExplanationRecorder();
  private action = 0;
  private delta = 0;
  private dirty: number[] = [];
  // The compiled graph owns its scratch space. A net has a single producer,
  // so at most one change per net can be queued in a delta cycle.
  private pendingNet = new Uint32Array(0);
  private pendingV = new Uint32Array(0);
  private pendingU = new Uint32Array(0);
  private clocks: number[] = [];
  private narrowIO: EvalIO[] = [];
  private dirtyFlag = new Uint8Array(0);
  private listeners = new Set<() => void>();
  private outNet = new Map<string, number>();
  private compiledContext: { project: string; circuit: string } | null = null;
  private viewedContext: Ctx | null = null;
  private viewedPath: readonly string[] = [];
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
    // Net indices are rebuilt even for an edit in the same project. Never retain stale causes.
    this.explanation.clear();
    this.delta = 0;
    // Stable part IDs belong to one project/circuit, not to every opened document.
    // Ordinary edits preserve runtime; changing that identity starts a fresh machine.
    const sameContext = this.compiledContext?.project === project.id && this.compiledContext.circuit === rootId;
    if (!sameContext) this.explanation.stop();
    const prev = sameContext ? this.nodeByKey : new Map<string, SimNode>();
    this.compiledContext = { project: project.id, circuit: rootId };
    if (!sameContext) {
      this.ticks = 0;
      this.waves = 0;
      this.history = [];
      this.lastWave.clear();
      this.settleFailure = null;
    }
    const rootCircuit = project.circuits[rootId];
    this.nodes = [];
    this.drivers=[];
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
        for(const net of outs)this.drivers[net]=node;
        this.nodes.push(node);
        this.nodeByKey.set(key, node);
      }
    };

    this.root = makeCtx(rootCircuit, "");
    collect(this.root, [rootId]);
    this.viewedContext = this.root;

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
    const oldHigh=this.high,oldHighUnknown=this.highUnknown,oldZ=this.z;
    const oldU = this.u;
    const wide = this.netWidth.some(w=>w>32) || this.nodes.some(node=>node.inWidths.some(w=>w>32));
    const tristate = this.nodes.some(n=>n.part.kind==="tri" || n.part.kind==="shared");
    this.high = new Uint32Array(wide?nNets:0);
    this.highUnknown = new Uint32Array(wide?nNets:0);
    this.z = new Uint32Array(tristate?nNets:0);
    this.io = { iv:[],iu:[],ov:[],ou:[],
      ...(wide?{highIn:[],highUnknown:[],highOut:[],highOutUnknown:[]}:{}),
      ...(tristate?{iz:[],oz:[]}:{}),
    };
    if(wide) this.netWidth.forEach((w,i)=>{if(w>32)this.highUnknown[i]=mask(w-32);});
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
          if(this.high.length&&oldHigh.length){
            this.high[node.outs[i]!] = oldHigh[o]!;
            this.highUnknown[node.outs[i]!] = oldHighUnknown[o]!;
          }
          if(this.z.length)this.z[node.outs[i]!]=oldZ[o]??0;
        }
      }
    }
    this.pendingNet = new Uint32Array(nNets);
    this.pendingV = new Uint32Array(nNets);
    this.pendingU = new Uint32Array(nNets);
    this.clocks = [];
    // Gates of equal arity can reuse their input and output buffers. Wide
    // words and tri-state nets still use the extended evaluator below.
    const buffers = new Map<string, EvalIO>();
    this.narrowIO = wide || tristate ? [] : this.nodes.map(({ ins, outs }) => {
      const shape = ins.length + "/" + outs.length;
      let io = buffers.get(shape);
      if (!io) {
        io = {
          iv: Array<number>(ins.length).fill(0), iu: Array<number>(ins.length).fill(0),
          ov: Array<number>(outs.length).fill(0), ou: Array<number>(outs.length).fill(0),
        };
        buffers.set(shape, io);
      }
      return io;
    });
    this.readers = Array.from({ length: nNets }, () => []);
    this.nodes.forEach((node, idx) => {
      if (node.part.kind === "clock") this.clocks.push(idx);
      for (const n of node.ins) if (n >= 0) this.readers[n]!.push(idx);
    });
    this.dirtyFlag = new Uint8Array(this.nodes.length);
    this.dirty = [];
    for (let i = 0; i < this.nodes.length; i++) this.mark(i);
    this.setViewPath(this.viewedPath);
    this.timeline?.clear(this);
    this.initializeNets();
    this.timeline?.capture(this);
  }

  /** Establish net values without treating synthetic all-X nets as real clock edges. */
  private initializeNets() {
    this.io.initializing = true;
    try { this.settle(true); }
    finally { this.io.initializing = false; }
    if (this.oscillating) return;
    // Apply asynchronous clears against settled inputs, never the synthetic startup X values.
    this.nodes.forEach((node, index) => {
      if (node.part.kind === "reg" || node.part.kind === "counter") this.mark(index);
    });
    this.settle(true);
  }

  /** Inspect one placed instance while its complete parent machine keeps running. */
  setViewPath(path: readonly string[]) {
    let ctx = this.root;
    if (!ctx) return;
    const resolved: string[] = [];
    for (const id of path) {
      const child = ctx.children.get(id);
      if (!child) break;
      ctx = child;
      resolved.push(id);
    }
    this.viewedPath = resolved;
    this.viewedContext = ctx;
    this.buildTraces();
  }

  /** Runtime for a visible part. Canonical instance keys remain available in nodeByKey. */
  nodeAt(partId: string) {
    return this.nodeByKey.get(`${this.viewedContext?.path ?? ""}${partId}`);
  }

  /** Map a flattened analysis result onto the component visible at this level of the machine. */
  visiblePartId(key: string) {
    const ctx = this.viewedContext;
    if (!ctx || !key.startsWith(ctx.path)) return null;
    const id = key.slice(ctx.path.length).split("/")[0]!;
    return ctx.parts.has(id) ? id : null;
  }

  /** Boundary inputs in a placed chip are driven by their parent, not a local test switch. */
  inputIsDriven(partId: string) {
    const ctx = this.viewedContext;
    return !!ctx?.parent && LIBRARY[ctx.parts.get(partId)?.kind ?? ""]?.boundary === "input";
  }

  /** A local wire can lead to a floating parent pin, which resolves to no net. */
  inputConnected(partId: string, pinId: string) {
    const ctx = this.viewedContext;
    return !!ctx && incoming(ctx.circuit).has(`${partId}:${pinId}`);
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
      const source = tagConnections(ctx.circuit).sources.get(partId);
      return source ? this.resolveOutput(ctx, source.part, source.pin, depth + 1) : -1;
    }
    const def = LIBRARY[part.kind];
    if (def?.boundary === "input" && ctx.parent && ctx.instanceId) {
      return this.resolveSource(ctx.parent, ctx.instanceId, part.id, depth + 1);
    }
    return this.outNet.get(`${ctx.path}${partId}:${pinId}`) ?? -1;
  }

  /** Resolve a nested output without moving the editor into that instance. */
  instanceOutput(path: string[], part: string, pin: string, relative = false): number {
    let ctx: Ctx | undefined = relative ? this.viewedContext ?? undefined : this.root;
    for (const id of path) ctx = ctx?.children.get(id);
    return ctx ? this.resolveOutput(ctx, part, pin, 0) : -1;
  }

  /** Net at a visible part's pin, including the exact instance's parent connections. */
  netAt(partId: string, pinId: string, dir: "in" | "out", scope: "self" | "parent" = "self"): number {
    const ctx = scope === "parent" ? this.viewedContext?.parent : this.viewedContext;
    if (!ctx) return -1;
    return dir === "out" ? this.resolveOutput(ctx, partId, pinId, 0) : this.resolveSource(ctx, partId, pinId, 0);
  }

  value(net: number, width: number): {v:number;u:number;high?:number;highU?:number;z?:number} {
    if(width>32)return {v:this.v[net]??0,u:this.u[net]??mask(width),high:this.high[net]??0,highU:this.highUnknown[net]??mask(width-32)};
    if (net < 0) return { v: 0, u: mask(width) };
    if(this.z[net])return {v:this.v[net]!,u:this.u[net]!,z:this.z[net]};
    return { v: this.v[net]!, u: this.u[net]! };
  }

  private mark(i: number) {
    if (!this.dirtyFlag[i]) {
      this.dirtyFlag[i] = 1;
      this.dirty.push(i);
    }
  }

  /** Process one delta cycle (one gate delay). Returns true if anything changed. */
  wave(highlight = true): boolean {
    const { pendingNet, pendingV, pendingU } = this;
    let count = 0;
    const extra = this.io.highIn || this.io.iz ? new Map<number,[number,number,number]>() : null;
    const capture = this.explanation.enabled && !this.io.initializing;
    const evaluations: { event: Omit<EvaluationEvent, "id">; nets: number[] }[] | null = capture ? [] : null;
    this.delta++;
    for (const i of this.dirty) {
      this.dirtyFlag[i] = 0;
      const node = this.nodes[i]!;
      const n = node.ins.length;
      const io = this.narrowIO[i] ?? this.io;
      if (extra) {
        io.iv.length = io.iu.length = n;
        io.ov.length = io.ou.length = node.outs.length;
      } else io.initializing = this.io.initializing;
      for (let k = 0; k < n; k++) {
        const net = node.ins[k]!;
        if (io.highIn) {
          io.highIn[k] = this.high[net] ?? 0;
          io.highUnknown![k] = this.highUnknown[net] ?? (node.inWidths[k]!>32 ? mask(node.inWidths[k]!-32) : 0);
        }
        if(io.iz) io.iz[k]=net<0 ? mask(node.inWidths[k]!) : this.z[net]!;
        if (net >= 0) {
          io.iv[k] = this.v[net]!;
          io.iu[k] = this.u[net]!;
        } else {
          const pull = node.pulls[k];
          io.iv[k] = pull ?? 0;
          io.iu[k] = pull === undefined ? mask(node.inWidths[k]!) : 0;
        }
      }
      const pinGeometry = capture ? node.def.geom(node.props).pins : undefined;
      const capturedInputs: CapturedSignal[] | undefined = pinGeometry?.filter((pin) => pin.dir === "in").map((pin, index) => ({
        pin: pin.label || pin.id, width: pin.width, v: io.iv[index]!, u: io.iu[index]!,
        cause: this.explanation.source(node.ins[index]!),
      }));
      const beforeStored = node.state.ver;
      const beforeWrite = node.state.fbWriteVersion;
      if (io.highOut) io.highOut.length = io.highOutUnknown!.length = 0;
      if (io.oz) io.oz.length = 0;
      node.def.evaluate!(io, node.props, node.state);
      if(node.state.floating && (node.def.boundary==="input"||node.part.kind==="clock")){
        io.ou[0]=mask(this.netWidth[node.outs[0]!]!);
        const width=this.netWidth[node.outs[0]!]!;
        if(io.highOutUnknown && width>32)io.highOutUnknown[0]=mask(width-32);
        if(io.oz)io.oz[0]=io.ou[0];
      }
      const capturedOutputs: CapturedOutput[] | undefined = capture ? [] : undefined;
      const changedNets: number[] | undefined = capture ? [] : undefined;
      const outputPins = pinGeometry?.filter((pin) => pin.dir === "out");
      for (let k = 0; k < node.outs.length; k++) {
        const net = node.outs[k]!;
        const m = mask(this.netWidth[net]!);
        const nv = (io.ov[k]! & m) >>> 0;
        const nu = (io.ou[k]! & m) >>> 0;
        let extensionChanged=false;
        if(extra) {
          const hiMask=this.netWidth[net]!>32?mask(this.netWidth[net]!-32):0;
          const high=((io.highOut?.[k]??0)&hiMask)>>>0;
          const highU=((io.highOutUnknown?.[k]??0)&hiMask)>>>0;
          const z=((io.oz?.[k]??0)&m)>>>0;
          extensionChanged=high!==(this.high[net]??0)||highU!==(this.highUnknown[net]??0)||z!==(this.z[net]??0);
          if(extensionChanged)extra.set(net,[high,highU,z]);
        }
        if (extensionChanged || nv !== this.v[net] || nu !== this.u[net]) {
          pendingNet[count] = net;
          pendingV[count] = nv;
          pendingU[count++] = nu;
          if (capture) {
            const pin = outputPins![k]!;
            capturedOutputs!.push({ pin: pin.label || pin.id, width: pin.width, v: nv, u: nu,
              before: { v: this.v[net]!, u: this.u[net]! } });
            changedNets!.push(net);
          }
        }
      }
      if (capture && (changedNets!.length || beforeStored !== node.state.ver || beforeWrite !== node.state.fbWriteVersion)) {
        const path: string[] = [];
        let context = node.ctx;
        while (context.parent) {
          path.unshift(context.parent.parts.get(context.instanceId!)?.label || context.circuit.name);
          context = context.parent;
        }
        path.unshift(context.circuit.name);
        evaluations!.push({ event: { tick: this.ticks, delta: this.delta, action: this.action,
          key: node.key, circuit: node.ctx.circuit.id, part: node.part.id, kind: node.part.kind,
          label: node.part.label || node.def.name, path, inputs: capturedInputs!, outputs: capturedOutputs!,
          stored: beforeStored !== node.state.ver || beforeWrite !== node.state.fbWriteVersion || undefined,
          pixel: beforeWrite !== node.state.fbWriteVersion && node.state.fbLastWrite
            ? { ...(node.state.fbLastWrite as { index: number; value: number; known: boolean }) } : undefined }, nets: changedNets! });
      }
    }
    // A delta evaluates every gate against the previous wave. Publish causes only afterwards.
    // Preserve the queue backing store for single-gate propagation chains.
    if (this.dirty.length === 1) this.dirty.pop();
    else this.dirty.length = 0;
    if (evaluations) for (const evaluation of evaluations) this.explanation.append(evaluation.event, evaluation.nets);
    if (highlight) this.lastWave = new Set(pendingNet.subarray(0, count));
    for (let k = 0; k < count; k++) {
      const net = pendingNet[k]!;
      const extended=extra?.get(net);
      if(extended) {
        if(this.high.length){this.high[net]=extended[0];this.highUnknown[net]=extended[1];}
        if(this.z.length)this.z[net]=extended[2];
      }
      this.v[net] = pendingV[k]!;
      this.u[net] = pendingU[k]!;
      for (const r of this.readers[net]!) this.mark(r);
    }
    return count > 0;
  }

  /** Run delta cycles until stable. In slow motion this is deferred to stepWave(). */
  settle(force = false) {
    if (this.slowmo && !force) return false;
    let cycles = 0;
    let changed = false;
    while (this.dirty.length && cycles < MAX_DELTA / 2) {
      if (this.wave(false)) changed = true;
      cycles++;
    }
    // Most circuits finish above without allocating diagnostic state.
    const repeated = this.dirty.length > 0 && this.observeLongRun(cycles);
    if (this.dirty.length && this.nodes.length > MAX_DELTA) this.finishLongChain();
    this.lastWave = new Set();
    this.settleFailure = this.dirty.length ? (repeated ? "feedback" : "budget") : null;
    if (this.oscillating) {
      for (const i of this.dirty) this.dirtyFlag[i] = 0;
      this.dirty = [];
    }
    return changed;
  }

  // A structural cycle alone proves nothing. A latch may be holding happily
  // while a separate feed-forward circuit runs out of evaluations. A repeated
  // work queue and exact net values, with no stateful evaluation in between,
  // do prove that the deterministic next wave will repeat the same sequence.
  // No extra waves are run. Longer periods or stateful paths stay inconclusive.
  private observeLongRun(cycles: number): boolean {
    const queue = this.dirty.slice();
    const nets = [this.v, this.u, this.high, this.highUnknown, this.z];
    const before = nets.map(values => values.slice());
    let repeated = false;
    let comparable = true;
    while (this.dirty.length && cycles < MAX_DELTA) {
      if (comparable && !repeated && this.dirty.some(i => this.nodes[i]!.def.initState)) comparable = false;
      this.wave(false);
      cycles++;
      if (!comparable || repeated || this.dirty.length !== queue.length) continue;
      if (!queue.every((id, i) => this.dirty[i] === id)) continue;
      repeated = nets.every((values, index) => {
        const original = before[index]!;
        for (let i = 0; i < values.length; i++) if (values[i] !== original[i]) return false;
        return true;
      });
    }
    return repeated;
  }

  // A signal can still be traveling down a feed-forward chain at MAX_DELTA.
  // A gate may run again when a longer branch catches up. Share a budget
  // of two evaluations per distinct node reached after the cutoff. Idle
  // gates give a feedback loop no extra time, even on a large board.
  private finishLongChain() {
    const visited = new Uint8Array(this.nodes.length);
    let budget = 0;
    while (this.dirty.length) {
      for (const i of this.dirty) {
        if (!visited[i]) {
          visited[i] = 1;
          budget += 2;
        }
      }
      budget -= this.dirty.length;
      if (budget < 0) return;
      this.wave(false);
    }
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

  /** Change an editable input in the visible workbench (switch, button, number). */
  setWord(key:string, value:bigint) {
    const node=this.nodeAt(key);
    if(!node || this.inputIsDriven(key) || node.part.kind!=="number")return;
    const word=BigInt.asUintN(Math.min(64,Number(node.props.bits)),value);
    node.state.high=Number(word>>32n);
    this.updateInput(node,Number(word&0xffffffffn));
  }

  driveInputs(values:ReadonlyMap<string,number|bigint|null>){
    this.action++;
    this.delta=0;
    for(const [key,value] of values) {
      const node=this.nodeAt(key);
      if(!node || (node.def.boundary!=="input"&&node.part.kind!=="clock")) continue;
      node.state.floating=value===null;
      node.state.high=typeof value==="bigint"?Number(value>>32n):0;
      node.state.value=typeof value==="bigint"?Number(value&0xffffffffn):(value??0)>>>0;
      this.mark(this.nodes.indexOf(node));
    }
    this.settle(true);
    this.emit();
  }

  setInput(key: string, value: number) {
    if (this.inputIsDriven(key)) return;
    this.updateInput(this.nodeAt(key), value);
  }

  /** Write one word of a RAM occurrence's live contents (Logisim's poke), then re-evaluate it. */
  pokeMemory(key: string, address: number, value: number | bigint) {
    return this.pokeWords(key,address,[value]);
  }

  /** A pasted block is one edit. Validate first, then settle once for the whole block. */
  pokeWords(key:string,address:number,values:readonly (number|bigint)[]){
    const node = this.nodeByKey.get(key);
    const mem = node?.state.mem;
    if (!node || node.part.kind !== "ram" || !mem || !Number.isInteger(address) || address < 0 || !values.length || address + values.length > mem.length) return false;
    const limit = 1n << BigInt(Number(node.props.bits));
    if (values.some(v => (typeof v === "number" && !Number.isSafeInteger(v)) || v < 0 || v >= limit)) return false;
    const {upper,memu}=node.state;
    if (limit > 0x100000000n && !upper?.mem) return false;
    this.action++;
    this.delta = 0;
    values.forEach((v,i)=>{
      const word=BigInt(v);
      const at=address+i;
      mem[at]=Number(word & 0xffffffffn);
      if(memu)memu[at]=0;
      if(upper?.mem)upper.mem[at]=Number(word>>32n);
      if(upper?.memu)upper.memu[at]=0;
    });
    this.mark(this.nodes.indexOf(node));
    this.settle();
    if (!this.slowmo) this.record();
    this.emit();
    return true;
  }

  /** Restore a canonical machine input without confusing it with a same-named visible pin. */
  setNodeInput(key: string, value: number) {
    this.updateInput(this.nodeByKey.get(key), value);
  }

  private updateInput(node: SimNode | undefined, value: number) {
    if (!node) return;
    this.action++;
    this.delta = 0;
    node.state.floating=false;
    node.state.value = value >>> 0;
    this.mark(this.nodes.indexOf(node));
    this.settle();
    if (!this.slowmo) this.record();
    this.emit();
  }

  getInput(key: string) {
    if (this.inputIsDriven(key)) return this.value(this.netAt(key, "o", "out"), 32).v;
    return (this.nodeAt(key)?.state.value as number | undefined) ?? 0;
  }

  hasClock() {
    return this.clocks.length > 0;
  }

  /** Half a clock period: every clock flips. */
  private clockEdge() {
    this.action++;
    this.delta = 0;
    for (const i of this.clocks) {
      const n = this.nodes[i]!;
      n.state.value = (n.state.value ?? 0) ^ 1;
      this.mark(i);
    }
    this.ticks++;
    this.settle();
  }

  tick() {
    this.clockEdge();
    if (!this.slowmo) this.record();
    this.emit();
  }

  // Replay a bounded run without publishing hundreds of intermediate React
  // updates. Observers see each settled edge. Keep periodic rewind points.
  runEdges(count: number, after?: () => boolean, samples = 200) {
    if (this.slowmo || this.busy || !Number.isSafeInteger(count) || count <= 0) return;
    const interval = Math.max(1, Math.ceil(count / Math.max(1,samples)));
    for (let i = 1; i <= count; i++) {
      this.clockEdge();
      if (this.oscillating || after?.()) break;
      if (i < count && i % interval === 0) this.record();
    }
    this.record();
    this.emit();
  }

  /** Reset all memory (flip-flops, registers, RAM) and clocks; keep switch positions. */
  reset() {
    this.timeline?.clear(this);
    this.explanation.clear();
    this.action++;
    this.delta = 0;
    this.nodes.forEach((n, i) => {
      // Keep held input values, but re-drive their nets after every net is cleared below.
      if (n.part.kind !== "switch" && n.part.kind !== "number") n.state = n.def.initState?.(n.props) ?? {};
      this.mark(i);
    });
    this.z.fill(0);
    this.high.fill(0);
    this.highUnknown.fill(0);
    for (let i = 0; i < this.u.length; i++) {
      if(this.netWidth[i]!>32)this.highUnknown[i]=mask(this.netWidth[i]!-32);
      this.u[i] = mask(this.netWidth[i]!);
      this.v[i] = 0;
    }
    this.ticks = 0;
    this.history = [];
    this.initializeNets();
    this.record();
    this.emit();
  }

  notify() {
    this.emit();
  }

  /* ---------- Waveforms ---------- */

  private buildTraces() {
    const traces: Trace[] = [];
    const parts = [...(this.viewedContext ?? this.root).circuit.parts].sort((a, b) => a.y - b.y || a.x - b.x);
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
      const width = net >= 0 ? this.netWidth[net]! : Number(propsOf(p).bits ?? 1);
      traces.push({ key: `${this.viewedContext?.path ?? ""}${p.id}`, label: p.label || fallback, width, net, kind: p.kind });
    }
    counters = {};
    const sameTraces =
      traces.length === this.traces.length && traces.every((t, i) => t.key === this.traces[i]!.key && t.width === this.traces[i]!.width);
    this.traces = traces;
    if (!sameTraces) this.history = [];
  }

  record(capture=true) {
    if(capture)this.timeline?.capture(this);
    if (!this.history.length) this.historyOrigin = this.recorded;
    this.recorded++;
    this.history.push(sampleTraces(this));
    if (this.history.length > this.historyLimit) this.history.splice(0, this.history.length - this.historyLimit);
  }

  /* ---------- Stats ---------- */

  /** Gates, transistors and the critical path depend only on the compiled structure: computed once per compile. */
  stats() {
    if (this.statsFor !== this.nodes) {
      this.statsCache = this.computeStats();
      this.statsFor = this.nodes;
    }
    return { ...this.statsCache!, path: [...this.statsCache!.path] };
  }
  private statsFor: SimNode[] | null = null;
  private statsCache: ReturnType<Engine["computeStats"]> | null = null;

  private computeStats() {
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
    // A valid path can span thousands of gates in reverse placement order.
    // Visit sources first, treating a back edge as zero additional depth.
    const pending: number[] = [];
    const visit = (start: number): number => {
      pending.push(start);
      while (pending.length) {
        const i = pending[pending.length - 1]!;
        const n = this.nodes[i]!;
        if (depth[i]! >= 0) {
          pending.pop();
          continue;
        }
        if (sequential(n)) {
          depth[i] = 0;
          pending.pop();
          continue;
        }
        if (!onStack[i]) {
          onStack[i] = 1;
          for (let j = n.ins.length - 1; j >= 0; j--) {
            const source = producer[n.ins[j]!] ?? -1;
            if (source < 0 || depth[source]! >= 0) continue;
            if (onStack[source]) loops = true;
            else pending.push(source);
          }
          continue;
        }
        let d = 0;
        for (const net of n.ins) {
          const source = producer[net] ?? -1;
          if (source >= 0) d = Math.max(d, depth[source]!);
        }
        depth[i] = d + (n.def.isGate ? 1 : n.def.category === "wiring" ? 0 : 2);
        onStack[i] = 0;
        pending.pop();
      }
      return depth[start]!;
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
