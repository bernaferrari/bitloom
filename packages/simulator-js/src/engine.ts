import { and2, not1, or2, resolveDrivers, xor2, xnor2, type Logic } from "./logic";
import {
  defaultCodeBlockSource,
  evalCodeBlock,
  layoutCodeBlock,
  parseCodeBlock,
} from "./codeBlock";

function defaultCodeSource(): string {
  return defaultCodeBlockSource();
}

/** Tiny bit-expression evaluator for CODE gates (and/or/xor/not + ids). */
function evalSimple(expr: string, env: Record<string, Logic>): Logic {
  const e = expr.trim();
  // not
  const notm = e.match(/^not\s+(.+)$/i) || e.match(/^[!~]\s*(.+)$/);
  if (notm) {
    const v = evalSimple(notm[1]!, env);
    if (v === "1") return "0";
    if (v === "0") return "1";
    return "X";
  }
  // binary split on or/and/xor at top level
  for (const [re, op] of [
    [/\s+or\s+/i, "or"],
    [/\s+and\s+/i, "and"],
    [/\s+xor\s+/i, "xor"],
    [/\s*\|\|\s*/, "or"],
    [/\s*&&\s*/, "and"],
    [/\s*\^\s*/, "xor"],
  ] as const) {
    const parts = e.split(re);
    if (parts.length > 1) {
      return parts
        .map((p) => evalSimple(p, env))
        .reduce((a, b) => {
          if (op === "and") return and2(a, b);
          if (op === "or") return or2(a, b);
          return xor2(a, b);
        });
    }
  }
  if (e === "1" || e.toLowerCase() === "true") return "1";
  if (e === "0" || e.toLowerCase() === "false") return "0";
  // paren
  if (e.startsWith("(") && e.endsWith(")")) return evalSimple(e.slice(1, -1), env);
  const key = Object.keys(env).find((k) => k === e || k.toLowerCase() === e.toLowerCase());
  return key ? env[key]! : "X";
}

export type GateKind =
  | "AND"
  | "OR"
  | "NOT"
  | "XOR"
  | "XNOR"
  | "NAND"
  | "NOR"
  | "MUX2"
  | "INPUT"
  | "OUTPUT"
  | "BUF"
  | "TRI"
  | "PULL"
  | "DEMUX12"
  | "DECODER24"
  | "HALFADD"
  | "ODDPARITY"
  | "ADDER"
  | "DEMUX"
  | "COMPARATOR"
  | "SPLITTER"
  | "BITEXTENDER"
  | "LED"
  | "PROBE"
  | "HEXDIG"
  | "SEVENSEG"
  | "BITBAR"
  | "SCOPE"
  | "ASSERT"
  | "LABEL"
  | "VIA"
  | "CLOCK"
  | "REGISTER"
  | "DFF"
  | "TFF"
  | "JKFF"
  | "LATCH"
  | "SR"
  | "COUNTER"
  | "SHIFTREG4"
  | "ROM4"
  | "PLA"
  | "RAM8"
  | "CODE";

export type Gate = {
  id: string;
  kind: GateKind;
  inputs: string[];
  output: string;
  /** Optional transport delay in picoseconds (timed mode). */
  delayPs?: number;
  drive?: Logic;
  /** Multi-output nodes for CODE blocks (includes `output` as first). */
  outputs?: string[];
  /** Source body for CODE evaluation. */
  code?: string;
  inNames?: string[];
  outNames?: string[];
  /** SPLITTER: combined-end (trunk) bit width; legs carry width/fanout bits each. */
  width?: number;
  /** SPLITTER: number of fan-out legs. */
  fanout?: number;
  /** BITEXTENDER: input bit width. */
  inWidth?: number;
  /** BITEXTENDER: output bit width. */
  outWidth?: number;
  /** BITEXTENDER: extend by sign bit (false = zero-fill). */
  sign?: boolean;
};

export type Netlist = {
  gates: Gate[];
  nodes: string[];
};

/** Causal why payload for MIT-style signal interrogation. */
export type NodeExplanation = {
  summary: string;
  value: Logic;
  node: string;
  drivers: {
    gateId: string;
    kind: string;
    contribution: Logic;
    drive?: Logic;
    /** Fan-in nets for causal walk (MIT Why). */
    inputs?: { node: string; value: Logic }[];
  }[];
  fanoutGateIds?: string[];
};

export type StepResult = {
  deltas: number;
  changed: string[];
  oscillation: boolean;
  values: Record<string, Logic>;
  stats?: Record<string, number>;
  /** Simulation time advanced this step (ps), timed mode only. */
  timePs?: number;
  transitions?: TimedEvent[];
};

export type TimedEvent = { timePs: number; gateId: string; value: Logic; node: string };
function isEdgeSeq(kind: string): boolean {
  return (
    kind === "REGISTER" ||
    kind === "DFF" ||
    kind === "TFF" ||
    kind === "JKFF" ||
    kind === "COUNTER" ||
    kind === "SHIFTREG4"
  );
}

function clkInput(gate: Gate): string | undefined {
  if (gate.kind === "JKFF") return gate.inputs[2];
  if (gate.kind === "COUNTER") return gate.inputs[0];
  return gate.inputs[1];
}

