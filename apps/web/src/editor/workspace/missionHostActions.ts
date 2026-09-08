import { uiText as t, type LocaleId } from "../../lib/i18n";
import { markOnboardStep, type OnboardState } from "../../lib/onboardingChecklist";
import { applyCapsuleToOwnership, type OwnershipState } from "../../lib/ownership";
import { markCapsuleComplete, recordEvidence, type MasteryState } from "../../lib/mastery";
import { loadCampaign, saveCampaign } from "../../lib/campaignPaths";
import type { Mission } from "../../lib/missions";
import type { MissionCheck } from "../../lib/missions";
import { patchSession } from "../../lib/studioSession";
import type { Logic } from "@signal-foundry/simulator-js";
import type { FirstHourCampaignEvent } from "../firstHourCampaignOwner";

export type MissionBlueprintResult = Readonly<{ ok: boolean; score: number }>;

export type MissionHostActionPorts = Readonly<{
  locale: () => LocaleId;
  activeMission: () => Mission | null;
  predictionDraft: () => Record<string, "0" | "1">;
  setPredictionDraft: (draft: Record<string, "0" | "1">) => void;
  setPredLocked: (locked: boolean) => void;
  setPredictionLocked: (locked: boolean) => void;
  setOnboard: (state: OnboardState) => void;
  runSim: () => void;
  setBlueprintMode: (enabled: boolean) => void;
  setSimValues: (values: Record<string, Logic>) => void;
  setBossPhase: (phase: "living" | "static") => void;
  completedMissions: () => readonly string[];
  completeMissionFoundry: (mission: Mission) => void;
  markMissionComplete: (missionId: string) => { completed: string[] };
  setCompletedMissions: (ids: string[]) => void;
  masteryState: () => MasteryState;
  setMasteryState: (state: MasteryState) => void;
  setPrediction: (
    state: MasteryState,
    missionId: string,
    committed: boolean,
    correct: boolean,
  ) => MasteryState;
  ownershipState: () => OwnershipState;
  setOwnershipState: (state: OwnershipState) => void;
  getPredictionLocked: () => boolean;
  setStatus: (status: string) => void;
  setMissionCheck: (check: MissionCheck | null) => void;
  setMissionCheckGate: (check: MissionCheck | null) => void;
  setCheckEpoch: (update: (value: number) => number) => void;
  openMissionById: (missionId: string, options: { forceSeed: boolean }) => void;
  goNextMission: () => void;
  setInspectorTab: (
    tab: "mission" | "props" | "code" | "debug" | "arch" | "research" | "share",
  ) => void;
  setRightPanelOpen: (open: boolean) => void;
  runMissionCheck: () => void | Promise<unknown>;
  onPathChosen: () => void;
  missionTitle: (mission: Mission) => string;
  onPlayCampaignEvent?: (event: FirstHourCampaignEvent) => void;
}>;

export type MissionHostActions = Readonly<{
  onCommitPrediction: () => void;
  onToggleBlueprint: (enabled: boolean) => void;
  onBlueprintSubmit: (answer: string, result: MissionBlueprintResult) => void;
  onCheck: () => void;
  onNext: () => void;
  onSelect: (mission: Mission) => void;
  onReview: () => void;
  onPathChosen: () => void;
  onOpenArch: () => void;
}>;

/**
 * Keeps mission-host state transitions out of the Studio JSX. The editor
 * still owns every signal and document mutation; this module only composes
 * the typed callbacks that the host surface needs.
 */
