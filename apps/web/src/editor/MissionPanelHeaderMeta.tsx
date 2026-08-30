import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { CERTIFICATION_CAPSULE_IDS } from "../lib/campaignPaths";
import { currentStage, labBeatForCapsule } from "../lib/curriculumStages";
import { missionTrackI18nKey, missionTrackOf } from "../lib/missionTrack";
import { certCountLabel, missionBeatLabel, scaffoldBadgeLabel } from "./missionPanelModel";
import type { MissionPanelHeaderProps } from "./missionPanelTypes";

export function MissionPanelHeaderMeta(props: MissionPanelHeaderProps) {
  const locale = () => props.locale;
  const mission = () => props.mission;
  return (
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
          {t("mission.signalFoundry", locale())}
          <Show when={scaffoldBadgeLabel(mission().scaffold, locale())}>
            <span class="ml-1.5 rounded bg-muted/60 px-1.5 py-0.5 font-mono text-[12px] normal-case tracking-normal">
              {scaffoldBadgeLabel(mission().scaffold, locale())}
            </span>
          </Show>
          <Show when={props.certDone > 0}>
            <span
              class="ml-1.5 font-mono text-[12px] text-muted-foreground"
              data-mission-cert-count
            >
              {certCountLabel(
                props.certDone,
                props.certTotal || CERTIFICATION_CAPSULE_IDS.length,
                locale(),
              )}
            </span>
          </Show>
        </div>
        <div
          id="mission-panel-title"
          class="mt-1 text-[15px] font-semibold tracking-normal text-foreground"
        >
          {props.copy.title}
        </div>
        <label class="mt-2 block">
          <span class="sr-only">{t("mission.searchLabs", locale())}</span>
          <input
            type="search"
            class="cs-input w-full text-[12px]"
            data-lab-search
            placeholder={t("mission.searchLabsPh", locale())}
            value={props.labSearch}
            onInput={(e) => props.onSearch(e.currentTarget.value)}
          />
        </label>
        <Show
          when={labBeatForCapsule(
            currentStage(Array.from(props.completed)),
            mission().id,
            locale(),
          )}
        >
          {(b) => (
            <p
              class="mt-0.5 text-[12px] font-700 uppercase tracking-wide text-primary/90"
              data-mission-beat
              data-mission-beat-n={String(b().beat)}
            >
              {missionBeatLabel(b().beat, b().beats, b().theme, locale())}
            </p>
          )}
        </Show>
        <Show when={missionTrackOf(mission())}>
          {(tr) => (
            <p
              class="mt-0.5 text-[12px] font-700 uppercase tracking-wide text-emerald-200/90"
              data-mission-track
              data-mission-track-kind={tr()}
            >
              {t(missionTrackI18nKey(tr()), locale())}
            </p>
          )}
        </Show>
        <Show when={props.copy.goal}>
          <p class="mt-0.5 font-mono text-[12px] text-primary/90" data-mission-goal>
            {props.copy.goal}
          </p>
        </Show>
      </div>
      <Show when={props.completed.has(mission().id)}>
        <span class="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[12px] font-700 text-emerald-400">
          {t("mission.done", locale())}
        </span>
      </Show>
    </div>
  );
}
