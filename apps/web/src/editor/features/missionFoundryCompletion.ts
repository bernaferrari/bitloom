import { uiText as t, type LocaleId } from "../../lib/i18n";
import { capsuleTitle } from "../../lib/curriculumStages";
import { missionCopy } from "../../lib/missionCopy";
import type { CampaignProgress } from "../../lib/campaignPaths";
import type { Mission } from "../../lib/missions";
import type { MissionCheck } from "../../lib/missions";
import type { MissionClearedToastPlan, MissionStageToastPlan } from "./missionCompletionPlan";
import { planMissionCompletion } from "./missionCompletionPlan";
import { evaluateMissionFoundryGate, type MissionFoundryGateView } from "./missionCompletionApply";

export type MissionFoundryBoardCost = Readonly<{ gates: number; wires: number; delay: number }>;

export type MissionFoundryPorts = Readonly<{
  locale: LocaleId;
  projectId: string;
  hierarchyOk: boolean;
  hierarchyMessage: string;
  cmosSatisfied: boolean;
  cmosToast: string;
  completedBefore: readonly string[];
  markComplete: (id: string) => { completed: string[] };
  persistCompleted: (ids: readonly string[]) => void;
  setStatus: (status: string) => void;
  markOnboard: () => void;
  loadCampaign: () => CampaignProgress;
  catalogIds: readonly string[];
  takeaway: string;
  offerFold: boolean;
  stageToastVisible: boolean;
  saveCampaign: (campaign: CampaignProgress) => void;
  onCertificationComplete: () => void;
  bumpCampaign: () => void;
  syncResearch: (completed: readonly string[]) => void;
  syncUnlocks: (completed: readonly string[]) => void;
  setClearedToast: (toast: MissionClearedToastPlan) => void;
  nudgeDemand: () => void;
  completeMastery: (id: string) => void;
  applyOwnership: (id: string) => void;
  grantAchievements: (id: string) => void;
  boardBudget: () => MissionFoundryBoardCost;
  playClearChime: (underBudget: boolean) => void;
  underBudget: (mission: Mission, cost: MissionFoundryBoardCost) => boolean;
  recordGhost: (mission: Mission, underBudget: boolean) => string | null;
  applyBlocked: (view: Extract<MissionFoundryGateView, { kind: "blocked" }>) => void;
  setGhostToast: (text: string | null) => void;
  setStageToast: (message: string | null) => void;
  setStageToastUnlocks: (unlocks: readonly string[]) => void;
  setStageToastNextId: (id: string | null) => void;
  setLabHint: (hint: { stageId: string; stepId: string } | null) => void;
  persistLabHint: (hint: { stageId: string; stepId: string } | null) => void;
  markStageDelay: (stageId: string) => void;
  setNextUnlockToast: (message: string | null) => void;
  setClearNextLabId: (id: string | null) => void;
  schedule: (task: () => void, delayMs: number) => void;
  celebrate: () => void;
  stopCelebrate: () => void;
  trackComplete: (id: string) => void;
  completeStudy: (id: string) => void;
  /** Optional product-specific hook after all success side effects are committed. */
  onSuccess?: (mission: Mission) => void;
}>;

/**
 * Owns foundry certification side effects after a mission check passes.
 * Document commands and Solid signals stay in the editor owner.
 */
export function runMissionFoundryCompletion(mission: Mission, ports: MissionFoundryPorts): void {
  const gate = evaluateMissionFoundryGate({
    hierarchyOk: ports.hierarchyOk,
    hierarchyMessage: ports.hierarchyMessage,
    cmosRequired: mission.id === "sf.cmos-inv",
    cmosSatisfied: ports.cmosSatisfied,
    cmosStatusMessage: t("status.openCmosFirst", ports.locale),
    cmosToast: ports.cmosToast,
    rowCount: mission.rows.length,
  });
  if (gate.kind !== "ok") {
    ports.applyBlocked(gate);
    return;
  }

  const progress = ports.markComplete(mission.id);
  ports.persistCompleted(progress.completed);
  const title = missionCopy(mission.id, ports.locale, mission).title || mission.title;
  ports.setStatus(t("status.missionCleared", ports.locale).replace("{title}", title));
  ports.markOnboard();

  const plan = planMissionCompletion({
    mission,
    beforeCompleted: ports.completedBefore,
    completedAfter: progress.completed.map(String),
    campaign: ports.loadCampaign(),
    locale: ports.locale,
    catalogIds: ports.catalogIds,
    takeaway: ports.takeaway,
    offerFold: ports.offerFold,
    stageToastVisible: ports.stageToastVisible,
  });
  ports.saveCampaign(plan.campaign);
  if (plan.campaign.certificationComplete) ports.onCertificationComplete();
  ports.bumpCampaign();
  ports.syncResearch(plan.completedForSync);
  ports.syncUnlocks(plan.completedForSync);
  ports.setClearedToast(plan.clearedToast);
  ports.nudgeDemand();
  ports.completeMastery(mission.id);
  ports.applyOwnership(mission.id);
  ports.grantAchievements(mission.id);

  const cost = ports.boardBudget();
  const under = ports.underBudget(mission, cost);
  ports.playClearChime(under);
  const ghost = ports.recordGhost(mission, under);
  if (ghost) {
    ports.setGhostToast(ghost);
    ports.schedule(() => ports.setGhostToast(null), 5200);
  }

  applyStageToast(plan.stageToast, ports);
  if (plan.nextUnlockToast) {
    ports.setNextUnlockToast(plan.nextUnlockToast.message);
    ports.schedule(() => ports.setNextUnlockToast(null), plan.nextUnlockToast.durationMs);
  }
  applyNextLab(plan, ports);

  ports.celebrate();
  ports.schedule(ports.stopCelebrate, 5000);
  ports.onSuccess?.(mission);
  ports.setStatus(
    t("status.bridgeHolds", ports.locale)
      .replace("{title}", title)
      .replace("{gates}", String(cost.gates))
      .replace("{wires}", String(cost.wires)),
  );
  ports.trackComplete(mission.id);
  ports.completeStudy(mission.id);
}

function applyStageToast(toast: MissionStageToastPlan | null, ports: MissionFoundryPorts): void {
  if (!toast) return;
  ports.setStageToast(toast.message);
  ports.setStageToastUnlocks(toast.unlocks);
  ports.setStageToastNextId(toast.nextId);
  if (toast.hint) {
    ports.setLabHint(toast.hint);
    ports.persistLabHint(toast.hint);
  }
  ports.schedule(() => {
    ports.setStageToast(null);
    ports.setStageToastNextId(null);
    ports.setStageToastUnlocks([]);
  }, toast.durationMs);
  if (toast.clearedStageId) ports.markStageDelay(toast.clearedStageId);
}

function applyNextLab(
  plan: ReturnType<typeof planMissionCompletion>,
  ports: MissionFoundryPorts,
): void {
  if (plan.clearNextLabId) {
    ports.setClearNextLabId(plan.clearNextLabId);
    const nextTitle =
      capsuleTitle(plan.clearNextLabId, ports.locale) ||
      missionCopy(plan.clearNextLabId, ports.locale, {}).title ||
      plan.clearNextLabId;
    ports.setStatus(t("status.clearNextLab", ports.locale).replace("{title}", String(nextTitle)));
    if (plan.labHint) {
      ports.setLabHint(plan.labHint);
      ports.persistLabHint(plan.labHint);
    }
    return;
  }
  ports.setLabHint(null);
  ports.setClearNextLabId(null);
  ports.persistLabHint(null);
}

export type { MissionCheck };
