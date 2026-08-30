import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { MissionReadinessCardProps } from "./missionReadinessCardTypes";

export function MissionReadinessPace(props: MissionReadinessCardProps) {
  return (
    <>
      <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
        {t("syllabus.pace", props.locale)}
      </div>
      <div class="mt-0.5 font-mono text-[12px] text-foreground/90">
        {t("syllabus.certLine", props.locale)
          .replace("{done}", String(props.model.certDone))
          .replace("{total}", String(props.model.certTotal))
          .replace("{doneH}", String(props.model.hoursDone))
          .replace("{leftH}", String(props.model.hoursLeft))}
      </div>
      <div class="text-[12px] text-muted-foreground">
        {t("syllabus.thisBeat", props.locale).replace("{h}", String(props.model.currentHours))}
      </div>
      <div class="mt-0.5 text-[12px] text-muted-foreground/90" data-path-hours>
        {t("syllabus.pathHours", props.locale)
          .replace("{label}", props.model.pathLabel)
          .replace("{h}", String(props.model.pathHours))}
        <Show when={props.model.pathId}>
          <span class="block">Path track ~{props.model.pathLabel}</span>
        </Show>
      </div>
      <div class="mt-1 flex items-center justify-between gap-2 text-[12px]" data-exam-readiness>
        <span class="text-muted-foreground">{t("exam.readyLabel", props.locale)}</span>
        <span class="font-700 text-emerald-300/95">{props.model.readiness}%</span>
      </div>
      <div class="mt-0.5 h-1.5 overflow-hidden rounded-full bg-black/40" aria-hidden="true">
        <div
          class="h-full rounded-full bg-emerald-500/80"
          style={{ width: `${props.model.readiness}%` }}
        />
      </div>
      <button
        type="button"
        class="cs-btn cs-btn--xs mt-1 w-full"
        data-exam-readiness-support-faq
        onClick={() => props.onOpenSupport("exam")}
      >
        {t("exam.readinessSupport", props.locale)}
      </button>
    </>
  );
}