function sampleEdgeNext(gate: Gate, get: (n: string) => Logic, prevQ: Logic): Logic {
  const reset = gate.inputs[2] ? get(gate.inputs[2]) : "0";
  if ((gate.kind === "REGISTER" || gate.kind === "DFF") && reset === "1") return "0";
  if ((gate.kind === "REGISTER" || gate.kind === "DFF") && reset !== "0") return "X";
  const q = prevQ === "X" || prevQ === "Z" ? "0" : prevQ;
  if (gate.kind === "TFF") {
    const t = gate.inputs[0] ? get(gate.inputs[0]) : "0";
    if (t === "1") return not1(q);
    if (t === "0") return q;
    return "X";
  }
  if (gate.kind === "COUNTER") {
    // Two-bit saturating counter: count lives in gate.code as "0".."3".
    // The next count is stashed here (sampled once per rising edge) and the
    // eval arm publishes it, so fanout re-evaluation cannot double-count.
    const outs = gate.outputs?.length ? gate.outputs : [gate.output];
    const q0 = get(outs[0]!);
    const q1 = get(outs[1] ?? outs[0]!);
    const count = (q1 === "1" ? 2 : 0) + (q0 === "1" ? 1 : 0);
    const next = Math.min(count + 1, 3);
    gate.code = String(next);
    return next & 1 ? "1" : "0";
  }
  if (gate.kind === "SHIFTREG4") {
    // Four-bit shift-left register: bits live in gate.code as q0q1q2q3.
    // Sample the shifted word once per rising edge; eval publishes it.
    const outs = gate.outputs?.length ? gate.outputs : [gate.output];
    const d = gate.inputs[0] ? get(gate.inputs[0]) : "X";
    gate.code = [d === "0" || d === "1" ? d : "X", get(outs[0]!), get(outs[1]!), get(outs[2]!)]
      .join("")
      .slice(0, 4);
    return gate.code[0] as Logic;
  }
  if (gate.kind === "JKFF") {
    const j = gate.inputs[0] ? get(gate.inputs[0]) : "0";
    const k = gate.inputs[1] ? get(gate.inputs[1]) : "0";
    if (j === "0" && k === "0") return q;
    if (j === "0" && k === "1") return "0";
    if (j === "1" && k === "0") return "1";
    if (j === "1" && k === "1") return not1(q);
    return "X";
  }
  return gate.inputs[0] ? get(gate.inputs[0]) : "X";
}

const MAX_DELTA = 10_000;

export class JsEngine {
  private netlist: Netlist;
  private values = new Map<string, Logic>();
  private drives = new Map<string, Map<string, Logic>>();
  private fanout = new Map<string, number[]>();
  private queue: number[] = [];
  private inQueue = new Set<number>();
  /** When true, gate.delayPs schedules output updates on a time wheel. */
  private timed = false;
  private prevClk = new Map<string, Logic>();
  /** Sampled D at start of posedge batch (non-blocking FF model). */
  private regSample: Map<string, Logic> | null = null;
  private timePs = 0;
  private wheel: TimedEvent[] = [];
  private defaultDelayPs = 100;
  /** Freeze edge flops during combo settle so next-state sees old Q. */
  private holdRegisters = false;

  constructor(netlist: Netlist, opts?: { timed?: boolean; defaultDelayPs?: number }) {
    this.timed = !!opts?.timed;
    if (opts?.defaultDelayPs != null) this.defaultDelayPs = opts.defaultDelayPs;
    this.netlist = {
      gates: netlist.gates.map((g) => ({ ...g, inputs: [...g.inputs] })),
      nodes: [...netlist.nodes],
    };
    for (const n of this.netlist.nodes) this.values.set(n, "X");
    for (const g of this.netlist.gates) {
      if (!this.values.has(g.output)) this.values.set(g.output, "X");
      for (const o of g.outputs ?? []) if (!this.values.has(o)) this.values.set(o, "X");
      for (const i of g.inputs) if (!this.values.has(i)) this.values.set(i, "X");
      // Sequential elements power up low — avoids X-poisoned feedback on first delta
      if (isEdgeSeq(g.kind) || g.kind === "LATCH" || g.kind === "SR" || g.kind === "RAM8")
        this.values.set(g.output, "0");
      for (const o of g.outputs ?? []) {
        if (isEdgeSeq(g.kind)) this.values.set(o, "0");
      }
    }
    this.netlist.gates.forEach((g, idx) => {
      for (const inp of g.inputs) {
        const list = this.fanout.get(inp) ?? [];
        list.push(idx);
        this.fanout.set(inp, list);
      }
      this.enqueue(idx);
    });
  }

  private enqueue(idx: number) {
    if (!this.inQueue.has(idx)) {
      this.inQueue.add(idx);
      this.queue.push(idx);
    }
  }

  /** Force a node value (e.g. ring-counter seed). */
  preloadNode(node: string, value: Logic): void {
    this.values.set(node, value);
  }

  setInput(gateId: string, value: Logic): void {
    const idx = this.netlist.gates.findIndex((g) => g.id === gateId);
    if (idx < 0) throw new Error(`unknown gate ${gateId}`);
    const g = this.netlist.gates[idx]!;
    if (g.kind !== "INPUT" && g.kind !== "CLOCK")
      throw new Error(`gate ${gateId} is not INPUT/CLOCK`);
    g.drive = value;
    this.enqueue(idx);
  }

  scheduleInput(gateId: string, value: Logic, timePs: number): void {
    const gate = this.netlist.gates.find((candidate) => candidate.id === gateId);
    if (!gate || (gate.kind !== "INPUT" && gate.kind !== "CLOCK"))
      throw new Error(`gate ${gateId} is not INPUT/CLOCK`);
    this.wheel.push({ timePs, gateId, node: gate.output, value });
    this.wheel.sort((a, b) => a.timePs - b.timePs || a.gateId.localeCompare(b.gateId));
  }

