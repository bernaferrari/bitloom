import type { MissionCheck } from "../../lib/missions";
import { resolveMissionCompletionGate } from "./missionCompletionGate";

export type MissionFoundryFailure = MissionCheck & Readonly<{ ok: false; message: string }>;

export type MissionFoundryGateView =
  | Readonly<{ kind: "ok" }>
  | Readonly<{
      kind: "blocked";
      focus: "mission" | "props";
      status: string;
      playFailPulse: boolean;
      focusCmosForge: boolean;
      failure: MissionFoundryFailure;
    }>;

export type MissionFoundryGateInput = Readonly<{
  hierarchyOk: boolean;
  hierarchyMessage: string;
  cmosRequired: boolean;
  cmosSatisfied: boolean;
  cmosStatusMessage: string;
  cmosToast: string;
  rowCount: number;
}>;

/**
 * Turns certification gates into the inspector/status view Studio applies.
 * Document mutations stay in the editor owner.
 */
export function evaluateMissionFoundryGate(input: MissionFoundryGateInput): MissionFoundryGateView {
  const gate = resolveMissionCompletionGate({
    hierarchyOk: input.hierarchyOk,
    hierarchyMessage: input.hierarchyMessage,
    cmosRequired: input.cmosRequired,
    cmosSatisfied: input.cmosSatisfied,
    cmosMessage: input.cmosStatusMessage,
  });
  switch (gate.kind) {
    case "ok":
      return { kind: "ok" };
    case "hierarchy":
    case "cmos": {
      const failureMessage = gate.kind === "cmos" ? input.cmosToast : gate.message;
      return {
        kind: "blocked",
        focus: gate.focus,
        status: gate.message,
        playFailPulse: gate.kind === "hierarchy",
        focusCmosForge: gate.kind === "cmos",
        failure: {
          ok: false,
          completionBlocked: gate.kind,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: input.rowCount,
          message: failureMessage,
        },
      };
    }
    default: {
      const _exhaustive: never = gate;
      return _exhaustive;
    }
  }
}
