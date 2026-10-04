import { uiText as t, type LocaleId } from "../lib/i18n";
import type { BoardCoachSurfacePorts } from "./boardCoachModel";

export type StudioBoardCoachOwnerPorts = Readonly<{
  locale: LocaleId;
  missionId: string | null;
  scaffold: string | null;
  kind: string | null;
  bossPhase: "living" | "static";
  cmosOpen: boolean;
  implLevel: string;
  wireBridgeVisible: boolean;
  tip: BoardCoachSurfacePorts["tip"];
  onRunWireBridge: () => void;
  onOpenSupport: BoardCoachSurfacePorts["onOpenSupport"];
  empty: boolean;
  primaryNext: BoardCoachSurfacePorts["primaryNext"];
  hierarchyBlock: BoardCoachSurfacePorts["hierarchyBlock"];
  armedName: string | null;
  paused: boolean;
  tool: string;
  foundryModules: BoardCoachSurfacePorts["foundryModules"];
  armedId: string | null;
  armedRef: string | null;
  onPrimary: () => void;
  hasSelection: boolean;
  foldSelected: () => void;
  setStatus: (message: string) => void;
  onArmModule: BoardCoachSurfacePorts["onArmModule"];
  wallMeter: BoardCoachSurfacePorts["wallMeter"];
  onStamp: () => void;
  onChain: () => void;
  sequentialVisible: boolean;
  sequentialLevel: string | number;
  labelsRequired: boolean;
  edges: BoardCoachSurfacePorts["edges"];
  timing: BoardCoachSurfacePorts["timing"];
  scoreControls?: BoardCoachSurfacePorts["scoreControls"];
  clockStepPending?: boolean | undefined;
  onDistributeClock: () => void;
  onStepEdge: () => void;
  onTick: () => void;
  completedCount: number;
  onOpenFoundry: () => void;
  labCoach: BoardCoachSurfacePorts["labCoach"];
  pathChoiceNeeded: boolean;
  onContinuePath: () => void;
  onShowPaths: () => void;
}>;

export function coachBossStatic(missionId: string | null, bossPhase: "living" | "static"): boolean {
  return missionId === "sf.gate1-boss" && bossPhase === "static";
}

export function coachFoundryFloorVisible(completedCount: number): boolean {
  return completedCount >= 5;
}

export function foldSelectedOrHint(
  input: Readonly<{
    hasSelection: boolean;
    fold: () => void;
    setStatus: (message: string) => void;
    hint: string;
  }>,
): void {
  if (!input.hasSelection) {
    input.setStatus(input.hint);
    return;
  }
  input.fold();
}

export function createStudioBoardCoachOwner(p: StudioBoardCoachOwnerPorts): BoardCoachSurfacePorts {
  const locale = p.locale;
  return {
    locale,
    missionId: p.missionId,
    scaffold: p.scaffold,
    kind: p.kind,
    bossStatic: coachBossStatic(p.missionId, p.bossPhase),
    cmosOpen: p.cmosOpen || p.implLevel === "cmos",
    wireBridgeVisible: p.wireBridgeVisible,
    tip: p.tip,
    onRunWireBridge: p.onRunWireBridge,
    onOpenSupport: p.onOpenSupport,
    empty: p.empty,
    primaryNext: p.primaryNext,
    hierarchyBlock: p.hierarchyBlock,
    armedName: p.armedName,
    paused: p.paused,
    tool: p.tool,
    foundryModules: p.foundryModules,
    armedId: p.armedId,
    armedRef: p.armedRef,
    onPrimary: p.onPrimary,
    onFold: () =>
      foldSelectedOrHint({
        hasSelection: p.hasSelection,
        fold: p.foldSelected,
        setStatus: p.setStatus,
        hint: t("status.hierarchyFoldHint", locale),
      }),
    onArmModule: p.onArmModule,
    wallMeter: p.wallMeter,
    onStamp: p.onStamp,
    onChain: p.onChain,
    sequentialVisible: p.sequentialVisible,
    sequentialLevel: p.sequentialLevel,
    labelsRequired: p.labelsRequired,
    edges: p.edges,
    timing: p.timing,
    scoreControls: p.scoreControls,
    clockStepPending: p.clockStepPending,
    onAddClock: () => p.setStatus(t("status.placeClockRegister", locale)),
    onDistributeClock: p.onDistributeClock,
    onStepEdge: p.onStepEdge,
    onTick: p.onTick,
    foundryFloorVisible: coachFoundryFloorVisible(p.completedCount),
    onOpenFoundry: p.onOpenFoundry,
    labCoach: p.labCoach,
    pathChoiceNeeded: p.pathChoiceNeeded,
    onContinuePath: p.onContinuePath,
    onShowPaths: p.onShowPaths,
  };
}