  get(node: string): Logic {
    return this.values.get(node) ?? "X";
  }

  /**
   * Causal "why does this net have this value?" — drive resolution + driving gates.
   * Summary is English; UI localizes/humanizes for display.
   */
  explain(node: string): NodeExplanation {
    const value = this.get(node);
    const drivers: NodeExplanation["drivers"] = [];
    for (const g of this.netlist.gates) {
      // An aliased OUTPUT observes this net; it never drives it.
      if (g.kind === "OUTPUT" && g.inputs[0] === g.output) continue;
      const outs = [g.output, ...(g.outputs ?? [])];
      if (!outs.includes(node)) continue;
      // contribution: current drive this gate pushes onto the net
      let contribution: Logic = "X";
      if (g.kind === "INPUT" || g.kind === "CLOCK") contribution = g.drive ?? this.get(g.output);
      else if (g.kind === "OUTPUT" || g.kind === "BUF" || g.kind === "LED" || g.kind === "PROBE")
        contribution = g.inputs[0] ? this.get(g.inputs[0]) : "X";
      else contribution = this.get(g.output);
      drivers.push({
        gateId: g.id,
        kind: g.kind,
        contribution,
        drive: contribution,
        inputs: (g.inputs ?? []).map((n) => ({ node: n, value: this.get(n) })),
      });
    }
    // Also surface fan-in gates that write via multi-output? already covered.
    const driveMap = this.drives.get(node);
    if (driveMap && driveMap.size) {
      for (const [gateId, contribution] of driveMap) {
        if (!drivers.some((d) => d.gateId === gateId)) {
          const g = this.netlist.gates.find((x) => x.id === gateId);
          if (g?.kind === "OUTPUT" && g.inputs[0] === g.output) continue;
          drivers.push({
            gateId,
            kind: g?.kind ?? "?",
            contribution,
            drive: contribution,
            inputs: (g?.inputs ?? []).map((n) => ({ node: n, value: this.get(n) })),
          });
        }
      }
    }

    let summary: string;
    if (drivers.length === 0) {
      summary =
        value === "Z" || value === "X"
          ? `${node} is ${value} with no recorded drivers — floating or not yet settled.`
          : `${node} is ${value} but no gate output maps to this net.`;
    } else if (value === "1") {
      const who = drivers
        .filter((d) => d.contribution === "1")
        .map((d) => `${d.kind}:${d.gateId}`)
        .join(", ");
      summary = who
        ? `${node} is 1. Strong-1 driver(s): ${who}.`
        : `${node} is 1 after resolution among ${drivers.length} driver(s): ${drivers.map((d) => `${d.kind}=${d.contribution}`).join(", ")}.`;
    } else if (value === "0") {
      const who = drivers
        .filter((d) => d.contribution === "0")
        .map((d) => `${d.kind}:${d.gateId}`)
        .join(", ");
      summary = who
        ? `${node} is 0. Driver(s) holding low: ${who}.`
        : `${node} is 0 after resolution among ${drivers.length} driver(s): ${drivers.map((d) => `${d.kind}=${d.contribution}`).join(", ")}.`;
    } else if (value === "X") {
      const highs = drivers.filter((d) => d.contribution === "1");
      const lows = drivers.filter((d) => d.contribution === "0");
      if (highs.length > 0 && lows.length > 0) {
        const h = highs.map((d) => `${d.kind}:${d.gateId}`).join(", ");
        const l = lows.map((d) => `${d.kind}:${d.gateId}`).join(", ");
        summary = `${node} is X — contention: strong-1 (${h}) fights strong-0 (${l}). Remove or isolate one driver; two gates may not legally fight on one net.`;
      } else {
        summary = `${node} is X (contention or unknown). Drivers: ${drivers.map((d) => `${d.kind}:${d.gateId}=${d.contribution}`).join(", ") || "none"}.`;
      }
    } else {
      summary = `${node} is Z (undriven/high-Z). Check wires into this net.`;
    }

    // Gate-aware pedagogy for single producer
    if (drivers.length === 1) {
      const d = drivers[0]!;
      const g = this.netlist.gates.find((x) => x.id === d.gateId);
      if (g) {
        const ins = (g.inputs ?? []).map((n) => `${n}=${this.get(n)}`).join(", ");
        if (g.kind === "XNOR") {
          summary = `${node} is ${value} from XNOR(${ins || "…"}). Equality: Y=1 iff inputs match.`;
        } else if (g.kind === "XOR") {
          summary = `${node} is ${value} from XOR(${ins || "…"}). Parity: Y=1 iff inputs differ.`;
        } else if (g.kind === "AND" || g.kind === "NAND") {
          summary = `${node} is ${value} from ${g.kind}(${ins || "…"}). AND needs all inputs 1 to rise.`;
        } else if (g.kind === "OR" || g.kind === "NOR") {
          summary = `${node} is ${value} from ${g.kind}(${ins || "…"}). OR rises if any input is 1.`;
        } else if (g.kind === "NOT") {
          summary = `${node} is ${value} from NOT(${ins || "…"}).`;
        } else if (g.kind === "MUX2") {
          summary = `${node} is ${value} from MUX2(${ins || "…"}). S picks B when 1, else A.`;
        } else if (g.kind === "REGISTER") {
          summary = `${node} is ${value} from REGISTER (sampled on clock edge; holds between edges).`;
        }
      }
    }

    const fanoutGateIds = this.netlist.gates
      .filter((gate) => gate.inputs.includes(node))
      .map((gate) => gate.id);
    return { summary, value, node, drivers, fanoutGateIds };
  }

