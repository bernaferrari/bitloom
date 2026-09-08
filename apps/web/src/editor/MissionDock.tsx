import { playContinuation } from "./playCompletion";
import { configuredLocale, type LocaleId } from "../lib/i18n";
import { PathPicker } from "./PathPicker";
import { MissionDockLive } from "./MissionDockLive";
import { getStudioSession } from "../lib/studioSession";
import { MISSIONS } from "../lib/missions";
import { loadCampaign, needsPathChoice, unlockedCapsuleIds } from "../lib/campaignPaths";
import {
  dockCleared,
  dockCompletedIds,
  dockResolveCheck,
  dockResolveMission,
  pickUnlockedCapsule,
  type MissionDockProps,
} from "./missionDockModel";
import { MissionDockCleared } from "./MissionDockCleared";

export function MissionDock(props: MissionDockProps) {
  const localeId = () => configuredLocale() as LocaleId;
  const session = getStudioSession();
  const camp = loadCampaign();
  const mission = dockResolveMission(session.missionId, MISSIONS, props.mission);
  const check = dockResolveCheck(session.check, props.check);
  const completedIds = dockCompletedIds(session.completedIds, props.completedIds);
  if (needsPathChoice({ ...camp, completed: completedIds })) {
    return (
      <PathPicker
        onChosen={() => {
          props.onPathChosen?.();
          const next = pickUnlockedCapsule(
            MISSIONS,
            unlockedCapsuleIds(loadCampaign()),
            completedIds,
          );
          if (next) props.onSelect(next);
        }}
      />
    );
  }
  if (dockCleared(completedIds, mission.id)) {
    return (
      <MissionDockCleared
        continuation={playContinuation(mission.id, props.playCampaign, localeId())}
        locale={localeId()}
        mission={mission}
        check={check}
        prediction={
          session.predictionLocked || props.predictionLocked ? props.prediction : undefined
        }
        showPathHint={needsPathChoice({ ...camp, completed: completedIds })}
        celebrateActive={props.celebrateActive}
        onNext={props.onNext}
        onReview={props.onReview}
      />
    );
  }
  return (
    <MissionDockLive
      presentation={props.presentation}
      mission={mission}
      check={check}
      completedIds={completedIds}
      mastery={props.mastery}
      ownership={props.ownership}
      prediction={props.prediction}
      predictionLocked={session.predictionLocked || props.predictionLocked}
      blueprintMode={session.blueprintMode || props.blueprintMode}
      onPredictionChange={props.onPredictionChange}
      onCommitPrediction={props.onCommitPrediction}
      onToggleBlueprint={props.onToggleBlueprint}
      onBlueprintSubmit={props.onBlueprintSubmit}
      onCheck={props.onCheck}
      onNext={props.onNext}
      onSelect={props.onSelect}
    />
  );
}
