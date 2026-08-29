import type { YComponent } from "@signal-foundry/collab";
import type { Mission, MissionCheck } from "../lib/missions";
import type { CostSnap } from "../lib/foundryFloor";
import {
  needsAndWireBridge,
  needsBinarySpineWireBridge,
  needsBuildRescue,
  needsCmosOpen,
  needsCodeAndFix,
  needsCmpEqWireBridge,
  needsCoreLabSum,
  needsFirstLightWireBridge,
  needsFsmToggleWireBridge,
  needsFullAddAssemble,
  needsGate1BossWireBridge,
  needsHalfAddWireBridge,
  needsMuxSpineWireBridge,
  needsMuxWireBridge,
  needsOrCoverWireBridge,
  needsRegHoldWireBridge,
  needsShiftRegWireBridge,
  recommendedPlaceType,
  type WireBridgeComp,
  type WireBridgeWire,
} from "../lib/firstHour";
import type { BuildRescueToastProps } from "./BuildRescueToast";
import type { BoardWireBridgeCoachProps } from "./BoardWireBridgeCoach";
import type { MissionClearedModel } from "./MissionClearedToast";
import type { CollapseFailureModel, FailureKind } from "./CollapseFailureToast";

type SnapshotComponent = WireBridgeComp & { code?: string };

export type BoardOverlayModelInput = Readonly<{
  mission: Mission | null;
  components: readonly Pick<YComponent, "id" | "typeId" | "x" | "y" | "label" | "code">[];
  wireCount: number;
  completedIds: readonly string[];
  predictionLocked: boolean;
  failCount: number;
  forgeOpened: boolean;
  implLevel: string;
  coreLabOk: boolean;
  hasPrimaryAssembleCoach: boolean;
  bossStatic: boolean;
}>;

function snapshotComponents(components: BoardOverlayModelInput["components"]): SnapshotComponent[] {
  return components.map((component) => ({
    id: String(component.id),
    typeId: component.typeId,
    x: component.x,
    y: component.y,
    ...(component.label ? { label: component.label } : {}),
    ...(component.code !== undefined ? { code: component.code } : {}),
  }));
}

function snapshotWires(wireCount: number): WireBridgeWire[] {
  return Array.from({ length: wireCount }, () => ({ points: [0, 0, 1, 1] }));
}

export type BuildRescueModel = Pick<
  BuildRescueToastProps,
  | "visible"
  | "codeMode"
  | "wireReady"
  | "staticReview"
  | "bossStatic"
  | "recommendedType"
  | "predictionRequired"
>;

export function buildBuildRescueModel(input: BoardOverlayModelInput): BuildRescueModel {
  const components = snapshotComponents(input.components);
  const wires = snapshotWires(input.wireCount);
  const mission = input.mission;
  const recommendedType = recommendedPlaceType(mission, components);
  const wireReady =
    !!mission &&
    (needsFirstLightWireBridge(mission.id, components, wires) ||
      needsAndWireBridge(mission.id, components, wires) ||
      needsOrCoverWireBridge(mission.id, components, wires) ||
      needsBinarySpineWireBridge(mission.id, components, wires) ||
      needsMuxSpineWireBridge(mission.id, components, wires));
  const codeMode =
    mission?.id === "sf.code-and" ||
    (components.some((component) => component.typeId === "C-CODE") && !recommendedType);
  return {
    visible:
      !input.hasPrimaryAssembleCoach &&
      needsBuildRescue({
        mission,
        components,
        predictionLocked: input.predictionLocked,
        failCount: input.failCount,
        wireCount: input.wireCount,
        forgeOpened: input.forgeOpened,
        implLevel: input.implLevel,
        blueprintComplete:
          typeof document !== "undefined" &&
          document.documentElement.dataset.blueprintComplete === mission?.id,
        completedIds: [...input.completedIds],
        coreLabOk: input.coreLabOk,
      }),
    codeMode,
    wireReady,
    staticReview: mission?.scaffold === "blueprint" || mission?.kind === "static_cert",
    bossStatic: input.bossStatic,
    recommendedType,
    predictionRequired:
      !!mission?.requirePrediction && !input.predictionLocked && !input.hasPrimaryAssembleCoach,
  };
}

