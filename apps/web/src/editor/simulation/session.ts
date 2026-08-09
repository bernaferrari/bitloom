import type { Logic, Netlist } from "@signal-foundry/simulator-js";

export type WaveSample = { t: number; values: Record<string, Logic> };

export type SimStats = {
  gateCount?: number;
  nodeCount: number;
  high: number;
  low: number;
  unknown: number;
  floating: number;
  deltas?: number;
  oscillation?: boolean;
};

export type SignalPresentation = {
  nodeByCompPin: Record<string, string>;
  signalNames: Record<string, string>;
};

export function summarizeSimulation(
  values: Record<string, Logic>,
  result: { deltas?: number; oscillation?: boolean } = {},
): SimStats {
  let high = 0;
  let low = 0;
  let unknown = 0;
  let floating = 0;
  for (const value of Object.values(values)) {
    if (value === "1") high++;
    else if (value === "0") low++;
    else if (value === "Z") floating++;
    else unknown++;
  }
  return {
    high,
    low,
    unknown,
    floating,
    nodeCount: Object.keys(values).length,
    ...(result.deltas === undefined ? {} : { deltas: result.deltas }),
    ...(result.oscillation === undefined ? {} : { oscillation: result.oscillation }),
  };
}

export function timedWireFlow(
  values: Record<string, Logic>,
  timed: boolean,
  timePs: number | undefined,
): Record<string, number> {
  if (!timed || !timePs || timePs <= 0) return {};
  const phase = Math.min(1, (timePs % 800) / 800);
  return Object.fromEntries(
    Object.entries(values)
      .filter(([, value]) => value === "1")
      .map(([node]) => [node, phase]),
  );
}

export function appendWaveSample(
  history: readonly WaveSample[],
  sample: WaveSample,
  limit = 96,
): WaveSample[] {
  const next = [...history, { t: sample.t, values: { ...sample.values } }];
  return next.length > limit ? next.slice(next.length - limit) : next;
}

export function updateBreakpoints(
  breakpoints: readonly string[],
  previous: Readonly<Record<string, Logic>>,
  values: Readonly<Record<string, Logic>>,
): { armed: boolean; hit: boolean; previous: Record<string, Logic> } {
  if (breakpoints.length === 0) return { armed: false, hit: false, previous: {} };
  let hit = false;
  const next = { ...previous };
  for (const node of breakpoints) {
    const current = values[node];
    if (current !== undefined && previous[node] !== undefined && previous[node] !== current) hit = true;
    if (current !== undefined) next[node] = current;
  }
  return { armed: hit, hit, previous: next };
}

export function evaluateAssertions(
  components: readonly { id: string; typeId: string }[],
  nodeByCompPin: Readonly<Record<string, string>>,
  values: Readonly<Record<string, Logic>>,
): { count: number; failed: number } {
  let count = 0;
  let failed = 0;
  for (const component of components) {
    if (component.typeId !== "C-ASSERT") continue;
    count++;
    const node = nodeByCompPin[`${component.id}.a`] ?? nodeByCompPin[`${component.id}.probe`];
    if (!node || values[node] !== "1") failed++;
  }
  return { count, failed };
}

export function buildSignalPresentation<T extends { id: string }>(
  netlist: Netlist,
  components: readonly T[],
  componentName: (component: T) => string,
  pinName: (component: T, pin: string) => string,
): SignalPresentation {
  const byId = new Map(components.map((component) => [component.id, component]));
  const nodeByCompPin: Record<string, string> = {};
  const signalNames: Record<string, string> = {};

  for (const gate of netlist.gates) {
    const component = byId.get(gate.id);
    if (gate.kind === "INPUT" || gate.kind === "CLOCK") {
      nodeByCompPin[`${gate.id}.y`] = gate.output;
      signalNames[gate.output] = component ? componentName(component) : gate.id;
    } else if (["OUTPUT", "LED", "PROBE", "ASSERT", "LABEL", "SCOPE"].includes(gate.kind)) {
      const input = gate.inputs[0] ?? gate.output;
      nodeByCompPin[`${gate.id}.a`] = input;
      nodeByCompPin[`${gate.id}.probe`] = gate.output;
      signalNames[gate.output] = component ? componentName(component) : gate.id;
      if (component) signalNames[input] = signalNames[input] ?? pinName(component, "a");
    } else if (gate.kind === "NOT") {
      if (gate.inputs[0]) {
        nodeByCompPin[`${gate.id}.a`] = gate.inputs[0];
        if (component) signalNames[gate.inputs[0]] = signalNames[gate.inputs[0]] ?? pinName(component, "a");
      }
      nodeByCompPin[`${gate.id}.y`] = gate.output;
      if (component) signalNames[gate.output] = pinName(component, "y");
    } else if (gate.kind === "REGISTER") {
      if (gate.inputs[0]) nodeByCompPin[`${gate.id}.d`] = gate.inputs[0];
      if (gate.inputs[1]) nodeByCompPin[`${gate.id}.clk`] = gate.inputs[1];
      nodeByCompPin[`${gate.id}.q`] = gate.output;
      if (component) signalNames[gate.output] = pinName(component, "q");
    } else if (gate.kind === "CODE") {
      gate.inputs.forEach((node, index) => {
        const pin = gate.inNames?.[index] ?? `i${index}`;
        nodeByCompPin[`${gate.id}.${pin}`] = node;
        if (component) signalNames[node] = signalNames[node] ?? pinName(component, pin);
      });
      (gate.outputs ?? [gate.output]).forEach((node, index) => {
        const pin = gate.outNames?.[index] ?? `o${index}`;
        nodeByCompPin[`${gate.id}.${pin}`] = node;
        if (component) signalNames[node] = pinName(component, pin);
      });
    } else {
      if (gate.inputs[0]) nodeByCompPin[`${gate.id}.a`] = gate.inputs[0];
      if (gate.inputs[1]) nodeByCompPin[`${gate.id}.b`] = gate.inputs[1];
      nodeByCompPin[`${gate.id}.y`] = gate.output;
      if (component) signalNames[gate.output] = pinName(component, "y");
    }
  }
  return { nodeByCompPin, signalNames };
}
