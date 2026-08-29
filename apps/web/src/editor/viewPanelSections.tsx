// @ts-nocheck — View ctx fields are loosely typed at the render boundary
// (see circuitStudioViewCtx.ts); sections stay verbatim JSX moves from
// CircuitStudioView with props threaded through the existing ctx types.

import type { StudioViewActionSlices } from "./studioViewActionSlices";
import type { CircuitStudioViewCtx } from "./circuitStudioViewCtx";
import { Show } from "solid-js";
import { BoardRescueSurface } from "./BoardRescueSurface";
import {
  createBoardRescueSurfaceProps,
  boardCelebrationBudget,
  celebrationNextLabLabel,
} from "./boardRescueSurfaceModel";
import { createStudioBoardRescueOwner } from "./studioBoardRescueOwner";
import { BoardCoachSurface } from "./BoardCoachSurface";
import { createBoardCoachSurfaceProps } from "./boardCoachModel";
import { createStudioBoardCoachOwner } from "./studioBoardCoachOwner";
import { StudioRecoverySurface } from "./StudioRecoverySurface";
import {
  applyFreePlayWorkspace,
  applyProgressReset,
  createStudioRecoveryActions,
  dismissLocalTip,
  foldNonContractSelection,
  applyQuestHint,
  persistFreePlaySession,
  scrollKeymapCard,
  scrollPredictCoach,
  stuckLabPathLabel,
} from "./studioRecoveryActions";
import {
  applyArchitecturePathChoice,
  applyRailPathChoice,
  createMissionRailActions,
  cycleCampaignDifficulty,
} from "./studioMissionRailActions";
import { hasPrimaryAssembleCoach, needsSeedRescue, recommendedPlaceType } from "../lib/firstHour";
import {
  applyLogicOnlyPathChoice,
  applyMissionBoardSeed,
  focusBlueprintAnswer,
  focusPredictionCoach,
  gateCountExcludingIo,
  tickSequentialWave,
} from "./studioBoardActions";
import { missionWantsSeqLabels } from "../lib/missionTrack";
import { pushEdgeWaveSample } from "../lib/foundryFloor";
import { missionCopy, scaffoldHintCopy } from "../lib/missionCopy";
import { resetLocalProgress } from "../lib/softlockRecovery";
import { clearFanfareLabel } from "../lib/clearFanfare";
import { budgetCoachCopy } from "../lib/budgetCoachCopy";
import {
  capsuleTitle,
  currentStage,
  labBeatForCapsule,
  teachingSpineComplete,
  highestClearedStageIndex,
} from "../lib/curriculumStages";
import { loadMissionProgress, buildScaffoldHint, MISSIONS } from "../lib/missions";
import { loadCampaign } from "../lib/campaignPaths";
import { hasCmosForgeOpened } from "../lib/studioSession";
import { getPredictionLocked, setActiveMissionId } from "../lib/predGate";
import { emptyStuck } from "../lib/steamBridge";
import { CONTRACT_TYPE } from "../lib/contractFrame";
import { coreLabPassed } from "../lib/coreLabGate";
import { saveFocusPref } from "../lib/focusMode";
import { listComponents } from "@signal-foundry/collab";
import { t } from "../lib/i18n";
import { StudioMissionRailSurface } from "./StudioMissionRailSurface";
import { StudioRightRail } from "./StudioRightRail";
import { StudioDesignRailSurface } from "./StudioDesignRailSurface";
import { createStudioMissionRailSnapshot } from "./studioMissionRailOwner";
import { buildMissionReadinessModel } from "./features/missionReadinessModel";
import { examPassed } from "../lib/examGate";
import { glossaryTermsIn } from "../lib/glossary";
import { missionGlossarySource, firstOpenElective, persistTourStep } from "./studioBoardActions";
import { easeDemand, raiseDemand, type DemandLevel } from "../lib/demandDial";
import { setCampaignDifficulty } from "../lib/campaignPaths";
import { dismissOnboard, onboardComplete } from "../lib/onboardingChecklist";

type StudioViewCtx = CircuitStudioViewCtx & StudioViewActionSlices;

