import { For, Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";

export type SequentialCoachPanelProps = {
  locale: LocaleId;
  visible: boolean;
  level: string | number;
  labelsRequired: boolean;
  edges: readonly string[];
  timing: { blurb: string; chips: Array<{ id: string; label: string; ok: boolean }> } | null;
  onOpenSupport: (topic: "softlock" | "testStructure") => void;
  onAddClock: () => void;
  onDistributeClock: () => void;
  onStepEdge: () => void;
  onTick: () => void;
};

export function SequentialCoachPanel(props: SequentialCoachPanelProps) {
  return (
    <Show when={props.visible}>
      <div
        class="pointer-events-auto absolute bottom-14 left-3 z-30 rounded border border-border/50 bg-background/90 p-1.5 text-[12px]"
        data-seq-coach
      >
        <div class="font-650 mb-0.5" data-seq-coach-title>
          {t("status.seqCoachTitle", props.locale).replace("{level}", String(props.level))}
        </div>
        <button
          type="button"
          class="cs-btn cs-btn--xs w-full mb-0.5"
          data-seq-coach-support-faq
          onClick={() => props.onOpenSupport("softlock")}
        >
          {t("status.seqCoachSupport", props.locale)}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-seq-add-clock
          onClick={props.onAddClock}
        >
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
        <div class="mt-1" data-edge-wave data-timing-coach>
          <span class="opacity-80">
            {props.edges.join("") || t("status.waveIdle", props.locale)}
          </span>
          <button
            type="button"
            class="cs-btn cs-btn--xs ml-1"
            data-edge-wave-data-tick
            onClick={props.onTick}
          >
            {t("status.edgeTickBtn", props.locale)}
          </button>
          <Show when={props.timing}>
            {(timing) => (
              <>
                <div
                  class="mt-0.5 max-w-[240px] text-[12px] leading-snug opacity-90"
                  data-timing-blurb
                >
                  {timing().blurb}
                </div>
                <div class="mt-0.5 flex flex-wrap gap-1" data-timing-chips>
                  <For each={timing().chips}>
                    {(chip) => (
                      <span
                        class={`cs-chip cs-chip--xs ${chip.ok ? "" : "opacity-90"}`}
                        data-timing-chip={chip.id}
                        data-timing-chip-ok={chip.ok ? "1" : "0"}
                      >
                        {chip.label}
                      </span>
                    )}
                  </For>
                </div>
              </>
            )}
          </Show>
        </div>
      </div>
    </Show>
  );
}