export function createMissionHostActions(ports: MissionHostActionPorts): MissionHostActions {
  return {
    onCommitPrediction: () => {
      const mission = ports.activeMission();
      if (!mission) return;
      const row = mission.rows[0];
      const draft = { ...ports.predictionDraft() };
      if (
        !mission.outputs.length ||
        mission.outputs.some((output) => draft[output] !== "0" && draft[output] !== "1")
      ) {
        ports.setStatus(
          t("mission.predChooseAll", ports.locale()).replace(
            "{outputs}",
            mission.outputs.join(", "),
          ),
        );
        return;
      }
      ports.setPredictionDraft(draft);
      let correct = true;
      if (row) {
        for (const output of mission.outputs) {
          const value = draft[output];
          if (value !== "0" && value !== "1") {
            correct = false;
            break;
          }
          if (value !== row.out[output]) correct = false;
        }
      }
      ports.setPredLocked(true);
      ports.setPredictionLocked(true);
      ports.setOnboard(markOnboardStep("predict"));
      patchSession({ predictionLocked: true });
      ports.setMasteryState(ports.setPrediction(ports.masteryState(), mission.id, true, correct));
      ports.setStatus(t("mission.predLocked", ports.locale()));
      ports.onPlayCampaignEvent?.("prediction-made");
      queueMicrotask(() => ports.runSim());
    },
    onToggleBlueprint: (enabled) => {
      ports.setBlueprintMode(enabled);
      patchSession({ blueprintMode: enabled });
      ports.setStatus(
        enabled
          ? t("status.blueprintDeskOffline", ports.locale())
          : t("status.livingModelRestored", ports.locale()),
      );
      if (!enabled) queueMicrotask(() => ports.runSim());
      else ports.setSimValues({});
    },
    onBlueprintSubmit: (answer, result) => {
      const mission = ports.activeMission();
      if (!mission) return;
      try {
        document.documentElement.dataset.bpParent = `${mission.id}:${result.ok ? "1" : "0"}`;
        if (result.ok) document.documentElement.dataset.blueprintComplete = mission.id;
      } catch {
        /* Dataset telemetry is optional in non-browser hosts. */
      }
      if (result.ok) {
        if (mission.id === "sf.gate1-boss") ports.setBossPhase("static");
        if (!ports.completedMissions().includes(mission.id)) {
          try {
            ports.completeMissionFoundry(mission);
          } catch {
            const progress = ports.markMissionComplete(mission.id);
            ports.setCompletedMissions(progress.completed);
            patchSession({ completedIds: progress.completed });
            try {
              const campaign = loadCampaign();
              saveCampaign({
                ...campaign,
                completed: Array.from(
                  new Set([...(campaign.completed || []), ...progress.completed]),
                ),
              });
            } catch {
              /* Progress persistence is best effort after the primary command. */
            }
          }
        }
        ports.setStatus(
          t("status.blueprintCertified", ports.locale()).replace(
            "{title}",
            ports.missionTitle(mission),
          ),
        );
      } else {
        ports.setStatus(t("status.blueprintSharper", ports.locale()));
      }

      try {
        let mastery = ports.masteryState();
        for (const skillId of mission.skillIds ?? []) {
          mastery = recordEvidence(mastery, {
            skillId,
            dim: "transfer",
            capsuleId: mission.id,
            scaffold: "blueprint",
            score: result.score,
            note: answer.slice(0, 160),
          });
          mastery = recordEvidence(mastery, {
            skillId,
            dim: "explain",
            capsuleId: mission.id,
            scaffold: "blueprint",
            score: result.score,
          });
        }
        if (result.ok) {
          mastery = markCapsuleComplete(mastery, mission.id);
          ports.setOwnershipState(
            applyCapsuleToOwnership(ports.ownershipState(), mission.id, {
              hadPrediction: ports.getPredictionLocked(),
              staticOk: true,
            }),
          );
        }
        ports.setMasteryState(mastery);
      } catch {
        /* Mastery is durable evidence, but never blocks the circuit workflow. */
      }
    },
    onCheck: () => {
      void ports.runMissionCheck();
    },
    onNext: ports.goNextMission,
    onSelect: (mission) => ports.openMissionById(mission.id, { forceSeed: true }),
    onReview: () => {
      ports.setMissionCheck(null);
      ports.setMissionCheckGate(null);
      patchSession({ check: null });
      ports.setCheckEpoch((value) => value + 1);
    },
    onPathChosen: () => {
      ports.onPlayCampaignEvent?.("ownership-review");
      ports.onPathChosen();
    },
    onOpenArch: () => {
      ports.setInspectorTab("arch");
      ports.setRightPanelOpen(true);
      ports.setStatus(t("arch.status", ports.locale()));
    },
  };
}
