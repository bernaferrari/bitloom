import type { Mission, MissionCheck } from "../../lib/missions";
import { evaluateMissionFeedback } from "./missionFeedback";

export function isPredictionLocked(getLocked: () => boolean): boolean {
  if (getLocked()) return true;
  if (typeof document !== "undefined" && document.documentElement.dataset.predLocked === "1")
    return true;
  const gate = Reflect.get(globalThis, "__csPredGate");
  return typeof gate === "object" && gate !== null && Reflect.get(gate, "locked") === true;
}

export type MissionSimulationFeedbackPorts = Readonly<{
  bindingReady: boolean;
  missionOpen: boolean;
  celebrationActive: boolean;
  mission: Mission | null;
  requiresPrediction: boolean;
  predictionLocked: boolean;
  check: (mission: Mission) => MissionCheck;
  completedIds: readonly string[];
  bossPhase: "living" | "static";
  coreLabSumPassed: boolean;
  clearCheck: () => void;
  applyCheck: (mission: Mission, result: MissionCheck) => void;
  onBossLiving: () => void;
  onBossStatic: () => void;
  onCoreLabSum: () => void;
  completeMission: (mission: Mission) => void;
}>;

export function applyMissionSimulationFeedback(ports: MissionSimulationFeedbackPorts): void {
  const decision = evaluateMissionFeedback({
    bindingReady: ports.bindingReady,
    missionOpen: ports.missionOpen,
    celebrationActive: ports.celebrationActive,
    mission: ports.mission,
    requiresPrediction: ports.requiresPrediction,
    predictionLocked: ports.predictionLocked,
    check: ports.check,
  });
  if (decision.kind === "skip") return;
  if (decision.kind === "prediction-pending") {
    ports.clearCheck();
    return;
  }
  const { mission, result } = decision;
  ports.applyCheck(mission, result);
  if (!result.ok || ports.completedIds.includes(mission.id)) return;
  if (mission.id === "sf.gate1-boss") {
    if (ports.bossPhase === "living") ports.onBossLiving();
    else ports.onBossStatic();
    return;
  }
  if (mission.id === "sf.rv32i-sum" && !ports.coreLabSumPassed) {
    ports.onCoreLabSum();
    return;
  }
  ports.completeMission(mission);
}
