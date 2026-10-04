import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function SequentialCoachActions(props: {
  locale: LocaleId;
  labelsRequired: boolean;
  busy?: boolean | undefined;
  onStepEdge: () => void;
}) {
  return (
    <button
      type="button"
      class="cs-btn cs-btn--primary cs-simulation-dock__step"
      data-seq-edge-step
      data-seq-labels-edge={props.labelsRequired ? "1" : "0"}
      title={t("status.edgeStepTip", props.locale)}
      aria-label={t("status.edgeStepAria", props.locale)}
      disabled={props.busy}
      onClick={props.onStepEdge}
    >
      {t("status.edgeStepBtn", props.locale)}
    </button>
  );
}

/** Setup and explanations stay available without crowding the live controls. */
export function SequentialCoachSetup(props: {
  locale: LocaleId;
  labelsRequired: boolean;
  onOpenSupport: (topic: "softlock" | "testStructure") => void;
  onAddClock: () => void;
  onDistributeClock: () => void;
}) {
  return (
    <div class="cs-simulation-dock__setup">
      <Show when={props.labelsRequired}>
        <p class="cs-simulation-dock__explanation" data-seq-edge-tip>
          {t("status.edgeStepTip", props.locale)}
        </p>
      </Show>
      <div class="cs-simulation-dock__setup-actions">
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
    </div>
  );
}