  valuesObject(): Record<string, Logic> {
    const out: Record<string, Logic> = {};
    for (const [k, v] of this.values) out[k] = v;
    return out;
  }

  settle(): StepResult {
    let deltas = 0;
    const changedAll = new Set<string>();
    let oscillation = false;

    // 1) Apply INPUT/CLOCK drives
    {
      const batch = this.queue.splice(0, this.queue.length);
      this.inQueue.clear();
      for (const idx of batch) {
        const g = this.netlist.gates[idx]!;
        if (g.kind === "INPUT" || g.kind === "CLOCK") {
          const ch = this.evalGate(idx);
          if (ch) {
            for (const node of ch) {
              changedAll.add(node);
              for (const gidx of this.fanout.get(node) ?? []) this.enqueue(gidx);
            }
          }
        } else {
          this.enqueue(idx);
        }
      }
      deltas += 1;
    }

    // 2) Combinational settle with edge flops frozen (hold Q) so D next-state uses old Q
    this.holdRegisters = true;
    const frozenFlops: number[] = [];
    {
      let guard = 0;
      while (this.queue.length > 0 && guard++ < MAX_DELTA) {
        const batch = this.queue.splice(0, this.queue.length);
        this.inQueue.clear();
        let batchChanged = false;
        for (const idx of batch) {
          const g = this.netlist.gates[idx]!;
          if (isEdgeSeq(g.kind)) {
            // Frozen during the combo settle; requeued for the phase-4 commit
            // below so a woken flop still publishes its held/resolved Q
            // (mirrors the Rust engine sampling every woken edge flop) even
            // when no clock edge fires.
            frozenFlops.push(idx);
            continue;
          }
          const ch = this.evalGate(idx);
          if (ch) {
            for (const node of ch) {
              changedAll.add(node);
              batchChanged = true;
              for (const gidx of this.fanout.get(node) ?? []) {
                if (!isEdgeSeq(this.netlist.gates[gidx]?.kind ?? "AND")) this.enqueue(gidx);
              }
            }
          }
        }
        deltas += 1;
        if (!batchChanged && this.queue.length === 0) break;
      }
      if (this.queue.length > 0) oscillation = true;
    }
    this.holdRegisters = false;
    this.queue.length = 0;
    this.inQueue.clear();
    for (const idx of frozenFlops) this.enqueue(idx);

    // 3) Sample next-state on rising edges (non-blocking)
    const samples = new Map<string, Logic>();
    let anyRise = false;
    for (let i = 0; i < this.netlist.gates.length; i++) {
      const g = this.netlist.gates[i]!;
      if (!isEdgeSeq(g.kind)) continue;
      const clkN = clkInput(g);
      const clk = clkN ? this.get(clkN) : "0";
      const prev = this.prevClk.get(g.id) ?? "0";
      if (prev === "0" && clk === "1") {
        anyRise = true;
        samples.set(
          g.id,
          sampleEdgeNext(g, (n) => this.get(n), this.values.get(g.output) ?? "0"),
        );
      }
    }
    if (anyRise) {
      this.regSample = samples;
      for (let i = 0; i < this.netlist.gates.length; i++) {
        if (isEdgeSeq(this.netlist.gates[i]!.kind)) this.enqueue(i);
      }
    }

    // 4) Commit registers + any remaining combo
    while (this.queue.length > 0) {
      if (deltas >= MAX_DELTA) {
        oscillation = true;
        break;
      }
      const batch = this.queue.splice(0, this.queue.length);
      this.inQueue.clear();
      let batchChanged = false;
      for (const idx of batch) {
        const ch = this.evalGate(idx);
        if (ch) {
          for (const node of ch) {
            changedAll.add(node);
            batchChanged = true;
            for (const gidx of this.fanout.get(node) ?? []) this.enqueue(gidx);
          }
        }
      }
      deltas += 1;
      if (!batchChanged && this.queue.length === 0) break;
    }

    for (const g of this.netlist.gates) {
      if (!isEdgeSeq(g.kind)) continue;
      const clkN = clkInput(g);
      const clk = clkN ? this.get(clkN) : "0";
      this.prevClk.set(g.id, clk);
    }
    this.regSample = null;

    return {
      deltas,
      changed: [...changedAll].sort(),
      oscillation,
      values: this.valuesObject(),
      timePs: this.timePs,
    };
  }

