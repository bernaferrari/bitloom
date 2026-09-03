import type { YComponent, YJunction, YWire } from "@signal-foundry/collab";
import type { PackedLogicValue } from "@signal-foundry/core";
import type { Logic, Netlist, StepResult } from "@signal-foundry/simulator-js";
import type { GeometryCircuitLibrary } from "../document/componentGeometry";
import {
  PackedSimulationSessionManager,
  SimulationSessionManager,
  type PackedSimulationSession,
  type SimulationSession,
  type SimulationBackendPreference,
} from "./SimulationSession";
import {
  runSimulationPipeline,
  type SimulationErcInput,
  type SimulationPipelineRequest,
} from "./pipeline";
import {
  presentPackedSimulation,
  presentScalarSimulation,
  scalarSimulationFeedback,
  type PackedSimulationPresentation,
  type ScalarSimulationFeedback,
  type ScalarSimulationPresentation,
} from "./resultPresentation";
import type { PackedStudioBuild, PackedStudioIssueCode } from "./packedStudioNetlist";

export type StudioSimulationRequest = Readonly<{
  components: readonly YComponent[];
  wires: readonly YWire[];
  junctions: readonly YJunction[];
  circuitLibrary: GeometryCircuitLibrary;
  buildNetlist: () => Netlist | null;
  packedInputValueFor: (component: Pick<YComponent, "typeId" | "inputValue">) => PackedLogicValue;
  inputDrives: Readonly<Record<string, Logic>>;
  clockPhase: Logic;
  revision: number;
  timed: boolean;
  backend?: SimulationBackendPreference;
  defaultDelayPs?: number;
  requireExplanation?: boolean;
  componentName: (component: Pick<YComponent, "id" | "label" | "typeId">) => string;
  pinName: (component: Pick<YComponent, "id" | "label" | "typeId">, pin: string) => string;
  breakpoints: readonly string[];
  prepareWaveSession: (key: string) => Readonly<{
    previousBreakValues: Readonly<Record<string, string>>;
    previousWaveTime: number;
  }>;
  isCurrent: () => boolean;
}>;

export type UnsupportedSimulationExecution = Readonly<{
  kind: "unsupported-packed";
  erc: SimulationErcInput;
  code: PackedStudioIssueCode;
  detail: string;
}>;

export type PackedSimulationExecution = Readonly<{
  kind: "packed";
  erc: SimulationErcInput;
  build: PackedStudioBuild;
  session: PackedSimulationSession;
  result: ReturnType<PackedSimulationSession["run"]>;
  presentation: PackedSimulationPresentation;
}>;

export type ScalarSimulationExecution = Readonly<{
  kind: "scalar";
  erc: SimulationErcInput;
  netlist: Netlist;
  session: SimulationSession;
  result: StepResult;
  presentation: ScalarSimulationPresentation;
  feedback: ScalarSimulationFeedback;
}>;

export type StudioSimulationExecution =
  UnsupportedSimulationExecution | PackedSimulationExecution | ScalarSimulationExecution;

/** Owns revision-scoped simulation sessions and backend-independent execution. */
export class StudioSimulationController {
  private simulationSessions = new SimulationSessionManager();
  private packedSimulationSessions = new PackedSimulationSessionManager();
  private runToken = 0;

  public reset(): void {
    this.dispose();
    this.simulationSessions = new SimulationSessionManager();
    this.packedSimulationSessions = new PackedSimulationSessionManager();
  }

  public async run(input: StudioSimulationRequest): Promise<StudioSimulationExecution | null> {
    const token = ++this.runToken;
    const pipelineRequest: SimulationPipelineRequest = {
      components: input.components,
      wires: input.wires,
      junctions: input.junctions,
      circuitLibrary: input.circuitLibrary,
      buildNetlist: input.buildNetlist,
      packedInputValueFor: input.packedInputValueFor,
      inputDrives: input.inputDrives,
      clockPhase: input.clockPhase,
      revision: input.revision,
      timed: input.timed,
      ...(input.backend === undefined ? {} : { backend: input.backend }),
      simulationSessions: this.simulationSessions,
      packedSimulationSessions: this.packedSimulationSessions,
      ...(input.defaultDelayPs === undefined ? {} : { defaultDelayPs: input.defaultDelayPs }),
      ...(input.requireExplanation === undefined
        ? {}
        : { requireExplanation: input.requireExplanation }),
    };
    const pipeline = await runSimulationPipeline(pipelineRequest);
    if (token !== this.runToken || !input.isCurrent() || !pipeline) return null;
    if (pipeline.kind === "unsupported-packed") return pipeline;
    if (pipeline.kind === "packed") {
      const wave = input.prepareWaveSession(pipeline.session.key);
      const presentation = presentPackedSimulation({
        build: pipeline.build,
        components: input.components,
        result: pipeline.result,
        componentName: input.componentName,
        breakpoints: input.breakpoints,
        previousBreakValues: wave.previousBreakValues,
        previousWaveTime: wave.previousWaveTime,
        timed: input.timed,
      });
      return { ...pipeline, presentation };
    }
    const wave = input.prepareWaveSession(pipeline.session.key);
    const presentation = presentScalarSimulation({
      netlist: pipeline.netlist,
      components: input.components,
      result: pipeline.result,
      componentName: input.componentName,
      pinName: input.pinName,
      breakpoints: input.breakpoints,
      previousBreakValues: wave.previousBreakValues,
      previousWaveTime: wave.previousWaveTime,
      timed: input.timed,
    });
    const feedback = scalarSimulationFeedback({
      assertions: presentation.assertions,
      values: presentation.values,
      oscillation: pipeline.result.oscillation,
    });
    return { ...pipeline, presentation, feedback };
  }

  public dispose(): void {
    this.runToken += 1;
    this.simulationSessions.dispose();
    this.packedSimulationSessions.dispose();
  }
}
