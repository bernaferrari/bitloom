import { createPlayCampaignState } from "./createPlayCampaignState";
import { createMemo, Show } from "solid-js";
import {
  applyRailPathChoice,
  createMissionRailActions,
  cycleCampaignDifficulty,
} from "./studioMissionRailActions";
import { hasPrimaryAssembleCoach } from "../lib/firstHour";
import { missionCopy } from "../lib/missionCopy";
import { highestClearedStageIndex, teachingSpineComplete } from "../lib/curriculumStages";
import { MISSIONS } from "../lib/missions";
import { loadCampaign, setCampaignDifficulty } from "../lib/campaignPaths";
import { getPredictionLocked } from "../lib/predGate";
import { pathDelayedReady } from "../lib/delayedRetrieval";
import { uiText as t } from "../lib/i18n";
import { StudioMissionRailSurface } from "./StudioMissionRailSurface";
import { createStudioMissionRailSnapshot } from "./studioMissionRailOwner";
import { buildMissionReadinessModel } from "./features/missionReadinessModel";
import { examPassed } from "../lib/examGate";
import { glossaryTermsIn } from "../lib/glossary";
import { firstOpenElective, missionGlossarySource, persistTourStep } from "./studioBoardActions";
import { easeDemand, raiseDemand, type DemandLevel } from "../lib/demandDial";
import { dismissOnboard, onboardComplete } from "../lib/onboardingChecklist";
import type { StudioMissionPanelPort } from "./studioPanelPorts";
import { createFirstHourCampaignRecorder } from "./firstHourCampaignOwner";

/** Mission progress, guidance, and learning actions in the right rail. */
export function StudioMissionPanelSection(props: { ctx: StudioMissionPanelPort }) {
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
  const recordPlayCampaignEvent = createFirstHourCampaignRecorder(
    viewProps.project.id,
    () => viewProps.project.metadata ?? {},
  );
  const playCampaign = createPlayCampaignState(
    viewProps.project.id,
    () => viewProps.project.metadata ?? {},
  );
  const missionRailSnapshot = createMemo(() =>
    createStudioMissionRailSnapshot({
      playCampaign: playCampaign(),
      locale: localeId(),
      mission: activeMission(),
      foregroundLiving:
        viewProps.project.metadata?.experience === "play" &&
        viewProps.project.metadata?.playMachine !== "score",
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
          missionCopy(activeMission()?.id, localeId(), activeMission() ?? {}),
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
        teachingSpineComplete([...completedMissions()]) ||
        highestClearedStageIndex([...completedMissions()]) >= 6,
    }),
  );
  return (
    <Show when={inspectorTab() === "mission"}>
      <div class="cs-secondary-surface cs-mission-surface cs-scroll min-h-0 flex-1 overflow-auto p-3">
        <StudioMissionRailSurface
          locale={missionRailSnapshot().locale}
          activeMission={missionRailSnapshot().activeMission}
          foregroundLiving={missionRailSnapshot().foregroundLiving}
          living={missionRailSnapshot().living}
          freePlay={missionRailSnapshot().freePlay}
          firstSession={missionRailSnapshot().firstSession}
          curriculum={missionRailSnapshot().curriculum}
          readiness={missionRailSnapshot().readiness}
          pathHandoff={missionRailSnapshot().pathHandoff}
          glossary={missionRailSnapshot().glossary}
          host={missionRailSnapshot().host}
          actions={createMissionRailActions({
            locale: localeId(),
            runSim,
            easeDemand: () => setDemandLevel(easeDemand(demandLevel()).level as DemandLevel),
            raiseDemand: () => {
              const next = raiseDemand(demandLevel()).level as DemandLevel;
              setDemandLevel(next);
            },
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
