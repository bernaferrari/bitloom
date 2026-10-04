import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { coachCtaLabel, gate1BossCtaLabel, coachTitleLabel } from "../lib/coachCta";
import {
  PostBossCoachCard,
  ScoreBuildActions,
  postBossCoachStage,
  shouldShowPostBossCoach,
} from "./PostBossCoachCard";
import type { StudioRecoverySurfaceProps } from "./studioRecoverySurfaceTypes";
import { postBossKickerForStage, recoveryCompletedSet } from "./studioRecoveryView";
import { scoreMachineHudFrom } from "./studioFoundryHud";

type PostBossProps = Pick<
  StudioRecoverySurfaceProps,
  | "locale"
  | "mission"
  | "components"
  | "playMetadata"
  | "storedCompletedMissions"
  | "completedMissions"
  | "stuckOpen"
  | "clearedToast"
  | "coreLabPassed"
  | "bossPhase"
> & { actions: Pick<StudioRecoverySurfaceProps["actions"], "onAction" | "onFoldModule"> };

export function StudioRecoveryPostBoss(props: PostBossProps) {
  const missionId = () => props.mission()?.id ?? null;
  const scoreMachine = () => scoreMachineHudFrom(missionId(), props.playMetadata, props.locale);
  const inverter = () => ["sf.blink", "sf.first-light", "sf.inverter"].includes(missionId() ?? "");
  const inverterPresent = () =>
    inverter() && props.components?.().some((part) => part.typeId === "C-NOT");
  const completed = () =>
    recoveryCompletedSet(props.storedCompletedMissions(), props.completedMissions());
  const visible = () =>
    shouldShowPostBossCoach(
      missionId(),
      completed(),
      props.stuckOpen() || !!props.clearedToast(),
      props.coreLabPassed(),
    );
  return (
    <Show
      when={!scoreMachine()}
      fallback={
        <ScoreBuildActions
          visible={visible()}
          helperLabel={props.locale === "pt-BR" ? "Construir com ajuda" : "Build helper"}
          helperTip={
            props.locale === "pt-BR"
              ? "Montar e ligar um exemplo de contador de 4 bits."
              : "Assemble and wire an example 4-bit counter."
          }
          chipLabel={t("clear.foldModule", props.locale)}
          chipTip={t("cmd.makeChip", props.locale)}
          onHelpBuild={props.actions.onAction}
          onMakeChip={props.actions.onFoldModule}
        />
      }
    >
      <PostBossCoachCard
        visible={visible()}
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
    </Show>
  );
}
