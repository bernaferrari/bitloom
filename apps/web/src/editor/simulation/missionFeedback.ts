import type { Mission, MissionCheck } from "../../lib/missions";

export type MissionFeedbackDecision =
  | Readonly<{ kind: "skip" }>
  | Readonly<{ kind: "prediction-pending" }>
  | Readonly<{ kind: "check"; mission: Mission; result: MissionCheck }>;

export type MissionFeedbackInput = Readonly<{
  bindingReady: boolean;
  missionOpen: boolean;
  celebrationActive: boolean;
  mission: Mission | null;
  requiresPrediction: boolean;
  predictionLocked: boolean;
  check: (mission: Mission) => MissionCheck;
}>;

/** Decide whether a completed simulation may update mission feedback. */
export function evaluateMissionFeedback(input: MissionFeedbackInput): MissionFeedbackDecision {
  if (!input.bindingReady || !input.missionOpen || !input.mission || input.celebrationActive) {
    return { kind: "skip" };
  }
  if (input.requiresPrediction && !input.predictionLocked) {
    return { kind: "prediction-pending" };
  }
  return { kind: "check", mission: input.mission, result: input.check(input.mission) };
}