/** Board overlays: rescue surface, coach surface, and recovery surface over the canvas. */
export function StudioBoardOverlaysSection(props: {
  ctx: Pick<
    StudioViewCtx,
    | "achToast"
    | "activeMission"
    | "armFoundryModule"
    | "armedFoundryMod"
    | "askWhyOnFail"
    | "binding"
    | "blueprintMode"
    | "boardBudget"
    | "boardRescueModel"
    | "boardWireBridgeModel"
    | "bossPhase"
    | "celebrate"
    | "chainWidthModules"
    | "choosePlaceType"
    | "clearFanfareKind"
    | "clearNextLabId"
    | "clearedToast"
    | "components"
    | "clockPhase"
    | "collapse"
    | "collapseFailureModel"
    | "completedCountChrome"
    | "completedMissions"
    | "controllerTip"
    | "deckMode"
    | "desktopInfo"
    | "distributeClockTree"
    | "edgeWaveStrip"
    | "focusCmosForge"
    | "focusBlueprintAnswer"
    | "focusPredictionCoach"
    | "focusPref"
    | "foldModule"
    | "foundryFloor"
    | "gamepadConnected"
    | "ghostToast"
    | "goFoundryFloorNav"
    | "goNextMission"
    | "hierarchyBlock"
    | "implLevel"
    | "isEmpty"
    | "keyboardTip"
    | "labDockOpenChrome"
    | "labHint"
    | "lastFailTrace"
    | "leaveParentModule"
    | "localeId"
    | "missionCheck"
    | "missionClearedModel"
    | "moduleStack"
    | "nextUnlockToast"
    | "notTipSnap"
    | "openMissionById"
    | "openSettingsSupport"
    | "pathChoiceNeeded"
    | "pausedStudio"
    | "persistWorkspaceMode"
    | "primaryNext"
    | "props"
    | "quitConfirm"
    | "refresh"
    | "restoreActiveMissionSeed"
    | "seedMissionBoard"
    | "selectedIds"
    | "runCoachAction"
    | "runPrimaryNext"
    | "runSim"
    | "sampleSeqLabeledValues"
    | "seedDemo"
    | "seqCoachSnap"
    | "setActiveMission"
    | "setBlueprintMode"
    | "setCampaignTick"
    | "setCelebrate"
    | "setClearNextLabId"
    | "setClearedToast"
    | "setControllerTip"
    | "setEdgeWave"
    | "setFocusPref"
    | "setInspectorTab"
    | "setKeyboardTip"
    | "setLabHint"
    | "setMissionCheck"
    | "setPausedStudio"
    | "setQuitConfirm"
    | "setRightOpen"
    | "setRightPanelOpen"
    | "setSelectedIds"
    | "setSettingsOpen"
    | "setSettingsSupportOpen"
    | "setSimRunning"
    | "setStageToast"
    | "setStageToastNextId"
    | "setStageToastUnlocks"
    | "setStatus"
    | "setStuckOpen"
    | "setStuckState"
    | "setTool"
    | "simRunning"
    | "stageToast"
    | "stageToastNextId"
    | "stageToastUnlocks"
    | "stampWidthModules"
    | "stepClockEdge"
    | "stuckOpen"
    | "stuckState"
    | "studyEvents"
    | "timingCoachSnap"
    | "tool"
    | "wallMeterSnap"
  >;
}) {
  const {
    achToast,
    activeMission,
    armFoundryModule,
    armedFoundryMod,
    askWhyOnFail,
    binding,
    blueprintMode,
    boardBudget,
    boardRescueModel,
    boardWireBridgeModel,
    bossPhase,
    celebrate,
    chainWidthModules,
    choosePlaceType,
    clearFanfareKind,
    clearNextLabId,
    clearedToast,
    components,
    clockPhase,
    collapse,
    collapseFailureModel,
    completedCountChrome,
    completedMissions,
    controllerTip,
    deckMode,
    desktopInfo,
    distributeClockTree,
    edgeWaveStrip,
    focusCmosForge,
    focusBlueprintAnswer,
    focusPredictionCoach,
    focusPref,
    foldModule,
    foundryFloor,
    gamepadConnected,
    ghostToast,
    goFoundryFloorNav,
    goNextMission,
    grantAchievement,
    hierarchyBlock,
    implLevel,
    isEmpty,
    keyboardTip,
    labDockOpenChrome,
    labHint,
    lastFailTrace,
    leaveParentModule,
    localeId,
    missionCheck,
    missionClearedModel,
    moduleStack,
    nextUnlockToast,
    notTipSnap,
    openMissionById,
    openSettingsSupport,
    pathChoiceNeeded,
    pausedStudio,
    persistWorkspaceMode,
    primaryNext,
    props: viewProps,
    quitConfirm,
    refresh,
    restoreActiveMissionSeed,
    seedMissionBoard,
    selectedIds,
    runCoachAction,
    runPrimaryNext,
    runSim,
    sampleSeqLabeledValues,
    seedDemo,
    seqCoachSnap,
    setActiveMission,
    setBlueprintMode,
    setCampaignTick,
    setCelebrate,
    setClearNextLabId,
    setClearedToast,
    setControllerTip,
    setEdgeWave,
    setFocusPref,
    setInspectorTab,
    setKeyboardTip,
    setLabHint,
    setMissionCheck,
    setPausedStudio,
    setQuitConfirm,
    setRightOpen,
    setRightPanelOpen,
    setSelectedIds,
    setSettingsOpen,
    setSettingsSupportOpen,
    setSimRunning,
    setStageToast,
    setStageToastNextId,
    setStageToastUnlocks,
    setStatus,
    setStuckOpen,
    setStuckState,
    setTool,
    simRunning,
    stageToast,
    stageToastNextId,
    stageToastUnlocks,
    stampWidthModules,
    stepClockEdge,
    stuckOpen,
    stuckState,
    studyEvents,
    timingCoachSnap,
    tool,
    wallMeterSnap,
  } = props.ctx;
  return (
    <>
      <BoardRescueSurface
        {...createBoardRescueSurfaceProps(
          createStudioBoardRescueOwner({
            locale: localeId(),
            empty: isEmpty(),
            clearedToast: !!clearedToast(),
            blueprintMode: blueprintMode(),
            missionScaffold: activeMission()?.scaffold,
            insideModule: moduleStack().length > 0,
            onPlaceStarter: seedDemo,
            onLeaveModule: leaveParentModule,
            onOpenSupport: openSettingsSupport,
            setInspectorTab,
            setRightPanelOpen,
            setRightOpen,
            setStatus,
            achievement: achToast()
              ? { id: achToast()!.id, title: achToast()!.title, blurb: achToast()!.blurb }
              : null,
            ghostText: ghostToast(),
            celebrating: celebrate(),
            fanfare: clearFanfareKind(),
            totalCleared: completedMissions().length,
            fanfareKicker: clearFanfareLabel(
              clearFanfareKind(),
              localeId() === "pt-BR" ? "pt-BR" : "en",
            ),
            mission: activeMission(),
            missionTitle: activeMission()
              ? missionCopy(activeMission()!.id, localeId(), activeMission()!).title
              : "",
            celebrationBudget: boardCelebrationBudget(
              localeId(),
              boardBudget(),
              activeMission()?.budget,
              budgetCoachCopy,
            ),
            ghostBest: activeMission()
              ? (foundryFloor().ghosts[activeMission()!.id] ?? null)
              : null,
            nextLabLabel: clearNextLabId()
              ? celebrationNextLabLabel(
                  clearNextLabId(),
                  labBeatForCapsule(
                    currentStage(completedMissions()),
                    clearNextLabId()!,
                    localeId(),
                  ),
                  capsuleTitle(clearNextLabId()!, localeId()),
                  localeId(),
                )
              : null,
            nextUnlockTitle: nextUnlockToast(),
            stuckOpen: stuckOpen(),
            hasPrimaryCoach: hasPrimaryAssembleCoach(activeMission()?.id),
            seedNeeded: needsSeedRescue({
              mission: activeMission(),
              componentCount: components().length,
              gateCount: gateCountExcludingIo(components()),
              predictionLocked: getPredictionLocked(),
            }),
            tip: notTipSnap(),
            openNextLab: () => {
              const id = clearNextLabId();
              if (id) openMissionById(id, { forceSeed: true });
              setClearNextLabId(null);
              setCelebrate(false);
            },
            seedMission: () => {
              const mission = activeMission();
              if (mission) openMissionById(mission.id, { forceSeed: true });
            },
            rescueVisible: boardRescueModel().visible,
            missionId: activeMission()?.id ?? null,
            codeMode: boardRescueModel().codeMode,
            wireReady: boardRescueModel().wireReady,
            staticReview: boardRescueModel().staticReview,
            bossStatic: boardRescueModel().bossStatic,
            recommendedType: boardRescueModel().recommendedType,
            predictionRequired: boardRescueModel().predictionRequired,
            bindingReady: !!binding,
            recommended: recommendedPlaceType(activeMission(), components()),
            choosePlaceType,
            findCode: () =>
              binding
                ? listComponents(binding).find((component) => component.typeId === "C-CODE")
                : undefined,
            editCode: (id) => {
              setSelectedIds([id]);
              setInspectorTab("props");
              setRightPanelOpen(true);
              setTool("select");
              setStatus(t("status.editCodeBody", localeId()));
              refresh();
            },
            focusBlueprint: focusBlueprintAnswer,
            focusPrediction: focusPredictionCoach,
          }),
        )}
      />

      <BoardCoachSurface
        {...createBoardCoachSurfaceProps(
          createStudioBoardCoachOwner({
            locale: localeId(),
            missionId: activeMission()?.id ?? null,
            scaffold: activeMission()?.scaffold ?? null,
            kind: activeMission()?.kind ?? null,
            bossPhase: bossPhase(),
            cmosOpen: hasCmosForgeOpened(),
            implLevel: implLevel(),
            wireBridgeVisible: boardWireBridgeModel().visible,
            tip: notTipSnap(),
            onRunWireBridge: runCoachAction,
            onOpenSupport: openSettingsSupport,
            empty: isEmpty(),
            primaryNext: primaryNext(),
            hierarchyBlock: hierarchyBlock(),
            armedName: armedFoundryMod()?.name ?? null,
            paused: pausedStudio(),
            tool: tool(),
            foundryModules: foundryFloor().modules,
            armedId: armedFoundryMod()?.id ?? null,
            armedRef: armedFoundryMod()?.ref ?? null,
            onPrimary: runPrimaryNext,
            hasSelection: selectedIds().length > 0,
            foldSelected: () => {
              void foldModule();
            },
            setStatus,
            onArmModule: armFoundryModule,
            wallMeter: wallMeterSnap(),
            onStamp: stampWidthModules,
            onChain: chainWidthModules,
            sequentialVisible: !!seqCoachSnap() && !labDockOpenChrome(),
            sequentialLevel: seqCoachSnap()?.level ?? 0,
            labelsRequired: missionWantsSeqLabels(activeMission()),
            edges: edgeWaveStrip().edges,
            timing: timingCoachSnap(),
            onDistributeClock: distributeClockTree,
            onStepEdge: stepClockEdge,
            onTick: () =>
              tickSequentialWave({
                simRunning: simRunning(),
                setSimRunning,
                runSim,
                sample: sampleSeqLabeledValues,
                clockPhase,
                setEdgeWave,
                pushSample: pushEdgeWaveSample,
              }),
            completedCount: completedCountChrome(),
            onOpenFoundry: () => {
              armFoundryModule("latest");
              goFoundryFloorNav();
            },
            labCoach: {
              missionId: activeMission()?.id ?? null,
              completedCount:
                (loadMissionProgress() as { completed?: string[] }).completed?.length ?? 0,
              ...(loadCampaign().difficulty ? { pathDifficulty: loadCampaign().difficulty } : {}),
              onStatus: (msg) => setStatus(msg),
              onApplyBoard: () =>
                applyMissionBoardSeed({
                  mission: activeMission(),
                  seed: seedMissionBoard,
                  setStatus,
                  locale: localeId(),
                }),
            },
            pathChoiceNeeded: pathChoiceNeeded(),
            onContinuePath: () =>
              applyLogicOnlyPathChoice({
                locale: localeId(),
                projectId: viewProps.project.id,
                completedMissions: completedMissions(),
                openMission: (id) => openMissionById(id, { forceSeed: true }),
                setLabHint,
                setStatus,
                setClearedToast,
                bumpCampaign: () => setCampaignTick((value) => value + 1),
                grantPathWalker: () => grantAchievement("path_walker"),
                openMissionRail: () => {
                  setInspectorTab("mission");
                  setRightOpen(true);
                },
                choosePath: applyArchitecturePathChoice,
              }),
            onShowPaths: () => {
              setClearedToast(null);
              setInspectorTab("mission");
              setRightOpen(true);
              setStatus(t("status.questArchCards", localeId()));
            },
          }),
        )}
      />
      <StudioRecoverySurface
        locale={localeId()}
        mission={activeMission}
        completedMissions={completedMissions}
        storedCompletedMissions={() => loadMissionProgress().completed.map(String)}
        stuckOpen={stuckOpen}
        stuckState={stuckState}
        clearedToast={clearedToast}
        missionClearedModel={missionClearedModel}
        stageToast={stageToast}
        stageToastUnlocks={stageToastUnlocks}
        stageToastNextId={stageToastNextId}
        nextStageBeat={(id) =>
          labBeatForCapsule(currentStage(completedMissions()), id, localeId()) ?? null
        }
        stageNextTitle={(id) => capsuleTitle(id, localeId())}
        nextLabLabel={() => {
          const id = clearNextLabId() || labHint()?.stepId;
          return stuckLabPathLabel(
            id,
            id ? labBeatForCapsule(currentStage(completedMissions()), id, localeId()) : null,
            localeId(),
          );
        }}
        supportTopic={() => (hierarchyBlock() ? "hierarchy" : "softlock")}
        notTip={notTipSnap}
        missionCheck={missionCheck}
        lastFailureHasOutputs={() => !!lastFailTrace()?.outs?.length}
        collapseVisible={collapse}
        collapseModel={collapseFailureModel}
        desktopInfo={desktopInfo}
        keyboardTip={keyboardTip}
        gamepadConnected={gamepadConnected}
        controllerTip={controllerTip}
        deckMode={deckMode}
        pausedStudio={pausedStudio}
        quitConfirm={quitConfirm}
        celebrate={celebrate}
        bossPhase={bossPhase}
        primaryAssembleCoach={(id) => hasPrimaryAssembleCoach(id)}
        focusPref={focusPref}
        coreLabPassed={() => coreLabPassed("sum3")}
        actions={createStudioRecoveryActions({
          locale: localeId(),
          projectId: viewProps.project.id,
          runCoachAction,
          openSupport: openSettingsSupport,
          foldSelected: () => {
            if (!binding) return;
            setSelectedIds(foldNonContractSelection(listComponents(binding), CONTRACT_TYPE));
            void foldModule().then(() =>
              setClearedToast((current) => (current ? { ...current, offerFold: false } : current)),
            );
          },
          goNextOrOpen: (id) => {
            try {
              goNextMission();
            } catch {
              openMissionById(id, { forceSeed: true });
            }
          },
          clearedNextId: () => clearedToast()?.nextId,
          clearClearedToast: () => setClearedToast(null),
          setFreePlay: () =>
            applyFreePlayWorkspace({
              setActiveMission,
              setActiveMissionId,
              persistWorkspaceMode,
              setBlueprintMode,
              setMissionCheck,
              setInspectorTab,
              setRightPanelOpen,
              setStatus,
              locale: localeId(),
            }),
          persistFreePlay: () => persistFreePlaySession(viewProps.project.id),
          restoreSeed: () => {
            restoreActiveMissionSeed();
            setStuckState(emptyStuck());
            setStuckOpen(false);
          },
          openInspector: (tab) => {
            setInspectorTab(tab);
            setRightPanelOpen(true);
          },
          closeStuck: () => setStuckOpen(false),
          oscillationStuck: () => stuckState().lastSig === "oscillation",
          askWhyOnFail,
          focusPredict: focusPredictionCoach,
          nextLabId: () => clearNextLabId() || labHint()?.stepId,
          openMission: (id) => openMissionById(id, { forceSeed: true }),
          confirmReset: () => window.confirm(t("confirm.resetCertDevice", localeId())),
          resetProgress: () =>
            applyProgressReset({
              resetLocalProgress,
              setStatus,
              locale: localeId(),
              reload: () => location.reload(),
              clearStuck: () => {
                setStuckState(emptyStuck());
                setStuckOpen(false);
              },
            }),
          stageNextId: () => stageToastNextId(),
          clearStageToast: () => {
            setStageToast(null);
            setStageToastNextId(null);
            setStageToastUnlocks([]);
          },
          dismissKeyboardTip: () => {
            setKeyboardTip(false);
            dismissLocalTip("circuit-studio.keyTip");
          },
          dismissControllerTip: () => {
            setControllerTip(false);
            dismissLocalTip("circuit-studio.padTip");
          },
          resume: () => setPausedStudio(false),
          openKeymap: () => {
            setPausedStudio(false);
            setSettingsOpen(true);
            queueMicrotask(() => scrollKeymapCard());
          },
          openSettings: () => {
            setPausedStudio(false);
            setSettingsSupportOpen(false);
            setSettingsOpen(true);
          },
          setQuitConfirm,
          scrollToPredict: () => {
            setRightOpen(true);
            setInspectorTab("mission");
            queueMicrotask(() => scrollPredictCoach());
          },
          recordQuestHint: () =>
            setStatus(
              applyQuestHint({
                mission: activeMission(),
                locale: localeId(),
                failRowMissing: missionCheck()?.failRow == null,
                recordHint: (id, kind) => studyEvents.recordHint(id, kind),
                scaffoldHint: (current) =>
                  scaffoldHintCopy(
                    current.id,
                    localeId(),
                    buildScaffoldHint(current) || current.hint || "",
                  ),
              }),
            ),
          focusWhy: askWhyOnFail,
          focusCmos: focusCmosForge,
          focusPref,
          setFocusPref,
          saveFocusPref,
        })}
      />
    </>
  );
}

