import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { MissionReadinessCardProps } from "./missionReadinessCardTypes";

export function MissionReadinessTrack(props: MissionReadinessCardProps) {
  const trackLabel = () =>
    props.model.track === "run"
      ? t("track.run", props.locale)
      : props.model.track === "explain"
        ? t("track.explain", props.locale)
        : t("track.build", props.locale);
  return (
    <>
      <Show when={props.model.track}>
        <div
          class="mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-700 uppercase tracking-wide"
          data-mission-track
          data-mission-track-kind={props.model.track!}
          classList={{
            "border-info/40 bg-info/10 text-info": props.model.track === "build",
            "border-success/40 bg-success/10 text-success": props.model.track === "run",
            "border-accent/40 bg-accent/10 text-accent":
              props.model.track === "explain",
          }}
        >
          {trackLabel()}
        </div>
      </Show>
      <Show when={props.model.difficulty}>
        <div
          class="mt-1 inline-flex items-center gap-1 rounded-full border border-border/60 bg-black/25 px-2 py-0.5 text-xs font-600"
          data-mission-difficulty
        >
          {t("mission.difficultyLabel", props.locale)} {"★".repeat(props.model.difficulty!)}
          <span class="font-400 text-muted-foreground">
            {"☆".repeat(5 - props.model.difficulty!)}
          </span>
        </div>
      </Show>
    </>
  );
}
