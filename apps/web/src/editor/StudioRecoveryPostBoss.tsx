import { coachCtaLabel, gate1BossCtaLabel, coachTitleLabel } from "../lib/coachCta";
import {
  PostBossCoachCard,
  postBossCoachStage,
  shouldShowPostBossCoach,
} from "./PostBossCoachCard";
import type { StudioRecoverySurfaceProps } from "./studioRecoverySurfaceTypes";
import { postBossKickerForStage, recoveryCompletedSet } from "./studioRecoveryView";

export function StudioRecoveryPostBoss(props: StudioRecoverySurfaceProps) {
  const missionId = () => props.mission()?.id ?? null;
  const completed = () =>
    recoveryCompletedSet(props.storedCompletedMissions(), props.completedMissions());
  return (
    <PostBossCoachCard
      visible={shouldShowPostBossCoach(
        missionId(),
        completed(),
        props.stuckOpen() || !!props.clearedToast(),
        props.coreLabPassed(),
      )}
      kicker={postBossKickerForStage(postBossCoachStage(missionId() ?? ""), props.locale)}
      title={coachTitleLabel(missionId() ?? "", props.locale)}
      action={
        props.mission()?.id === "sf.gate1-boss"
          ? gate1BossCtaLabel(props.bossPhase(), props.locale)
          : coachCtaLabel(missionId() ?? "", props.locale)
      }
      onAction={props.actions.onAction}
    />
  );
}
