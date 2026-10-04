import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { MissionReadinessCardProps } from "./missionReadinessCardTypes";

export function MissionReadinessFailWave(props: MissionReadinessCardProps) {
  return (
    <Show when={props.model.failTrace}>
      {(trace) => (
        <div
          class="mt-2 rounded-lg border border-destructive/30 bg-destructive/10 px-2 py-1.5"
          data-fail-wave
        >
          <div class="text-xs font-700 uppercase tracking-wide text-muted-foreground">
            {t("status.failingVectorRow", props.locale).replace("{n}", String(trace().row + 1))}
          </div>
          <div class="mt-1 flex flex-wrap gap-1" aria-label={t("props.inputWave", props.locale)}>
            <For each={Object.entries(trace().inputs)}>
              {([key, value]) => (
                <span class="inline-flex items-center gap-1 rounded border border-border/50 bg-black/30 px-1.5 py-0.5 font-mono text-xs">
                  <span class="text-muted-foreground">{key}</span>
                  <span
                    classList={{
                      "text-success": value === "1",
                      "text-destructive": value === "0",
                      "text-warning": value !== "0" && value !== "1",
                    }}
                  >
                    {value}
                  </span>
                  <span class="text-muted-foreground" aria-hidden="true">
                    {value === "1" ? "▮" : "▯"}
                  </span>
                </span>
              )}
            </For>
          </div>
          <Show when={trace().outputs.length}>
            <p class="mt-1 text-xs text-muted-foreground">
              {t("status.mismatchedOuts", props.locale).replace(
                "{outs}",
                trace().outputs.join(", "),
              )}
            </p>
          </Show>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1 w-full"
            data-fail-wave-support-faq
            onClick={() => props.onOpenSupport("testStructure")}
          >
            {t("status.failWaveSupport", props.locale)}
          </button>
        </div>
      )}
    </Show>
  );
}
