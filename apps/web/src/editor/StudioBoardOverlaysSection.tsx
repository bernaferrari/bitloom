import { BoardRescueSurface } from "./BoardRescueSurface";
import {
  boardCelebrationBudget,
  celebrationNextLabLabel,
  createBoardRescueSurfaceProps,
} from "./boardRescueSurfaceModel";
import { createStudioBoardRescueOwner } from "./studioBoardRescueOwner";
import { BoardCoachSurface } from "./BoardCoachSurface";
import { createBoardCoachSurfaceProps } from "./boardCoachModel";
import { createStudioBoardCoachOwner } from "./studioBoardCoachOwner";
import { sequentialScoreControls } from "./sequentialScoreControlsModel";
import { StudioRecoverySurface } from "./StudioRecoverySurface";
import {
  applyFreePlayWorkspace,
  applyProgressReset,
  applyQuestHint,
  createStudioRecoveryActions,
  dismissLocalTip,
  foldNonContractSelection,
  persistFreePlaySession,
  scrollKeymapCard,
  scrollPredictCoach,
  stuckLabPathLabel,
} from "./studioRecoveryActions";
import { applyArchitecturePathChoice } from "./studioMissionRailActions";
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
import { capsuleTitle, currentStage, labBeatForCapsule } from "../lib/curriculumStages";
import { buildScaffoldHint, loadMissionProgress } from "../lib/missions";
import { loadCampaign } from "../lib/campaignPaths";
import { hasCmosForgeOpened } from "../lib/studioSession";
import { getPredictionLocked, setActiveMissionId } from "../lib/predGate";
import { emptyStuck } from "../lib/steamBridge";
import { CONTRACT_TYPE } from "../lib/contractFrame";
import { coreLabPassed } from "../lib/coreLabGate";
import { saveFocusPref } from "../lib/focusMode";
import { listComponents } from "@signal-foundry/collab";
import { uiText as t } from "../lib/i18n";
import { experienceFromMetadata } from "../lib/experience";
import type { StudioBoardOverlaysPort } from "./studioPanelPorts";

/** Board overlays: rescue surface, coach surface, and recovery surface over the canvas. */
export function StudioBoardOverlaysSection(props: { ctx: StudioBoardOverlaysPort }) {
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
  const experience = () => experienceFromMetadata(viewProps.project.metadata).id;
  const playMetadata = () => props.ctx.playMetadata?.() ?? viewProps.project.metadata;
  const guided = () => experience() !== "studio" || !!activeMission();
  return (
    <>
      <BoardRescueSurface
        {...createBoardRescueSurfaceProps(
          createStudioBoardRescueOwner({
            locale: localeId(),
            playMetadata: playMetadata(),
            empty: isEmpty() && tool() === "select",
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
            achievement:
              experience() === "play" && achToast()
                ? {
                    id: achToast()!.id,
                    title: achToast()!.title,
                    ...(achToast()!.blurb ? { blurb: achToast()!.blurb } : {}),
                  }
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
                    currentStage([...completedMissions()]),
                    clearNextLabId()!,
                    localeId(),
                  ),
                  capsuleTitle(clearNextLabId()!, localeId()),
                  localeId(),
                )
              : null,
            nextUnlockTitle: experience() === "play" ? nextUnlockToast() : null,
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
            bindingReady: !!binding(),
            recommended: recommendedPlaceType(activeMission(), components()),
            choosePlaceType,
            findCode: () => {
              const current = binding();
              return current
                ? listComponents(current).find((component) => component.typeId === "C-CODE")
                : undefined;
            },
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
        measuredOutputs={sampleSeqLabeledValues()}
        compact={
          experienceFromMetadata(viewProps.project.metadata).id === "play" && !!seqCoachSnap()
        }
        {...createBoardCoachSurfaceProps(
          createStudioBoardCoachOwner({
            locale: localeId(),
            missionId: activeMission()?.id ?? null,
            scaffold: activeMission()?.scaffold ?? null,
            kind: activeMission()?.kind ?? null,
            bossPhase: bossPhase(),
            cmosOpen: hasCmosForgeOpened(),
            implLevel: implLevel(),
            wireBridgeVisible: guided() && boardWireBridgeModel().visible,
            tip: notTipSnap(),
            onRunWireBridge: runCoachAction,
            onOpenSupport: openSettingsSupport,
            empty: isEmpty(),
            primaryNext: experience() === "classroom" || !guided() ? null : primaryNext(),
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
            sequentialVisible:
              !!seqCoachSnap() &&
              (experienceFromMetadata(viewProps.project.metadata).id === "play" ||
                !labDockOpenChrome()),
            sequentialLevel: seqCoachSnap()?.level ?? 0,
            labelsRequired: missionWantsSeqLabels(activeMission()),
            edges: edgeWaveStrip().edges,
            timing: timingCoachSnap(),
            clockStepPending: props.ctx.clockStepPending?.() ?? false,
            scoreControls:
              activeMission()?.id === "sf.score-controls"
                ? sequentialScoreControls(
                    activeMission()?.id,
                    components(),
                    props.ctx.inputDrives(),
                    props.ctx.toggleInputDrive,
                  )
                : null,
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
        playMetadata={playMetadata()}
        components={components}
        locale={localeId()}
        mission={() =>
          experienceFromMetadata(viewProps.project.metadata).id === "classroom"
            ? null
            : activeMission()
        }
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
          labBeatForCapsule(currentStage([...completedMissions()]), id, localeId()) ?? null
        }
        stageNextTitle={(id) => capsuleTitle(id, localeId())}
        nextLabLabel={() => {
          const id = clearNextLabId() || labHint()?.stepId;
          return stuckLabPathLabel(
            id,
            id ? labBeatForCapsule(currentStage([...completedMissions()]), id, localeId()) : null,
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
            const current = binding();
            if (!current) return;
            if (selectedIds().length === 0)
              setSelectedIds(foldNonContractSelection(listComponents(current), CONTRACT_TYPE));
            void Promise.resolve(foldModule()).then(() =>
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
          clearClearedToast: () => {
            setClearedToast(null);
            setCelebrate(false);
          },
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
                scaffoldHint: (current) => {
                  const mission = activeMission();
                  return scaffoldHintCopy(
                    current.id,
                    localeId(),
                    (mission ? buildScaffoldHint(mission) : null) || current.hint || "",
                  );
                },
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