/** Right-rail mission panel: mission snapshot surface and mission rail actions. */
export function StudioMissionPanelSection(props: {
  ctx: Pick<
    StudioViewCtx,
    | "activeMission"
    | "blueprintMode"
    | "campaignEpoch"
    | "campaignForUnlocks"
    | "checkEpoch"
    | "clearedToast"
    | "completedMissions"
    | "demand"
    | "demandLevel"
    | "demandSatisfied"
    | "effectiveRequirePrediction"
    | "gate1ReadinessPct"
    | "getPredictionLocked"
    | "grantAchievement"
    | "glossaryFocus"
    | "inspectorTab"
    | "labHint"
    | "lastFailTrace"
    | "livingDevice"
    | "livingGuideTip"
    | "localeId"
    | "masteryState"
    | "missionCheck"
    | "missionHostActions"
    | "onboard"
    | "openMissionById"
    | "openSettingsSupport"
    | "ownershipState"
    | "pathChoiceNeeded"
    | "pathDelayedReady"
    | "predLockedUi"
    | "predictionDraft"
    | "props"
    | "runSim"
    | "setCampaignEpoch"
    | "setCampaignTick"
    | "setDemandLevel"
    | "setGlossaryFocus"
    | "setInspectorTab"
    | "setCheckEpoch"
    | "setLabHint"
    | "setOnboard"
    | "setPredictionDraft"
    | "setPredictionLockedSig"
    | "setRailChromeMode"
    | "setRightOpen"
    | "setRightPanelOpen"
    | "setSettingsOpen"
    | "setSettingsSupportOpen"
    | "setStatus"
    | "setTourStep"
    | "showFullRailChrome"
    | "simRunning"
    | "tourStep"
  >;
}) {
  const {
    activeMission,
    blueprintMode,
    campaignEpoch,
    campaignForUnlocks,
    checkEpoch,
    clearedToast,
    completedMissions,
    demand,
    demandLevel,
    demandSatisfied,
    effectiveRequirePrediction,
    gate1ReadinessPct,
    grantAchievement,
    getPredictionLocked,
    glossaryFocus,
    inspectorTab,
    labHint,
    lastFailTrace,
    livingDevice,
    livingGuideTip,
    localeId,
    masteryState,
    missionCheck,
    missionHostActions,
    onboard,
    openMissionById,
    openSettingsSupport,
    ownershipState,
    pathChoiceNeeded,
    pathDelayedReady,
    predLockedUi,
    predictionDraft,
    props: viewProps,
    runSim,
    setCampaignEpoch,
    setCheckEpoch,
    setCampaignTick,
    setDemandLevel,
    setGlossaryFocus,
    setInspectorTab,
    setLabHint,
    setOnboard,
    setPredictionDraft,
    setPredictionLockedSig,
    setRailChromeMode,
    setRightOpen,
    setRightPanelOpen,
    setSettingsOpen,
    setSettingsSupportOpen,
    setStatus,
    setTourStep,
    showFullRailChrome,
    simRunning,
    tourStep,
  } = props.ctx;
  return (
    <Show when={inspectorTab() === "mission"}>
      <div class="cs-scroll min-h-0 flex-1 overflow-auto p-3">
        <StudioMissionRailSurface
          {...createStudioMissionRailSnapshot({
            locale: localeId(),
            mission: activeMission(),
            demandLevel: demandLevel(),
            demand: demand(),
            device: livingDevice(),
            simulationRunning: simRunning(),
            demandSatisfied: demandSatisfied(),
            guide: livingGuideTip(),
            completedMissions: completedMissions(),
            tourStep: tourStep(),
            onboard: onboard(),
            onboardComplete: onboardComplete(onboard()),
            hasPrimaryCoach: hasPrimaryAssembleCoach(activeMission()?.id),
            showFullRail: showFullRailChrome(),
            delayedPathReady: pathDelayedReady(),
            labHint: labHint(),
            readinessVisible: showFullRailChrome(),
            readinessModel: buildMissionReadinessModel({
              mission: activeMission(),
              completedMissionIds: completedMissions(),
              campaign: campaignForUnlocks(),
              locale: localeId(),
              mastery: masteryState(),
              missionCheckOk: !!missionCheck()?.ok,
              gateReadiness: gate1ReadinessPct(),
              campaignEpoch: campaignEpoch(),
              effectiveRequirePrediction: effectiveRequirePrediction(),
              lastFailTrace: lastFailTrace(),
            }),
            pathChoiceNeeded: pathChoiceNeeded(),
            examPassed: examPassed(),
            glossaryTerms: glossaryTermsIn(
              missionGlossarySource(
                activeMission(),
                missionCopy(activeMission()!.id, localeId(), activeMission()!),
              ),
            ),
            glossaryFocus: glossaryFocus(),
            celebrateActive: !!clearedToast(),
            epoch: checkEpoch(),
            check: missionCheck(),
            mastery: masteryState(),
            ownership: ownershipState(),
            prediction: predictionDraft(),
            predictionLocked: predLockedUi(),
            blueprintMode: blueprintMode(),
            spineComplete:
              teachingSpineComplete(completedMissions()) ||
              highestClearedStageIndex(completedMissions()) >= 6,
          })}
          actions={createMissionRailActions({
            locale: localeId(),
            runSim,
            easeDemand: () => setDemandLevel(easeDemand(demandLevel()).level as DemandLevel),
            raiseDemand: () => setDemandLevel(raiseDemand(demandLevel()).level as DemandLevel),
            openSupport: openSettingsSupport,
            openMission: (id) => openMissionById(id, { forceSeed: true }),
            firstBasicsId:
              MISSIONS.find((mission) => mission.id === "sf.and")?.id ?? MISSIONS[0]!.id,
            openElective: () => {
              const id = firstOpenElective(MISSIONS, completedMissions());
              if (id) openMissionById(id, { forceSeed: true });
            },
            openArchitecture: () => {
              setInspectorTab("arch");
              setRightPanelOpen(true);
              setStatus(t("arch.status", localeId()));
            },
            openResearch: () => {
              setInspectorTab("research");
              setRightPanelOpen(true);
              setStatus(t("research.status", localeId()));
            },
            setTourStep,
            persistTourStep,
            dismissOnboard: () => setOnboard(dismissOnboard()),
            setRailChromeMode,
            setSettingsSupportOpen,
            setSettingsOpen,
            setStatus,
            onRelatedLocked: (reason) =>
              setStatus(reason + " · " + t("status.relatedLockedTip", localeId())),
            cycleDifficulty: () =>
              cycleCampaignDifficulty({
                locale: localeId(),
                loadDifficulty: () => loadCampaign().difficulty,
                setDifficulty: setCampaignDifficulty,
                bumpEpoch: () => setCampaignEpoch((value) => value + 1),
                setStatus,
                syncPrediction: () => setPredictionLockedSig(getPredictionLocked()),
              }),
            takeExam: () => {
              window.location.href = "/quiz?mode=exam";
            },
            choosePath: (pathId) =>
              applyRailPathChoice(pathId, {
                locale: localeId(),
                projectId: viewProps.project.id,
                completedMissions: completedMissions(),
                openMission: (id) => openMissionById(id, { forceSeed: true }),
                setLabHint,
                setStatus,
                bumpCampaign: () => setCampaignTick((value) => value + 1),
                grantPathWalker: () => grantAchievement("path_walker"),
                bumpCheck: () => setCheckEpoch((value) => value + 1),
                openMissionRail: () => {
                  setInspectorTab("mission");
                  setRightOpen(true);
                },
              }),
            toggleGlossaryTerm: (term) =>
              setGlossaryFocus((current) => (current?.term === term.term ? null : term)),
            setPredictionDraft,
            missionHost: missionHostActions,
          })}
        />
      </div>
    </Show>
  );
}