  private evalGate(idx: number): string[] | null {
    const gate = this.netlist.gates[idx]!;
    // OUTPUT is an observation point, not a second electrical driver. The
    // editor's output component aliases its input/output node; recording its
    // sampled value as a drive leaves the old sample behind across timed
    // reruns and resolves a legitimate 0/1 transition as contention (X).
    // Keep synthetic netlists with a distinct output node compatible by only
    // suppressing the aliased form.
    if (gate.kind === "OUTPUT" && gate.inputs.length > 0 && gate.output === gate.inputs[0]) {
      return null;
    }
    let out: Logic = "X";
    switch (gate.kind) {
      case "INPUT":
        out = gate.drive ?? "X";
        break;
      case "OUTPUT":
      case "BUF":
        out = gate.inputs[0] ? this.get(gate.inputs[0]) : "X";
        break;
      case "NOT":
        out = not1(gate.inputs[0] ? this.get(gate.inputs[0]) : "X");
        break;
      case "AND":
        out = gate.inputs.map((n) => this.get(n)).reduce((a, b) => and2(a, b));
        break;
      case "OR":
        out = gate.inputs.map((n) => this.get(n)).reduce((a, b) => or2(a, b));
        break;
      case "XOR":
        out = gate.inputs.map((n) => this.get(n)).reduce((a, b) => xor2(a, b));
        break;
      case "XNOR":
        out = gate.inputs.map((n) => this.get(n)).reduce((a, b) => xnor2(a, b));
        break;
      case "MUX2": {
        const a = gate.inputs[0] ? this.get(gate.inputs[0]) : "X";
        const b = gate.inputs[1] ? this.get(gate.inputs[1]) : "X";
        const s = gate.inputs[2] ? this.get(gate.inputs[2]) : "0";
        out = s === "1" ? b : s === "0" ? a : "X";
        break;
      }
      case "NAND":
        out = not1(gate.inputs.map((n) => this.get(n)).reduce((a, b) => and2(a, b)));
        break;
      case "NOR":
        out = not1(gate.inputs.map((n) => this.get(n)).reduce((a, b) => or2(a, b)));
        break;
      case "TRI": {
        const a = gate.inputs[0] ? this.get(gate.inputs[0]) : "X";
        const en = gate.inputs[1] ? this.get(gate.inputs[1]) : "0";
        out = en === "1" ? a : en === "0" ? "Z" : "X";
        break;
      }
      case "PULL":
        // Weak resistor modeled as constant drive (alone fills Z; fights → X via resolve).
        out = gate.drive === "0" ? "0" : "1";
        break;
      case "ROM4":
      // Scalar PLA subset: the programmed table is the entire semantics,
      // identical lookup contract to ROM4 (word i of `code` = output for
      // address i; absent keeps the 1010 default).
      case "PLA": {
        const a1 = gate.inputs[0] ? this.get(gate.inputs[0]) : "0";
        const a0 = gate.inputs[1] ? this.get(gate.inputs[1]) : "0";
        if ((a1 !== "0" && a1 !== "1") || (a0 !== "0" && a0 !== "1")) {
          out = "X";
          break;
        }
        const idx = (a1 === "1" ? 2 : 0) + (a0 === "1" ? 1 : 0);
        const bits = (gate.code && /^[01]{4}$/.test(gate.code) ? gate.code : "1010").split("");
        out = (bits[idx] as Logic) ?? "0";
        break;
      }
      case "RAM8": {
        // inputs: a2,a1,a0,we,d — storage in gate.code as 8-char 0/1/X string
        // (X marks a cell poisoned by unknown data-on-write).
        const bits = (gate.code && /^[01X]{8}$/.test(gate.code) ? gate.code : "00000000").split(
          "",
        ) as Logic[];
        const a2 = gate.inputs[0] ? this.get(gate.inputs[0]) : "0";
        const a1 = gate.inputs[1] ? this.get(gate.inputs[1]) : "0";
        const a0 = gate.inputs[2] ? this.get(gate.inputs[2]) : "0";
        const we = gate.inputs[3] ? this.get(gate.inputs[3]) : "0";
        const d = gate.inputs[4] ? this.get(gate.inputs[4]) : "0";
        if ([a2, a1, a0].some((v) => v !== "0" && v !== "1")) {
          out = "X";
          break;
        }
        const idx = (a2 === "1" ? 4 : 0) + (a1 === "1" ? 2 : 0) + (a0 === "1" ? 1 : 0);
        if (we !== "0" && we !== "1") {
          out = "X";
          break;
        }
        if (we === "1") {
          // X/Z data-on-write poisons the addressed cell: it reads X until
          // overwritten with a known value (documented four-state rule).
          bits[idx] = d === "0" || d === "1" ? d : "X";
          gate.code = bits.join("");
        }
        out = bits[idx] ?? "0";
        break;
      }
      case "LED":
      case "PROBE":
      case "HEXDIG":
      case "SEVENSEG":
      case "BITBAR":
      case "SCOPE":
      case "ASSERT":
      case "LABEL":
      case "VIA":
        out = gate.inputs[0] ? this.get(gate.inputs[0]) : "X";
        break;
      case "CLOCK":
        // level held by drive; host toggles via setInput-like API using drive field
        out = gate.drive ?? "0";
        break;
      case "REGISTER":
      case "DFF":
      case "TFF":
      case "JKFF": {
        // Posedge FF, non-blocking: capture sampled next on 0→1 (see settle)
        const qNode = gate.output;
        const prevQ = this.values.get(qNode) ?? "0";
        if (this.holdRegisters) {
          out = prevQ === "X" || prevQ === "Z" ? "0" : prevQ;
          break;
        }
        const clk = clkInput(gate) ? this.get(clkInput(gate)!) : "0";
        const prevClk = this.prevClk.get(gate.id) ?? "0";
        const rise = prevClk === "0" && clk === "1";
        const sampled = this.regSample?.get(gate.id);
        const d = sampled !== undefined ? sampled : sampleEdgeNext(gate, (n) => this.get(n), prevQ);
        out = rise ? d : prevQ === "X" || prevQ === "Z" ? "0" : prevQ;
        break;
      }
      case "LATCH": {
        const d = gate.inputs[0] ? this.get(gate.inputs[0]) : "X";
        const en = gate.inputs[1] ? this.get(gate.inputs[1]) : "0";
        const prevQ = this.values.get(gate.output) ?? "0";
        if (en === "1") out = d;
        else if (en === "0") out = prevQ === "X" || prevQ === "Z" ? "0" : prevQ;
        else out = "X";
        break;
      }
      case "COUNTER":
      case "SHIFTREG4":
      case "CODE": {
        // evaluated below with multi-output writeback
        break;
      }
      case "SR": {
        const s = gate.inputs[0] ? this.get(gate.inputs[0]) : "0";
        const r = gate.inputs[1] ? this.get(gate.inputs[1]) : "0";
        const prevQ = this.values.get(gate.output) ?? "0";
        if (s === "1" && r === "1") out = "X";
        else if (s === "1") out = "1";
        else if (r === "1") out = "0";
        else out = prevQ === "X" || prevQ === "Z" ? "0" : prevQ;
        break;
      }
      case "ODDPARITY": {
        // N-input odd parity: 1 when an odd count of inputs is 1; Z counts
        // as neither 0 nor 1, so any X or Z input makes parity undecidable → X.
        const bits = gate.inputs.map((n) => this.get(n));
        out = bits.some((v) => v === "X" || v === "Z")
          ? "X"
          : bits.filter((v) => v === "1").length % 2 === 1
            ? "1"
            : "0";
        break;
      }
      case "DEMUX12":
      case "DECODER24":
      case "HALFADD":
      case "ADDER":
      case "DEMUX":
      case "COMPARATOR":
      case "SPLITTER":
      case "BITEXTENDER":
      case "CODE": {
        // evaluated below with multi-output writeback
        break;
      }
    }
    if (gate.kind === "CODE") {
      return this.evalCodeGate(gate);
    }
    if (
      gate.kind === "DEMUX12" ||
      gate.kind === "DECODER24" ||
      gate.kind === "HALFADD" ||
      gate.kind === "ADDER" ||
      gate.kind === "DEMUX" ||
      gate.kind === "COMPARATOR" ||
      gate.kind === "SPLITTER" ||
      gate.kind === "BITEXTENDER" ||
      gate.kind === "COUNTER" ||
      gate.kind === "SHIFTREG4"
    ) {
      return this.evalMultiOut(gate);
    }

    const node = gate.output;
    if (
      this.timed &&
      gate.kind !== "INPUT" &&
      gate.kind !== "OUTPUT" &&
      gate.kind !== "CLOCK" &&
      gate.kind !== "LED" &&
      gate.kind !== "PROBE" &&
      gate.kind !== "HEXDIG" &&
      gate.kind !== "SEVENSEG" &&
      gate.kind !== "BITBAR" &&
      gate.kind !== "SCOPE" &&
      gate.kind !== "ASSERT" &&
      gate.kind !== "LABEL"
    ) {
      const dly = gate.delayPs ?? this.defaultDelayPs;
      // Transport events carry this gate's contribution. Resolution happens
      // atomically when all events at the timestamp are committed.
      this.wheel.push({ timePs: this.timePs + dly, node, value: out, gateId: gate.id });
      this.wheel.sort((a, b) => a.timePs - b.timePs || a.gateId.localeCompare(b.gateId));
      return null;
    }
    let m = this.drives.get(node);
    if (!m) {
      m = new Map();
      this.drives.set(node, m);
    }
    m.set(gate.id, out);
    const resolved = resolveDrivers([...m.values()]);
    const prev = this.values.get(node);
    this.values.set(node, resolved);
    return prev !== resolved ? [node] : null;
  }

