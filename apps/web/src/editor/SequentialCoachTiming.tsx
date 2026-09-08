import { For, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function SequentialCoachTiming(props: {
  locale: LocaleId;
  edges: readonly string[];
  timing: { blurb: string; chips: Array<{ id: string; label: string; ok: boolean }> } | null;
  onTick: () => void;
}) {
  return (
    <div class="mt-1" data-edge-wave data-timing-coach>
      <span class="opacity-80">{props.edges.join("") || t("status.waveIdle", props.locale)}</span>
      <button
        type="button"
        class="cs-btn min-h-11 mt-2 w-full"
        title={t("status.traceRestartTip", props.locale)}
        data-edge-wave-data-tick
        onClick={props.onTick}
      >
        {t("status.edgeTickBtn", props.locale)}
      </button>
      <Show when={props.timing}>
        {(timing) => (
          <>
            <div class="mt-0.5 max-w-[240px] text-[12px] leading-snug opacity-90" data-timing-blurb>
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
  );
}