/** Right rail: mission panel section plus the design rail inspector surface. */
export function StudioDesignRailSection(props: {
  ctx: Pick<
    StudioViewCtx,
    | "activeMission"
    | "askWhy"
    | "askWhyOnFail"
    | "binding"
    | "blueprintMode"
    | "buildNetlist"
    | "campaignEpoch"
    | "campaignForUnlocks"
    | "checkEpoch"
    | "circImportReport"
    | "clearedToast"
    | "codeLang"
    | "collaborationController"
    | "collaborationState"
    | "components"
    | "completedMissions"
    | "copyRemixJson"
    | "crystallizeUnlock"
    | "demand"
    | "demandLevel"
    | "demandSatisfied"
    | "dispatchDocumentCommand"
    | "doResearch"
    | "effectiveRequirePrediction"
    | "explanation"
    | "exportFsmBluespec"
    | "exportNetlistBluespec"
    | "exportPng"
    | "exportStarlark"
    | "exportSvg"
    | "gate1ReadinessPct"
    | "getPredictionLocked"
    | "glossaryFocus"
    | "grantAchievement"
    | "implLevel"
    | "importExport"
    | "inputDrives"
    | "inspectNode"
    | "inspectorTab"
    | "isaFamily"
    | "labHint"
    | "lastFailTrace"
    | "leftoverSelection"
    | "livingDevice"
    | "livingGuideTip"
    | "localeId"
    | "masteryState"
    | "missionAssist"
    | "missionCheck"
    | "missionHostActions"
    | "onboard"
    | "openMissionById"
    | "openSettingsSupport"
    | "ownershipState"
    | "pathChoiceNeeded"
    | "pathDelayedReady"
    | "placeAluBitNest"
    | "placeCodeToCircuit"
    | "placeCpuFactory"
    | "placeElaboratedNet"
    | "placeFsmExample"
    | "placeMinispecExample"
    | "predLockedUi"
    | "predictionDraft"
    | "probeRows"
    | "props"
    | "refresh"
    | "repMode"
    | "researchProg"
    | "rightPanelOpen"
    | "runMissionCheck"
    | "runSim"
    | "runStarlarkSource"
    | "selectedComponentCode"
    | "selectedIds"
    | "selectedOne"
    | "selectionActions"
    | "setCampaignEpoch"
    | "setCampaignTick"
    | "setCheckEpoch"
    | "setCodeLang"
    | "setCoreCpiLive"
    | "setDemandLevel"
    | "setGlossaryFocus"
    | "setImplLevel"
    | "setInspectorTab"
    | "setIsaFamily"
    | "setLabHint"
    | "setModuleStack"
    | "setOnboard"
    | "setPredictionDraft"
    | "setPredictionLockedSig"
    | "setRailChromeMode"
    | "setRepMode"
    | "setRightOpen"
    | "setRightPanelOpen"
    | "setSelectedIds"
    | "setSettingsOpen"
    | "setSettingsSupportOpen"
    | "setSimRunning"
    | "setStatus"
    | "setTourStep"
    | "showFullRailChrome"
    | "signalNames"
    | "simRunning"
    | "simStats"
    | "tourStep"
    | "toggleInputDrive"
    | "unlockProg"
    | "wireCount"
  >;
}) {
  const {
    activeMission,
    askWhy,
    askWhyOnFail,
    binding,
    buildNetlist,
    circImportReport,
    codeLang,
    collaborationController,
    collaborationState,
    components,
    copyRemixJson,
    crystallizeUnlock,
    dispatchDocumentCommand,
    doResearch,
    explanation,
    exportFsmBluespec,
    exportNetlistBluespec,
    exportPng,
    exportStarlark,
    exportSvg,
    grantAchievement,
    implLevel,
    importExport,
    inputDrives,
    inspectNode,
    inspectorTab,
    isaFamily,
    lastFailTrace,
    leftoverSelection,
    localeId,
    missionAssist,
    missionCheck,
    openSettingsSupport,
    placeAluBitNest,
    placeCodeToCircuit,
    placeCpuFactory,
    placeElaboratedNet,
    placeFsmExample,
    placeMinispecExample,
    probeRows,
    props: viewProps,
    refresh,
    repMode,
    researchProg,
    rightPanelOpen,
    runMissionCheck,
    runSim,
    runStarlarkSource,
    selectedComponentCode,
    selectedIds,
    selectedOne,
    selectionActions,
    setCodeLang,
    setCoreCpiLive,
    setImplLevel,
    setInspectorTab,
    setIsaFamily,
    setModuleStack,
    setRepMode,
    setRightPanelOpen,
    setSelectedIds,
    setSimRunning,
    setStatus,
    signalNames,
    simRunning,
    simStats,
    toggleInputDrive,
    unlockProg,
    wireCount,
  } = props.ctx;
  const { exportGit, exportVhdl, exportVerilog, importCircFile, scalarHdlCodeOrReport } =
    importExport;
  const { alignSelection, distributeSelection } = leftoverSelection;
  const { flipSelection, groupSelection, rotateSelection, snapSelectionToGrid, ungroupSelection } =
    selectionActions;
  return (
    <StudioRightRail open={rightPanelOpen()} locale={localeId()}>
      <>
        <StudioMissionPanelSection ctx={props.ctx} />

        <StudioDesignRailSurface
          {...buildStudioDesignRailSurface(
            createStudioDesignRailOwner({
              locale: localeId(),
              whyEnabled: missionAssist().whyEnabled,
              active: inspectorTab(),
              focusClamped: isFocusInspectorTab("mission"),
              onSelect: setInspectorTab,
              onCollapse: () => setRightPanelOpen(false),
              openSupport: openSettingsSupport,
              setStatus,
              setInspectorTab,
              setRightPanelOpen,
              setSelectedIds,
              unlocks: unlockProg(),
              research: researchProg(),
              onCrystallize: crystallizeUnlock,
              onResearch: doResearch,
              isaFamily: isaFamily(),
              activeMissionId: activeMission()?.id ?? null,
              setIsaFamily,
              saveIsaFamily,
              placeFsm: placeFsmExample,
              exportFsmBluespec: () => exportFsmBluespec("traffic"),
              setCoreMetrics: (cpi, ipc, stalls) => setCoreCpiLive({ cpi, ipc, stalls }),
              markCoreLabPass,
              grantAchievement,
              queueMissionCheck: () => queueMicrotask(() => runMissionCheck()),
              placeCpuFactory,
              exportNetlistBluespec,
              buildNetlist,
              exportVerilogFromNetlist: (netlist) =>
                scalarHdlCodeOrReport("verilog", viewProps.circuitName || "circuit", netlist),
              copyText: (text) => {
                void navigator.clipboard?.writeText(text);
              },
              projectName: viewProps.project.name,
              circuitName: viewProps.circuitName,
              partCount: components().length,
              wireCount: wireCount(),
              importReport: circImportReport(),
              collaborationState: collaborationState(),
              identity: readCollaborationIdentity(window),
              onExportPng: exportPng,
              onExportSvg: exportSvg,
              onExportGit: exportGit,
              onExportVhdl: exportVhdl,
              onExportVerilog: exportVerilog,
              onCopyRemix: copyRemixJson,
              onImportCirc: importCircFile,
              collaboration: collaborationController,
              selected: selectedOne(),
              selectedCount: selectedIds().length,
              components: components(),
              simRunning: simRunning(),
              probes: probeRows(),
              implementationLevel: implLevel(),
              inputDrives: inputDrives(),
              packedInputDrives: packedBusInputDrives(components()),
              hasSelection: !!selectedOne(),
              simStats: simStats(),
              explanation: explanation(),
              signalNames: signalNames(),
              hasMissionFailure: !!missionCheck()?.failOutputs?.length,
              hasLastFailure: !!lastFailTrace()?.outs?.length,
              getProbes: probeRows,
              runSimulation: runSim,
              askWhyOnFail,
              askWhy,
              inspectNode,
              representationMode: repMode(),
              language: codeLang(),
              code: selectedComponentCode(),
              onRepresentationModeChange: setRepMode,
              onLanguageChange: setCodeLang,
              selectedCode: selectedComponentCode,
              exportStarlark: () => {
                void exportStarlark();
              },
              runStarlark: (example) => {
                const program =
                  example === "inverter" ? exampleInverterProgram() : exampleHalfAdderProgram();
                if (program.source) void runStarlarkSource(program.source, example);
              },
              onAlign: alignSelection,
              onDistribute: distributeSelection,
              onGroup: groupSelection,
              onUngroup: ungroupSelection,
              onRotate: rotateSelection,
              onFlip: flipSelection,
              onSnapToGrid: snapSelectionToGrid,
              binding,
              selectedIds,
              refresh,
              dispatchDocumentCommand,
              onElaboratePlace: placeElaboratedNet,
              onMinispecPlace: placeMinispecExample,
              onCodeToCircuit: placeCodeToCircuit,
              onAluBitPlace: placeAluBitNest,
              onToggleInput: toggleInputDrive,
              setSimRunning,
              setImplementationLevel: setImplLevel,
              projectId: viewProps.project.id,
              circuitId: viewProps.circuitId,
              onSelectCircuit: viewProps.onSelectCircuit,
              setModuleStack,
              markCmosOpened: markCmosForgeOpened,
            }),
          )}
        />
      </>
    </StudioRightRail>
  );
}
