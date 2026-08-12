import type { PackedStudioIssueCode } from "./packedStudioNetlist";
import {
  StudioSimulationController,
  type PackedSimulationExecution,
  type ScalarSimulationExecution,
  type StudioSimulationRequest,
} from "./controller";
import {
  applyPackedSimulationPresentation,
  applyScalarSimulationPresentation,
  type SimulationPresentationApplyPorts,
} from "./applyPresentation";
import type { SimulationErcInput } from "./pipeline";

export type StudioSimulationRunPorts = Readonly<{
  controller: Pick<StudioSimulationController, "run">;
  request: StudioSimulationRequest;
  updateErcDiagnostics: (
    components: SimulationErcInput["components"],
    wires: SimulationErcInput["wires"],
    legacyAmbiguousWireIds: SimulationErcInput["legacyAmbiguousWireIds"],
  ) => void;
  presentation: SimulationPresentationApplyPorts;
  feedbackStatus: (execution: ScalarSimulationExecution) => string;
  breakpointStatus: string;
  onUnsupported: (code: PackedStudioIssueCode, detail: string) => void;
  onPackedPresented: (execution: PackedSimulationExecution) => void;
  onScalarPresented: (execution: ScalarSimulationExecution) => void;
}>;

/**
 * Owns the backend branch and presentation handoff for one revision-scoped
 * simulation. The editor remains responsible for mission feedback and other
 * product side effects after a scalar result is returned.
 */
export async function runStudioSimulation(
  ports: StudioSimulationRunPorts,
): Promise<ScalarSimulationExecution | null> {
  const execution = await ports.controller.run(ports.request);
  if (!execution) return null;

  ports.updateErcDiagnostics(
    execution.erc.components,
    execution.erc.wires,
    execution.erc.legacyAmbiguousWireIds,
  );

  if (execution.kind === "unsupported-packed") {
    ports.onUnsupported(execution.code, execution.detail);
    return null;
  }

  if (execution.kind === "packed") {
    ports.onPackedPresented(execution);
    applyPackedSimulationPresentation(
      {
        diagnostic: execution.session.diagnostic(),
        presentation: execution.presentation,
        breakpointStatus: ports.breakpointStatus,
      },
      ports.presentation,
    );
    return null;
  }

  ports.onScalarPresented(execution);
  applyScalarSimulationPresentation(
    {
      diagnostic: execution.session.diagnostic(),
      presentation: execution.presentation,
      feedback: execution.feedback,
      feedbackStatus: ports.feedbackStatus(execution),
      breakpointStatus: ports.breakpointStatus,
      waveValues: execution.presentation.values,
    },
    ports.presentation,
  );
  return execution;
}
