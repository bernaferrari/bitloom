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
        class="cs-btn cs-btn--xs w-full mb-0.5"
        data-seq-coach-support-faq
        onClick={() => props.onOpenSupport("softlock")}
      >
        {t("status.seqCoachSupport", props.locale)}
      </button>
      <button type="button" class="cs-btn cs-btn--xs" data-seq-add-clock onClick={props.onAddClock}>
        {t("status.addClock", props.locale)}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-seq-clock-tree
        onClick={props.onDistributeClock}
      >
        {t("status.clockTree", props.locale)}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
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
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1 w-full"
          data-seq-edge-tip-support-faq
          onClick={() => props.onOpenSupport("testStructure")}
        >
          {t("status.edgeStepSupport", props.locale)}
        </button>
      </Show>
    </>
  );
}
