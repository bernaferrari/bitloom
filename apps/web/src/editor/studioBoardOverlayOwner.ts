import { playCompletion } from "./playCompletion";
import type { FirstHourCampaignState } from "../lib/firstHourCampaign";
import { createEffect, createMemo } from "solid-js";
import { notTipForMission, type NotTip } from "../lib/notTip";
import {
  MISSIONS,
  coachFirstFail,
  buildScaffoldHint,
  loadMissionProgress,
  type Mission,
  type MissionCheck,
} from "../lib/missions";
import { coreLabPassed } from "../lib/coreLabGate";
import type { MissionClearedModel } from "./MissionClearedToast";
import { clearAdvanceLabel } from "../lib/clearAdvance";
import { primaryNextAction, type PrimaryNextAction } from "../lib/labCoachPolicy";
import { missionTrackOf } from "../lib/missionTrack";
import { missionCopy, scaffoldHintCopy } from "../lib/missionCopy";
import { hasPrimaryAssembleCoach, recommendedPlaceType } from "../lib/firstHour";
import type { CollapseFailureModel } from "./CollapseFailureToast";
import {
  checkHierarchyWall,
  foreshadowHierarchyWall,
  type CostSnap,
  type FoundryFloorState,
  type HierarchyGateResult,
} from "../lib/foundryFloor";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { YComponent } from "@signal-foundry/collab";
import { PLAY_FIRST_LIGHT_MISSION_ID } from "../lib/playOnboarding";
import {
  buildBuildRescueModel,
  buildCollapseFailureModel,
  buildMissionClearedModel,
  buildWireBridgeModel,
  type BuildRescueModel,
  type MissionClearedState,
  type WireBridgeModel,
} from "./boardOverlayModels";

export type StudioBoardOverlayPorts = Readonly<{
  playCampaign?: () => FirstHourCampaignState | null;
  playMetadata?: () => Readonly<Record<string, string>>;
  activeMission: () => Mission | null;
  locale: () => LocaleId;
  clearedToast: () => MissionClearedState | null;
  clearAdvanceLeft: () => number;
  pathChoiceNeeded: () => boolean;
  missionCheck: () => MissionCheck | null;
  boardBudget: () => Omit<CostSnap, "modules">;
  factoryScore: () => {
    label: string;
    total: number;
    capacity: number;
    blurb: string;
  };
  failKind: () => "test" | "budget" | "predict";
  focusPref: () => string;
  hasCmosForgeOpened: () => boolean;
  onboard: () => { done?: readonly string[]; dismissed?: boolean };
  predLockedUi: () => boolean;
  components: () => YComponent[];
  setHierarchyBlock: (gate: Extract<HierarchyGateResult, { ok: false }> | null) => void;
  boardCostSnap: () => CostSnap;
  foundryFloor: () => FoundryFloorState;
  wireCount: () => number;
  stuckState: () => { fails: number };
  implLevel: () => string;
  bossPhase: () => "living" | "static";
}>;

export interface StudioBoardOverlayOwner {
  notTipSnap(): NotTip | null;
  missionClearedModel(): MissionClearedModel | null;
  collapseFailureModel(): CollapseFailureModel;
  primaryNext(): PrimaryNextAction | null;
  boardRescueModel(): BuildRescueModel;
  boardWireBridgeModel(): WireBridgeModel;
}

/**
 * First light is not testable until the taught gate and both bridge nets exist.
 * Other missions retain their existing test policy until their structural
 * contracts are modeled here explicitly.
 */
export function missionStructureReadyForTest(
  mission: Mission | null | undefined,
  components: readonly Pick<YComponent, "typeId" | "label">[],
  wireCount: number,
): boolean {
  if (!mission) return false;
  if (mission.id === PLAY_FIRST_LIGHT_MISSION_ID) {
    const hasInput = components.some(
      (component) => component.typeId === "C-INPUT" && component.label === "A",
    );
    const hasOutput = components.some(
      (component) => ["C-OUTPUT", "C-LED"].includes(component.typeId) && component.label === "Y",
    );
    return (
      hasInput &&
      hasOutput &&
      !components.some((component) => component.typeId === "C-NOT") &&
      wireCount === 1
    );
  }
  if (mission.id !== "sf.first-light") return true;
  const hasInput = components.some(
    (component) => component.typeId === "C-INPUT" && (!component.label || component.label === "A"),
  );
  const hasOutput = components.some(
    (component) =>
      ["C-OUTPUT", "C-LED", "C-PIXEL"].includes(component.typeId) &&
      (!component.label || component.label === "Y"),
  );
  return (
    hasInput &&
    hasOutput &&
    components.some((component) => component.typeId === "C-NOT") &&
    wireCount >= 2
  );
}

