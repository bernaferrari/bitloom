import type { PackedLogicValue } from "@signal-foundry/core";
import type { Logic, Netlist, StepResult } from "@signal-foundry/simulator-js";
import type { PackedStudioBuild } from "./packedStudioNetlist";
import type { PackedSimulationStep } from "./SimulationSession";
import {
  buildPackedSignalPresentation,
  buildSignalPresentation,
  evaluateAssertions,
  summarizePackedSimulation,
  summarizeSimulation,
  timedWireFlow,
  updateBreakpoints,
  type SignalPresentation,
  type SimStats,
  type WaveSample,
} from "./session";

type ComponentLike = Readonly<{ id: string; typeId: string }>;
type BreakpointState = ReturnType<typeof updateBreakpoints>;

export type PackedSimulationPresentation = Readonly<{
  values: Readonly<Record<string, PackedLogicValue>>;
  valueStrings: Record<string, string>;
  signal: SignalPresentation;
  stats: SimStats;
  timePs: number;
  waveTime: number;
  waveSamples: readonly WaveSample[];
  breakpoint: BreakpointState;
}>;

export type ScalarSimulationPresentation = Readonly<{
  values: Record<string, Logic>;
  signal: SignalPresentation;
  assertions: { count: number; failed: number };
  stats: SimStats;
  wireFlow: Record<string, number>;
  timePs: number;
  waveTime: number;
  waveSamples: readonly WaveSample[];
  breakpoint: BreakpointState;
}>;

export type ScalarSimulationFeedback =
  | Readonly<{ kind: "assertion-failed"; failed: number }>
  | Readonly<{ kind: "assertions-ok" }>
  | Readonly<{ kind: "four-state"; unknown: number; floating: number }>
  | Readonly<{ kind: "live" }>;

/** Keep learner-facing status policy deterministic and independent of rendering. */
export function scalarSimulationFeedback(
  input: Readonly<{
    assertions: { count: number; failed: number };
    values: Readonly<Record<string, Logic>>;
    oscillation: boolean;
  }>,
): ScalarSimulationFeedback {
  if (input.assertions.count > 0) {
    return input.assertions.failed > 0
      ? { kind: "assertion-failed", failed: input.assertions.failed }
      : { kind: "assertions-ok" };
  }
  const values = Object.values(input.values);
  const unknown = values.filter((value) => value === "X").length;
  const floating = values.filter((value) => value === "Z").length;
  if (!input.oscillation && unknown + floating > 0)
    return { kind: "four-state", unknown, floating };
  return { kind: "live" };
}

type WaveTransition<T> = Readonly<{ timePs: number; node: string; value: T }>;

function timedWaveSamples<T>(
  input: Readonly<{
    finalValues: Readonly<Record<string, T>>;
    transitions: readonly WaveTransition<T>[];
    stringify: (value: T) => string;
    resultTime: number;
  }>,
): WaveSample[] {
  const transitionNodes = new Set(input.transitions.map((transition) => transition.node));
  const stableValues = Object.fromEntries(
    Object.entries(input.finalValues)
      .filter(([node]) => !transitionNodes.has(node))
      .map(([node, value]) => [node, input.stringify(value)]),
  );
  const samples: WaveSample[] = [];
  for (const transition of input.transitions) {
    const last = samples.at(-1);
    const values =
      last?.t === transition.timePs ? last.values : { ...(last?.values ?? stableValues) };
    values[transition.node] = input.stringify(transition.value);
    if (last?.t === transition.timePs) continue;
    samples.push({ t: transition.timePs, values });
  }

  const finalValues = Object.fromEntries(
    Object.entries(input.finalValues).map(([node, value]) => [node, input.stringify(value)]),
  );
  const last = samples.at(-1);
  if (last?.t === input.resultTime) last.values = finalValues;
  else samples.push({ t: input.resultTime, values: finalValues });
  return samples;
}

function simulationWaveSamples<T>(
  input: Readonly<{
    finalValues: Readonly<Record<string, T>>;
    transitions: readonly WaveTransition<T>[] | undefined;
    stringify: (value: T) => string;
    resultTime: number;
    previousWaveTime: number;
    timed: boolean;
  }>,
): WaveSample[] {
  const finalValues = Object.fromEntries(
    Object.entries(input.finalValues).map(([node, value]) => [node, input.stringify(value)]),
  );
  if (!input.timed) return [{ t: input.previousWaveTime + 1, values: finalValues }];
  return timedWaveSamples({
    finalValues: input.finalValues,
    transitions: input.transitions ?? [],
    stringify: input.stringify,
    resultTime: input.resultTime,
  });
}

/**
 * Convert one packed engine step into stable editor-facing data. This is
 * deliberately free of Solid/Yjs state so the same transformation can be
 * checked independently from the canvas and mission UI.
 */
export function presentPackedSimulation<T extends ComponentLike>(
  input: Readonly<{
    build: PackedStudioBuild;
    components: readonly T[];
    result: PackedSimulationStep;
    componentName: (component: T) => string;
    breakpoints: readonly string[];
    previousBreakValues: Readonly<Record<string, string>>;
    previousWaveTime: number;
    timed: boolean;
  }>,
): PackedSimulationPresentation {
  const values = input.result.values;
  const valueStrings = Object.fromEntries(
    Object.entries(values).map(([node, value]) => [node, value.bits.join("")]),
  );
  const resultTime = "timePs" in input.result ? input.result.timePs : 0;
  const waveSamples = simulationWaveSamples({
    finalValues: values,
    transitions: "transitions" in input.result ? input.result.transitions : undefined,
    stringify: (value) => value.bits.join(""),
    resultTime,
    previousWaveTime: input.previousWaveTime,
    timed: input.timed,
  });
  const waveTime = waveSamples.at(-1)?.t ?? input.previousWaveTime;
  return {
    values,
    valueStrings,
    signal: buildPackedSignalPresentation(
      input.build.nodeByComponentPin,
      input.components,
      input.componentName,
    ),
    stats: summarizePackedSimulation(values, input.result),
    timePs: resultTime,
    waveTime,
    waveSamples,
    breakpoint: updateBreakpoints(input.breakpoints, input.previousBreakValues, valueStrings),
  };
}

/** Convert one scalar engine step into editor-facing signal and diagnostic data. */
export function presentScalarSimulation<T extends ComponentLike>(
  input: Readonly<{
    netlist: Netlist;
    components: readonly T[];
    result: StepResult;
    componentName: (component: T) => string;
    pinName: (component: T, pin: string) => string;
    breakpoints: readonly string[];
    previousBreakValues: Readonly<Record<string, string>>;
    previousWaveTime: number;
    timed: boolean;
  }>,
): ScalarSimulationPresentation {
  const values = input.result.values;
  const signal = buildSignalPresentation(
    input.netlist,
    input.components,
    input.componentName,
    input.pinName,
  );
  const resultTime = input.result.timePs ?? 0;
  const waveSamples = simulationWaveSamples({
    finalValues: values,
    transitions: input.result.transitions,
    stringify: (value) => value,
    resultTime,
    previousWaveTime: input.previousWaveTime,
    timed: input.timed,
  });
  return {
    values,
    signal,
    assertions: evaluateAssertions(input.components, signal.nodeByCompPin, values),
    stats: summarizeSimulation(values, input.result),
    wireFlow: timedWireFlow(values, input.timed, input.result.timePs),
    timePs: resultTime,
    waveTime: waveSamples.at(-1)?.t ?? input.previousWaveTime,
    waveSamples,
    breakpoint: updateBreakpoints(input.breakpoints, input.previousBreakValues, values),
  };
}