  setTimed(on: boolean, defaultDelayPs = 100) {
    this.timed = on;
    this.defaultDelayPs = defaultDelayPs;
    if (!on) this.wheel = [];
  }

  getTimePs() {
    return this.timePs;
  }

  isTimed() {
    return this.timed;
  }

  /** Commit next timed event batch and re-propagate. */
  settleTimed(maxEvents = 10_000): StepResult {
    this.timed = true;
    // First schedule from current queue with delays
    this.settle();
    let deltas = 0;
    const changedAll = new Set<string>();
    let events = 0;
    const transitions: TimedEvent[] = [];
    while (this.wheel.length && events < maxEvents) {
      const t0 = this.wheel[0]!.timePs;
      this.timePs = t0;
      const batch = [];
      while (this.wheel.length && this.wheel[0]!.timePs === t0) batch.push(this.wheel.shift()!);
      const affected = new Map<string, TimedEvent>();
      for (const ev of batch) {
        let m = this.drives.get(ev.node);
        if (!m) {
          m = new Map();
          this.drives.set(ev.node, m);
        }
        m.set(ev.gateId, ev.value);
        affected.set(ev.node, ev);
      }
      for (const [node, ev] of affected) {
        const prev = this.values.get(node);
        const m = this.drives.get(node)!;
        const resolved = resolveDrivers([...m.values()]);
        if (prev !== resolved) {
          this.values.set(node, resolved);
          changedAll.add(node);
          transitions.push({ ...ev, value: resolved });
          for (const gidx of this.fanout.get(node) ?? []) this.enqueue(gidx);
        }
      }
      // propagate combinational scheduling for newly dirty gates
      this.settle();
      deltas += 1;
      events += batch.length;
      if (this.wheel.length === 0 && this.queue.length === 0) break;
    }
    return {
      deltas,
      changed: [...changedAll].sort(),
      oscillation: events >= maxEvents,
      values: this.valuesObject(),
      timePs: this.timePs,
      transitions,
    };
  }