/** Board overlay memos + hierarchy foreshadow effect (verbatim move). */
export function createStudioBoardOverlayOwner(p: StudioBoardOverlayPorts): StudioBoardOverlayOwner {
  const notTipSnap = createMemo(() => notTipForMission(p.activeMission()?.id, p.locale()));

  const missionClearedModel = createMemo(() => {
    const cleared = p.clearedToast();
    const nextMission = cleared?.nextId
      ? (MISSIONS.find((mission) => mission.id === cleared.nextId) ?? { id: cleared.nextId })
      : null;
    return playCompletion(
      buildMissionClearedModel({
        cleared,
        nextTrack: nextMission ? (missionTrackOf(nextMission) ?? "lab") : "lab",
        nextLabel: clearAdvanceLabel(
          p.clearAdvanceLeft(),
          `${t("clear.nextMissionBtn", p.locale())}${cleared?.nextTitle ? ` · ${cleared.nextTitle}` : ""}`,
        ),
        pathChoiceNeeded: p.pathChoiceNeeded(),
        tip: notTipSnap(),
      }),
      p.activeMission()?.id,
      p.playCampaign?.(),
      p.locale(),
      p.playMetadata?.(),
    );
  });

  const collapseFailureModel = createMemo(() => {
    const mission = p.activeMission();
    const check = p.missionCheck();
    const budget = p.boardBudget();
    const score = p.factoryScore();
    return buildCollapseFailureModel({
      kind: p.failKind(),
      title: mission
        ? missionCopy(mission.id, p.locale(), mission).title
        : t("fail.structureFailed", p.locale()),
      coach: check ? coachFirstFail(check, mission, p.locale()) : "",
      questHint: mission
        ? scaffoldHintCopy(mission.id, p.locale(), buildScaffoldHint(mission) || mission.hint || "")
        : "",
      check,
      notTip: notTipSnap(),
      cmosForgeAvailable: mission?.id === "sf.cmos-inv" && !p.hasCmosForgeOpened(),
      board: { gates: budget.gates, wires: budget.wires, delay: budget.delay },
      factory: {
        label: score.label,
        total: score.total,
        capacity: score.capacity,
        blurb: score.blurb,
      },
      focusLabel:
        p.focusPref() === "on"
          ? t("status.focusOn", p.locale())
          : p.focusPref() === "off"
            ? t("status.focusFull", p.locale())
            : t("status.focusAuto", p.locale()),
      budget: mission?.budget ?? null,
    });
  });

  const primaryNext = createMemo(() => {
    const m = p.activeMission();
    const components = p.components();
    return primaryNextAction({
      onboardDone: [...(p.onboard().done ?? [])],
      onboardDismissed: !!p.onboard().dismissed,
      needsPredict: !!m?.requirePrediction,
      predictionLocked: p.predLockedUi(),
      hasComponents: components.length > 0,
      structureReady: missionStructureReadyForTest(m, components, p.wireCount()),
      recommendedType: recommendedPlaceType(m, components),
      ...(m?.id != null ? { missionId: m.id } : {}),
      ...(m ? { missionTitle: missionCopy(m.id, p.locale(), m).title || m.title } : {}),
    });
  });

  // foreshadow hierarchy on mission open
  createEffect(() => {
    const mid = p.activeMission()?.id;
    if (!mid) {
      p.setHierarchyBlock(null);
      return;
    }
    try {
      const cost = p.boardCostSnap();
      const board = {
        gates: cost.gates,
        modules: cost.modules,
        delay: cost.delay,
        area: cost.area,
      };
      const floor = p.foundryFloor();
      void foreshadowHierarchyWall(mid, board, floor);
      const gate = checkHierarchyWall(mid, board, floor);
      if (gate.ok === false) p.setHierarchyBlock(gate);
      else p.setHierarchyBlock(null);
    } catch {
      p.setHierarchyBlock(null);
    }
  });

  const boardOverlayInput = () => ({
    mission: p.activeMission(),
    components: p.components(),
    wireCount: p.wireCount(),
    completedIds: loadMissionProgress().completed.map(String),
    predictionLocked: !!p.predLockedUi(),
    failCount: p.stuckState().fails,
    forgeOpened: p.hasCmosForgeOpened(),
    implLevel: p.implLevel(),
    coreLabOk: coreLabPassed("sum3"),
    hasPrimaryAssembleCoach: hasPrimaryAssembleCoach(p.activeMission()?.id),
    bossStatic: p.activeMission()?.id === "sf.gate1-boss" && p.bossPhase() === "static",
  });
  const boardRescueModel = createMemo(() => buildBuildRescueModel(boardOverlayInput()));
  const boardWireBridgeModel = createMemo(() => buildWireBridgeModel(boardOverlayInput()));

  return {
    notTipSnap,
    missionClearedModel,
    collapseFailureModel,
    primaryNext,
    boardRescueModel,
    boardWireBridgeModel,
  };
}
