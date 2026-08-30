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
          class="mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[12px] font-700 uppercase tracking-wide"
          data-mission-track
          data-mission-track-kind={props.model.track!}
          classList={{
            "border-sky-500/40 bg-sky-500/10 text-sky-100": props.model.track === "build",
            "border-emerald-500/40 bg-emerald-500/10 text-emerald-100": props.model.track === "run",
            "border-violet-500/40 bg-violet-500/10 text-violet-100":
              props.model.track === "explain",
          }}
        >
          {trackLabel()}
        </div>
      </Show>
      <Show when={props.model.difficulty}>
        <div
          class="mt-1 inline-flex items-center gap-1 rounded-full border border-border/60 bg-black/25 px-2 py-0.5 text-[12px] font-600"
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