  private writeOutNodes(gate: Gate, pairs: { node: string; value: Logic }[]): string[] | null {
    const changed: string[] = [];
    pairs.forEach((p, i) => {
      let dm = this.drives.get(p.node);
      if (!dm) {
        dm = new Map();
        this.drives.set(p.node, dm);
      }
      dm.set(`${gate.id}:${i}`, p.value);
      const resolved = resolveDrivers([...dm.values()]);
      const prev = this.values.get(p.node);
      this.values.set(p.node, resolved);
      if (prev !== resolved) changed.push(p.node);
    });
    return changed.length ? changed : null;
  }

  private evalMultiOut(gate: Gate): string[] | null {
    const g = (i: number) => (gate.inputs[i] ? this.get(gate.inputs[i]!) : "X");
    const outs = gate.outputs?.length ? gate.outputs : [gate.output];
    if (gate.kind === "COUNTER" || gate.kind === "SHIFTREG4") {
      // Edge state was sampled once at the rising edge (settle step 3) and
      // stashed in gate.code ("0".."3" for COUNTER, q0q1q2q3 for SHIFTREG4);
      // publish it so fanout re-evaluation cannot double-apply the edge.
      const sampled = this.regSample?.get(gate.id);
      const stash = gate.code;
      let bits: Logic[];
      if (sampled !== undefined && gate.kind === "COUNTER" && stash && /^[0-3]$/.test(stash)) {
        const count = Number.parseInt(stash, 10);
        bits = [count & 1 ? "1" : "0", count & 2 ? "1" : "0"];
      } else if (
        sampled !== undefined &&
        gate.kind === "SHIFTREG4" &&
        stash &&
        /^[01XZ]{4}$/.test(stash)
      ) {
        bits = stash.split("") as Logic[];
      } else {
        bits = outs.map((n) => {
          const v = this.values.get(n) ?? "0";
          return v === "X" || v === "Z" ? v : v === "1" ? "1" : "0";
        });
      }
      return this.writeOutNodes(
        gate,
        outs.map((node, i) => ({ node, value: bits[i] ?? "0" })),
      );
    }
    if (gate.kind === "DEMUX12") {
      const d = g(0);
      const s = g(1);
      const y0 = s === "0" ? d : s === "1" ? "0" : "X";
      const y1 = s === "1" ? d : s === "0" ? "0" : "X";
      return this.writeOutNodes(gate, [
        { node: outs[0]!, value: y0 },
        { node: outs[1] ?? outs[0]!, value: y1 },
      ]);
    }
    if (gate.kind === "DECODER24") {
      const a = g(0);
      const b = g(1);
      if ((a !== "0" && a !== "1") || (b !== "0" && b !== "1")) {
        return this.writeOutNodes(
          gate,
          outs.slice(0, 4).map((node) => ({ node, value: "X" as Logic })),
        );
      }
      // A is low bit, B is high bit: Y0=¬A¬B … Y3=A∧B
      const idx = (a === "1" ? 1 : 0) + (b === "1" ? 2 : 0);
      return this.writeOutNodes(
        gate,
        [0, 1, 2, 3].map((i) => ({
          node: outs[i] ?? `${gate.id}.y${i}`,
          value: (i === idx ? "1" : "0") as Logic,
        })),
      );
    }
    if (gate.kind === "HALFADD") {
      const a = g(0);
      const b = g(1);
      return this.writeOutNodes(gate, [
        { node: outs[0]!, value: xor2(a, b) },
        { node: outs[1] ?? outs[0]!, value: and2(a, b) },
      ]);
    }
    if (gate.kind === "ADDER") {
      const a = g(0);
      const b = g(1);
      const cin = g(2);
      const s = xor2(xor2(a, b), cin);
      const cout = or2(and2(a, b), or2(and2(a, cin), and2(b, cin)));
      return this.writeOutNodes(gate, [
        { node: outs[0]!, value: s },
        { node: outs[1] ?? outs[0]!, value: cout },
      ]);
    }
    if (gate.kind === "DEMUX") {
      // 1:2 demux, inputs D (0), S (1); outputs Y0 then Y1.
      // Four-state rules: S=0 → Y0=D, Y1=0; S=1 → Y0=0, Y1=D — the
      // unselected leg drives 0, never Z. S=X/Z → both legs X (the select
      // cannot resolve which leg is active). D=X flows into the selected
      // leg only.
      const d = g(0);
      const s = g(1);
      return this.writeOutNodes(gate, [
        { node: outs[0]!, value: s === "0" ? d : s === "1" ? "0" : "X" },
        { node: outs[1] ?? outs[0]!, value: s === "1" ? d : s === "0" ? "0" : "X" },
      ]);
    }
    if (gate.kind === "COMPARATOR") {
      // Scalar magnitude comparator, inputs A (0), B (1); primary output EQ,
      // extras GT then LT.
      // Four-state rules: both known → exactly one of GT/EQ/LT is 1. Any
      // operand X or Z → all three X: with a single bit per operand there is
      // no other bit that could disprove equality, so it stays undecidable.
      const a = g(0);
      const b = g(1);
      if ((a !== "0" && a !== "1") || (b !== "0" && b !== "1")) {
        return this.writeOutNodes(gate, [
          { node: outs[0]!, value: "X" },
          { node: outs[1] ?? outs[0]!, value: "X" },
          { node: outs[2] ?? outs[0]!, value: "X" },
        ]);
      }
      const gt = a === "1" && b === "0";
      const lt = a === "0" && b === "1";
      return this.writeOutNodes(gate, [
        { node: outs[0]!, value: (a === b ? "1" : "0") as Logic },
        { node: outs[1] ?? outs[0]!, value: (gt ? "1" : "0") as Logic },
        { node: outs[2] ?? outs[0]!, value: (lt ? "1" : "0") as Logic },
      ]);
    }
    if (gate.kind === "SPLITTER") {
      // Logisim Splitter, common even-split case: the combined end (trunk)
      // is `width` scalar nets — inputs[i] is trunk bit i, LSB first — and
      // leg j (outputs[j]) carries trunk bits [j*w, (j+1)*w) where
      // w = width / fanout. Scalar nets hold one bit, so the bit-split
      // contract is w == 1 (leg j = trunk bit j; X on trunk bit j puts X on
      // exactly leg j). Wider legs fail closed to X on every leg here; the
      // packed layers (packedSplit) are the honest evaluator for those.
      const outs = gate.outputs?.length ? gate.outputs : [gate.output];
      const fanout = gate.fanout ?? outs.length;
      const width = gate.width ?? gate.inputs.length;
      const legWidth = fanout > 0 ? width / fanout : 0;
      if (legWidth !== 1 || gate.inputs.length !== width) {
        return this.writeOutNodes(
          gate,
          outs.map((node) => ({ node, value: "X" as Logic })),
        );
      }
      return this.writeOutNodes(
        gate,
        outs.map((node, j) => ({ node, value: gate.inputs[j] ? this.get(gate.inputs[j]!) : "X" })),
      );
    }
    if (gate.kind === "BITEXTENDER") {
      // Logisim Bit Extender: widens an inWidth-bit value to outWidth bits.
      // inputs[i] is input bit i (LSB first); outputs[k] is output bit k.
      // Bits below inWidth pass through; bits above extend by 0 (zero) or by
      // the sign bit inputs[inWidth-1] (sign). An X sign bit taints exactly
      // the extension bits; X passthrough bits keep their own X.
      const outs = gate.outputs?.length ? gate.outputs : [gate.output];
      const inWidth = gate.inWidth ?? gate.inputs.length;
      const outWidth = gate.outWidth ?? outs.length;
      const sign = gate.sign === true;
      const fill = sign
        ? gate.inputs[inWidth - 1]
          ? this.get(gate.inputs[inWidth - 1]!)
          : "X"
        : ("0" as Logic);
      return this.writeOutNodes(
        gate,
        outs.slice(0, outWidth).map((node, k) => ({
          node,
          value: k < inWidth ? (gate.inputs[k] ? this.get(gate.inputs[k]!) : ("X" as Logic)) : fill,
        })),
      );
    }
    return null;
  }

