import type { PackedLogicValue } from "@signal-foundry/core";
import type { Logic } from "@signal-foundry/simulator-js";
import type { SimulationDiagnostic } from "./SimulationSession";
import type {
  PackedSimulationPresentation,
  ScalarSimulationFeedback,
  ScalarSimulationPresentation,
} from "./resultPresentation";
import type { WaveSample } from "./session";

export type SimulationPresentationApplyPorts = Readonly<{
  setSimulationDiagnostic: (diagnostic: SimulationDiagnostic) => void;
  setSimTimePs: (timePs: number) => void;
  setWireFlow: (flow: Record<string, number>) => void;
  setSimValues: (values: Record<string, Logic>) => void;
  setPackedSimValues: (values: Record<string, PackedLogicValue>) => void;
  setNodeByCompPin: (nodes: Record<string, string>) => void;
  setSignalNames: (names: Record<string, string>) => void;
  appendWaveSample: (sample: WaveSample) => void;
  setBreakArmed: (armed: boolean) => void;
  setSimStats: (stats: ScalarSimulationPresentation["stats"] | PackedSimulationPresentation["stats"]) => void;
  setSimRunning: (running: boolean) => void;
  setStatus: (message: string) => void;
  onBreakpoint: () => void;
  refresh: () => void;
}>;

export type PackedPresentationApplication = Readonly<{
  diagnostic: SimulationDiagnostic;
  presentation: PackedSimulationPresentation;
  breakpointStatus: string;
}>;

export function applyPackedSimulationPresentation(
  input: PackedPresentationApplication,
  ports: SimulationPresentationApplyPorts,
): void {
  const { presentation } = input;
  ports.setSimulationDiagnostic(input.diagnostic);
  ports.setSimTimePs(presentation.timePs);
  ports.setWireFlow({});
  ports.setSimValues({});
  ports.setPackedSimValues({ ...presentation.values });
  ports.setNodeByCompPin({ ...presentation.signal.nodeByCompPin });
  ports.setSignalNames(presentation.signal.signalNames);
  ports.appendWaveSample({ t: presentation.waveTime, values: presentation.valueStrings });
  ports.setBreakArmed(presentation.breakpoint.armed);
  if (presentation.breakpoint.hit) {
    ports.onBreakpoint();
    ports.setStatus(input.breakpointStatus);
  }
  ports.setSimStats(presentation.stats);
  ports.setSimRunning(true);
  ports.refresh();
}

export type ScalarPresentationApplication = Readonly<{
  diagnostic: SimulationDiagnostic;
  presentation: ScalarSimulationPresentation;
  feedback: ScalarSimulationFeedback;
  feedbackStatus: string;
  breakpointStatus: string;
  waveValues: Record<string, string>;
}>;

export function applyScalarSimulationPresentation(
  input: ScalarPresentationApplication,
  ports: SimulationPresentationApplyPorts,
): void {
  const { presentation } = input;
  ports.setPackedSimValues({});
  ports.setSimulationDiagnostic(input.diagnostic);
  ports.setSimTimePs(presentation.timePs);
  ports.setWireFlow(presentation.wireFlow);
  ports.setSimValues(presentation.values);
  ports.setNodeByCompPin(presentation.signal.nodeByCompPin);
  ports.setSignalNames(presentation.signal.signalNames);
  if (input.feedbackStatus) ports.setStatus(input.feedbackStatus);
  ports.appendWaveSample({ t: presentation.waveTime, values: input.waveValues });
  ports.setBreakArmed(presentation.breakpoint.armed);
  if (presentation.breakpoint.hit) {
    ports.onBreakpoint();
    ports.setStatus(input.breakpointStatus);
  }
  ports.setSimRunning(true);
  ports.setSimStats(presentation.stats);
  ports.refresh();
}
