import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { CurriculumSpineView } from "./curriculumSpineModel";

export function CurriculumSpineLabBoss(props: {
  locale: LocaleId;
  view: CurriculumSpineView;
  openMission: (missionId: string) => void;
}) {
  return (
    <Show when={props.view.bossId}>
      <div class="mt-1 text-[12px] text-muted-foreground">
        {t("rail.labBoss", props.locale)}{" "}
        <button
          type="button"
          class="font-600 text-primary underline-offset-2 hover:underline"
          onClick={() => props.openMission(props.view.bossId!)}
        >
          {props.view.bossTitle}
        </button>
      </div>
    </Show>
  );
}
