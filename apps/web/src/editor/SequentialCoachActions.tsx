import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function SequentialCoachActions(props: {
  locale: LocaleId;
  labelsRequired: boolean;
  onOpenSupport: (topic: "softlock" | "testStructure") => void;
  onAddClock: () => void;
  onDistributeClock: () => void;
  onStepEdge: () => void;
}) {
  return (
    <>
      <button
        type="button"
        class="cs-btn cs-btn--primary min-h-11 w-full"
        data-seq-edge-step
        data-seq-labels-edge={props.labelsRequired ? "1" : "0"}
        title={t("status.edgeStepTip", props.locale)}
        aria-label={t("status.edgeStepAria", props.locale)}
        onClick={props.onStepEdge}
      >
        {t("status.edgeStepBtn", props.locale)}
      </button>
      <Show when={props.labelsRequired}>
        <p class="mt-0.5 max-w-[16rem] text-[12px] leading-snug opacity-80" data-seq-edge-tip>
          {t("status.edgeStepTip", props.locale)}
        </p>
      </Show>
      <details class="mt-2" data-seq-setup>
        <summary class="min-h-11 cursor-pointer content-center text-muted-foreground">
          {t("status.clockSetup", props.locale)}
        </summary>
        <div class="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            class="cs-btn min-h-11"
            data-seq-add-clock
            onClick={props.onAddClock}
          >
            {t("status.addClock", props.locale)}
          </button>
          <button
            type="button"
            class="cs-btn min-h-11"
            data-seq-clock-tree
            onClick={props.onDistributeClock}
          >
            {t("status.clockTree", props.locale)}
          </button>
          <button
            type="button"
            class="cs-btn min-h-11 w-full"
            data-seq-coach-support-faq
            onClick={() => props.onOpenSupport("softlock")}
          >
            {t("status.seqCoachSupport", props.locale)}
          </button>
          <button
            type="button"
            class="cs-btn min-h-11 w-full"
            data-seq-edge-tip-support-faq
            onClick={() => props.onOpenSupport("testStructure")}
          >
            {t("status.edgeStepSupport", props.locale)}
          </button>
        </div>
      </details>
    </>
  );
}