  private evalCodeGate(gate: Gate): string[] | null {
    const env: Record<string, Logic> = {};
    const names = gate.inNames ?? [];
    gate.inputs.forEach((n, i) => {
      const v = this.get(n);
      const nm = names[i];
      if (nm) env[nm] = v;
      env[n] = v;
    });
    const outNames = gate.outNames ?? ["y"];
    const model = {
      name: gate.id,
      inputs: names.map((name) => ({ id: name, name, direction: "in" as const })),
      outputs: outNames.map((name) => ({ id: name, name, direction: "out" as const })),
      body: gate.code ?? "",
      source: gate.code ?? "",
    };
    const outMap = evalCodeBlock(model, env);
    const outNodes = gate.outputs?.length ? gate.outputs : [gate.output];
    const changed: string[] = [];
    outNodes.forEach((node, i) => {
      const nm = outNames[i];
      const val: Logic = (nm != null ? outMap[nm] : undefined) ?? "X";
      let dm = this.drives.get(node);
      if (!dm) {
        dm = new Map();
        this.drives.set(node, dm);
      }
      dm.set(`${gate.id}:${i}`, val);
      const resolved = resolveDrivers([...dm.values()]);
      const prev = this.values.get(node);
      this.values.set(node, resolved);
      if (prev !== resolved) changed.push(node);
    });
    return changed.length ? changed : null;
  }
}

export function demoNotChain(): Netlist {
  return {
    nodes: ["a", "n1", "y"],
    gates: [
      { id: "in_a", kind: "INPUT", inputs: [], output: "a", drive: "0" },
      { id: "g_not", kind: "NOT", inputs: ["a"], output: "n1" },
      { id: "out_y", kind: "OUTPUT", inputs: ["n1"], output: "y" },
    ],
  };
}

export function demoAnd2(): Netlist {
  return {
    nodes: ["a", "b", "y"],
    gates: [
      { id: "in_a", kind: "INPUT", inputs: [], output: "a", drive: "1" },
      { id: "in_b", kind: "INPUT", inputs: [], output: "b", drive: "1" },
      { id: "g_and", kind: "AND", inputs: ["a", "b"], output: "y" },
    ],
  };
}

/** Build netlist from editor-like component snapshot (P0). */
export function defaultGateDelayPs(kind: GateKind): number {
  switch (kind) {
    case "NOT":
    case "BUF":
    case "SPLITTER":
    case "BITEXTENDER":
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
      return 140;
    case "XNOR":
    case "HALFADD":
      return 160;
    case "MUX2":
    case "DEMUX12":
    case "DECODER24":
    case "ADDER":
    case "DEMUX":
    case "COMPARATOR":
    case "ODDPARITY":
    case "ROM4":
    case "PLA":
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

export type { CircuitBodyLib } from "./hierarchyElab";
export { netlistFromCircuit } from "./hierarchyElab";
