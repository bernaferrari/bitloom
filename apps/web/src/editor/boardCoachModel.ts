import { uiText as t, type LocaleId } from "../lib/i18n";
import type { HierarchyGateResult } from "../lib/foundryFloor";
import { hierarchyReliefHint, hierarchyReliefLabel } from "../lib/foundryFloor";
import {
  localizeHierarchyMessage,
  localizeHierarchyReliefHint,
  localizeHierarchyReliefLabel,
} from "../lib/hierarchyWallCopy";
import { localizePrimaryNextDetail, localizePrimaryNextLabel } from "../lib/primaryNextCopy";
import type { BoardCoachSurfaceProps } from "./BoardCoachSurface";
import type { BoardCoachOverlaysProps } from "./BoardCoachOverlays";
import type { BoardDecisionOverlaysProps } from "./BoardDecisionOverlays";
import type { BoardWireBridgeCoachProps } from "./BoardWireBridgeCoach";
import type { LabCoachDockProps } from "./LabCoachDock";
import type { SequentialCoachPanelProps } from "./SequentialCoachPanel";

export function coachModeOverlay(
  armedName: string | null,
  paused: boolean,
  tool: string,
  locale: LocaleId,
): BoardCoachSurfaceProps["overlays"]["mode"] {
  if (armedName) {
    return {
      kind: "stamp",
      goal: t("chrome.stampModeGoal", locale).replace("{name}", armedName),
      blurb: t("chrome.stampModeBlurb", locale),
      support: t("chrome.stampModeSupport", locale),
    };
  }
  if (!paused && tool === "wire") {
    return {
      kind: "wire",
      goal: t("chrome.wireModeGoal", locale),
      blurb: t("chrome.wireModeBlurb", locale),
      support: t("chrome.wireModeSupport", locale),
    };
  }
  if (!paused && tool === "place") {
    return {
      kind: "place",
      goal: t("chrome.placeModeGoal", locale),
      blurb: t("chrome.placeModeBlurb", locale),
      support: t("chrome.placeModeSupport", locale),
    };
  }
  return null;
}

export function coachPathDecision(
  needed: boolean,
  locale: LocaleId,
): BoardCoachSurfaceProps["pathDecision"]["path"] {
  if (!needed) return null;
  return {
    kicker: t("clear.certComplete", locale),
    title: t("path.chooseToast", locale),
    description: t("rail.unlockStage1Mit", locale),
    goal: t("toast.pathChoiceGoal", locale),
    blurb: t("toast.pathChoiceBlurb", locale),
    tipSupport: t("toast.pathChoiceSupport", locale),
    continueLabel: t("cta.continueBoolean", locale),
    allPathsLabel: t("cta.seeAllPaths", locale),
    support: t("path.choiceSupport", locale),
  };
}

export function coachInventoryOverlay(
  modules: readonly { id: string; ref: string; name: string }[],
  armedId: string | null,
  armedRef: string | null,
  locale: LocaleId,
): BoardCoachSurfaceProps["overlays"]["inventory"] {
  if (modules.length === 0) return null;
  return {
    title: t("status.foundryInvTitle", locale),
    hint: t("status.foundryInvHint", locale),
    support: t("status.foundryInvSupport", locale),
    modules: modules.slice(0, 8).map((module) => ({
      id: module.id,
      ref: module.ref,
      name: module.name || module.ref,
      armed: armedId === module.id || armedRef === module.ref,
      title: t("status.foundryStampTitle", locale).replace("{name}", module.name || module.ref),
    })),
  };
}

export type BoardCoachSupportTopic =
  | "factory"
  | "hierarchy"
  | "progress"
  | "softlock"
  | "testStructure"
  | "pathChoice";

export type BoardCoachSurfacePorts = Readonly<{
  locale: LocaleId;
  missionId: string | null;
  scaffold: string | null;
  kind: string | null;
  bossStatic: boolean;
  cmosOpen: boolean;
  wireBridgeVisible: boolean;
  tip: BoardWireBridgeCoachProps["tip"];
  onRunWireBridge: () => void;
  onOpenSupport: (topic: BoardCoachSupportTopic) => void;
  empty: boolean;
  primaryNext: { verb: string; label: string; detail: string } | null;
  hierarchyBlock: HierarchyGateResult | null;
  armedName: string | null;
  paused: boolean;
  tool: string;
  foundryModules: readonly { id: string; ref: string; name: string }[];
  armedId: string | null;
  armedRef: string | null;
  onPrimary: () => void;
  onFold: () => void;
  onArmModule: (id: string) => void;
  wallMeter: {
    jobTitle: string;
    chips: readonly { label: string }[];
    stamp?: { blurb?: string } | null;
  } | null;
  onStamp: () => void;
  onChain: () => void;
  sequentialVisible: boolean;
  sequentialLevel: string | number;
  labelsRequired: boolean;
  edges: readonly string[];
  timing: SequentialCoachPanelProps["timing"];
  scoreControls?: SequentialCoachPanelProps["scoreControls"];
  onAddClock: () => void;
  onDistributeClock: () => void;
  clockStepPending?: boolean | undefined;
  onStepEdge: () => void;
  onTick: () => void;
  foundryFloorVisible: boolean;
  onOpenFoundry: () => void;
  labCoach: LabCoachDockProps;
  pathChoiceNeeded: boolean;
  onContinuePath: () => void;
  onShowPaths: () => void;
}>;

