import { uiText as t } from "../lib/i18n";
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
  const inverter = () => ["sf.blink", "sf.first-light", "sf.inverter"].includes(missionId() ?? "");
  const inverterPresent = () =>
    inverter() && props.components?.().some((part) => part.typeId === "C-NOT");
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
      title={
        inverterPresent()
          ? t("coach.inverterWire", props.locale)
          : coachTitleLabel(missionId() ?? "", props.locale)
      }
      action={
        props.mission()?.id === "sf.gate1-boss"
          ? gate1BossCtaLabel(props.bossPhase(), props.locale)
          : inverter()
            ? t(
                inverterPresent() ? "coach.inverterWireHelp" : "coach.inverterBuildHelp",
                props.locale,
              )
            : coachCtaLabel(missionId() ?? "", props.locale)
      }
      onAction={props.actions.onAction}
    />
  );
}
