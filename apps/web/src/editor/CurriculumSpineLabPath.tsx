import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  type CurriculumSpineView,
  labPathHasChunks,
  spineSupportTopic,
} from "./curriculumSpineModel";
import { CurriculumSpineLabBeats } from "./CurriculumSpineLabBeats";
import { CurriculumSpineLabBoss } from "./CurriculumSpineLabBoss";
import { CurriculumSpineLabHint } from "./CurriculumSpineLabHint";

export function CurriculumSpineLabPath(props: {
  locale: LocaleId;
  view: CurriculumSpineView;
  openSupport: (topic: string) => void;
  openMission: (missionId: string) => void;
}) {
  const view = () => props.view;
  return (
    <Show when={labPathHasChunks(view().labPath.length)}>
      <div class="mt-1.5" data-stage-lab-path>
        <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
          {t("rail.labPath", props.locale)}
        </div>
        <p class="mt-0.5 text-[12px] leading-snug text-muted-foreground" data-stage-lab-path-tip>
          {t("spine.labPathTip", props.locale)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1 w-full"
          data-stage-lab-path-tip-support-faq
          onClick={() => props.openSupport(spineSupportTopic())}
        >
          {t("spine.labPathSupport", props.locale)}
        </button>
        <CurriculumSpineLabBeats view={view()} openMission={props.openMission} />
        <CurriculumSpineLabBoss
          locale={props.locale}
          view={view()}
          openMission={props.openMission}
        />
        <CurriculumSpineLabHint
          locale={props.locale}
          view={view()}
          openSupport={props.openSupport}
          openMission={props.openMission}
        />
      </div>
    </Show>
  );
}