export function createBoardCoachSurfaceProps(p: BoardCoachSurfacePorts): BoardCoachSurfaceProps {
  const locale = p.locale;
  const hierarchy = p.hierarchyBlock;
  return {
    wireBridge: {
      locale,
      missionId: p.missionId,
      scaffold: p.scaffold,
      kind: p.kind,
      bossStatic: p.bossStatic,
      cmosOpen: p.cmosOpen,
      visible: p.wireBridgeVisible,
      tip: p.tip,
      onRun: p.onRunWireBridge,
      onOpenSupport: () => p.onOpenSupport("softlock"),
    },
    overlays: {
      primary:
        !p.empty && p.primaryNext
          ? {
              verb: p.primaryNext.verb,
              label: localizePrimaryNextLabel(p.primaryNext.label, locale),
              detail: localizePrimaryNextDetail(p.primaryNext.detail, locale),
            }
          : null,
      tip: p.tip ? { truth: "", blurb: "", ...p.tip } : null,
      hierarchy: hierarchy
        ? {
            label: localizeHierarchyReliefLabel(hierarchyReliefLabel(hierarchy), locale),
            message: localizeHierarchyMessage(hierarchy, locale),
            hint: localizeHierarchyReliefHint(hierarchyReliefHint(hierarchy), locale),
            fold: t("status.foldRelief", locale),
            support: t("status.hierarchySupportFaq", locale),
            tipBlurb: t("hierarchy.tipBlurb", locale),
            tipSupport: t("hierarchy.tipSupport", locale),
          }
        : null,
      mode: coachModeOverlay(p.armedName, p.paused, p.tool, locale),
      inventory: coachInventoryOverlay(p.foundryModules, p.armedId, p.armedRef, locale),
      onPrimary: p.onPrimary,
      onFold: p.onFold,
      onArmModule: p.onArmModule,
      onOpenSupport: p.onOpenSupport,
    },
    wallDecision: {
      wall: p.wallMeter
        ? {
            jobTitle: p.wallMeter.jobTitle,
            chips: p.wallMeter.chips,
            stampBlurb: p.wallMeter.stamp?.blurb ?? null,
            stampLabel: t("status.stampWidth", locale),
            chainLabel: t("status.chainWidth", locale),
            support: t("status.wallMeterSupport", locale),
            tipBlurb: t("width.tipBlurb", locale),
            tipSupport: t("width.tipSupport", locale),
          }
        : null,
      path: null,
      tip: p.tip ? { truth: "", blurb: "", ...p.tip } : null,
      onStamp: p.onStamp,
      onChain: p.onChain,
      onContinuePath: () => undefined,
      onShowPaths: () => undefined,
      onOpenSupport: p.onOpenSupport,
    },
    sequential: {
      locale,
      missionId: p.missionId,
      visible: p.sequentialVisible,
      level: p.sequentialLevel,
      labelsRequired: p.labelsRequired,
      edges: p.edges,
      timing: p.timing,
      scoreControls: p.scoreControls,
      clockStepPending: p.clockStepPending,
      onOpenSupport: p.onOpenSupport,
      onAddClock: p.onAddClock,
      onDistributeClock: p.onDistributeClock,
      onStepEdge: p.onStepEdge,
      onTick: p.onTick,
    },
    foundryFloor: {
      visible: p.foundryFloorVisible,
      label: t("status.foundryFloorBtn", locale),
      onOpen: p.onOpenFoundry,
    },
    labCoach: p.labCoach,
    pathDecision: {
      wall: null,
      path: coachPathDecision(p.pathChoiceNeeded, locale),
      tip: null,
      onStamp: () => undefined,
      onChain: () => undefined,
      onContinuePath: p.onContinuePath,
      onShowPaths: p.onShowPaths,
      onOpenSupport: p.onOpenSupport,
    },
  };
}