export type WireBridgeModel = Pick<BoardWireBridgeCoachProps, "visible">;

export type MissionClearedState = Readonly<{
  title: string;
  nextId?: string;
  nextTitle?: string;
  takeaway?: string;
  spineDone?: boolean;
  offerFold?: boolean;
}>;

export type MissionClearedModelInput = Readonly<{
  cleared: MissionClearedState | null;
  nextTrack: string;
  nextLabel: string;
  pathChoiceNeeded: boolean;
  tip: MissionClearedModel["tip"];
}>;

export function buildMissionClearedModel(
  input: MissionClearedModelInput,
): MissionClearedModel | null {
  const cleared = input.cleared;
  if (!cleared) return null;
  return {
    title: cleared.title,
    nextTitle: cleared.nextTitle ?? null,
    nextId: cleared.nextId ?? null,
    nextTrack: input.nextTrack,
    nextLabel: input.nextLabel,
    takeaway: cleared.takeaway ?? null,
    pathChoiceNeeded: input.pathChoiceNeeded,
    offerFold: !!cleared.offerFold,
    spineDone: !!cleared.spineDone,
    tip: input.tip,
  };
}

export type CollapseFailureModelInput = Readonly<{
  kind: FailureKind;
  title: string;
  coach: string;
  questHint: string;
  check: Pick<MissionCheck, "message" | "budgetFail" | "failRow" | "failIn" | "failOutputs"> | null;
  notTip: CollapseFailureModel["notTip"];
  cmosForgeAvailable: boolean;
  board: Pick<CostSnap, "gates" | "wires" | "delay">;
  factory: CollapseFailureModel["factory"];
  focusLabel: string;
  budget: CollapseFailureModel["budget"];
}>;

export function buildCollapseFailureModel(input: CollapseFailureModelInput): CollapseFailureModel {
  const check = input.check;
  return {
    kind: input.kind,
    title: input.title,
    message: check?.message ?? null,
    coach: input.coach,
    questHint: input.questHint,
    budgetFail: !!check?.budgetFail,
    failRow: check?.failRow ?? null,
    failInputs: check?.failIn ? { ...check.failIn } : null,
    failOutputs: check?.failOutputs ? [...check.failOutputs] : [],
    notTip: input.notTip,
    cmosForgeAvailable: input.cmosForgeAvailable,
    board: input.board,
    factory: input.factory,
    focusLabel: input.focusLabel,
    budget: input.budget,
  };
}

export function buildWireBridgeModel(input: BoardOverlayModelInput): WireBridgeModel {
  const mission = input.mission;
  const components = snapshotComponents(input.components);
  const wires = snapshotWires(input.wireCount);
  const missionId = mission?.id;
  if (missionId && input.completedIds.includes(missionId)) return { visible: false };
  const visible =
    needsFirstLightWireBridge(missionId, components, wires) ||
    needsAndWireBridge(missionId, components, wires) ||
    needsOrCoverWireBridge(missionId, components, wires) ||
    needsBinarySpineWireBridge(missionId, components, wires) ||
    needsMuxSpineWireBridge(missionId, components, wires) ||
    needsMuxWireBridge(missionId, components, wires) ||
    needsHalfAddWireBridge(missionId, components, wires) ||
    needsFullAddAssemble(missionId, components, wires) ||
    needsCmpEqWireBridge(missionId, components, wires) ||
    (missionId === "sf.code-and" && needsCodeAndFix(components)) ||
    needsCmosOpen({
      missionId,
      components,
      wires,
      forgeOpened: input.forgeOpened,
      implLevel: input.implLevel,
    }) ||
    needsFsmToggleWireBridge(missionId, components, wires) ||
    needsShiftRegWireBridge(missionId, components, wires) ||
    needsGate1BossWireBridge(missionId, components, wires) ||
    needsRegHoldWireBridge(missionId, components, wires) ||
    needsCoreLabSum(missionId, input.coreLabOk) ||
    ((mission?.scaffold === "blueprint" ||
      mission?.kind === "static_cert" ||
      (missionId === "sf.gate1-boss" && input.bossStatic)) &&
      !(
        typeof document !== "undefined" &&
        document.documentElement.dataset.blueprintComplete === missionId
      ));
  return { visible };
}

export type { SnapshotComponent };
