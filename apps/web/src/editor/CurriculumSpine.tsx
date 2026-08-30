import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { CurriculumSpineFull } from "./CurriculumSpineFull";
import {
  buildCurriculumSpineView,
  nextRailChromeMode,
  openSpineSupport,
} from "./curriculumSpineModel";

export type CurriculumSpineProps = {
  locale: LocaleId;
  completedMissionIds: readonly string[];
  activeMissionId: string | null;
  full: boolean;
  delayedPathReady: boolean;
  labHint: { stageId: string; stepId: string } | null;
  onRailModeChange: (mode: "compact" | "full") => void;
  onSettingsSupportOpenChange: (open: boolean) => void;
  onSettingsOpenChange: (open: boolean) => void;
  onStatusChange: (status: string) => void;
  onOpenMission: (missionId: string) => void;
};

export function CurriculumSpine(props: CurriculumSpineProps) {
  const view = () =>
    buildCurriculumSpineView({
      locale: props.locale,
      completedMissionIds: props.completedMissionIds,
      activeMissionId: props.activeMissionId,
      full: props.full,
      labHint: props.labHint,
    });
  const openSupport = (topic: string) =>
    openSpineSupport(props, t("status.openSupportFaq", props.locale), topic);
  const openMission = (missionId: string) => props.onOpenMission(missionId);

  return (
    <div class="mb-2 rounded-lg border border-primary/25 bg-primary/5 px-2.5 py-2" data-stage-spine>
      <div class="flex items-center justify-between gap-2">
        <div class="text-[12px] font-700 uppercase tracking-wide text-primary">
          {view().chromeTitle}
        </div>
        <div class="flex items-center gap-2">
          <div class="text-[12px] font-600 text-muted-foreground" data-spine-progress>
            {view().progressLine}
          </div>
          <button
            type="button"
            class="text-[12px] text-muted-foreground underline"
            data-rail-chrome-toggle
            onClick={() => props.onRailModeChange(nextRailChromeMode(props.full))}
          >
            {view().chromeToggle}
          </button>
        </div>
      </div>
      <div
        class="mt-1.5 rounded border border-primary/20 bg-primary/5 px-2 py-1 text-[12px] leading-snug"
        data-stage-spine-tip
      >
        <div class="font-650 opacity-90" data-stage-spine-tip-goal>
          {t("spine.tipGoal", props.locale)}
        </div>
        <div class="opacity-85" data-stage-spine-tip-blurb>
          {t("spine.tipBlurb", props.locale)}
        </div>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1 w-full"
          data-stage-spine-support-faq
          onClick={() => openSupport("progress")}
        >
          {t("spine.tipSupport", props.locale)}
        </button>
      </div>
      <Show when={!props.full}>
        <p class="mt-1 text-[12px] text-muted-foreground" data-rail-chrome-compact>
          {t("rail.oneCapsuleShort", props.locale)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1 w-full"
          data-rail-compact-support-faq
          onClick={() => openSupport("softlock")}
        >
          {t("rail.compactSupport", props.locale)}
        </button>
      </Show>
      <Show when={props.full}>
        <CurriculumSpineFull
          locale={props.locale}
          view={view()}
          delayedPathReady={props.delayedPathReady}
          openSupport={openSupport}
          openMission={openMission}
        />
      </Show>
    </div>
  );
}
