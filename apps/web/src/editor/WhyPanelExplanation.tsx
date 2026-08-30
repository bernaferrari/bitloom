import type { NodeExplanation } from "@signal-foundry/simulator-js";
import { For, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { humanizeNode } from "./labels";

export function WhyPanelExplanation(props: {
  locale: LocaleId;
  explanation: NodeExplanation | null;
  signalNames: Readonly<Record<string, string>>;
  onInspectNode: (node: string) => void;
  onSelectDriver: (driver: NodeExplanation["drivers"][number]) => void;
}) {
  return (
    <Show
      when={props.explanation}
      fallback={
        <div
          class="rounded-xl border border-border/70 bg-muted/15 p-2.5 text-[12px] leading-relaxed text-muted-foreground"
          data-why-placeholder
        >
          {t("why.placeholder", props.locale)}
        </div>
      }
    >
      {(explanation) => (
        <div class="rounded-xl border border-sky-500/30 bg-sky-500/10 p-2.5" data-why-explanation>
          <div class="mb-1 text-[12px] font-700 uppercase tracking-wide text-sky-100/90">
            {t("why.thisValue", props.locale)}
          </div>
          <p class="text-[12px] leading-relaxed text-sky-50/95">{explanation().summary}</p>
          <Show when={explanation().drivers.length > 0}>
            <div class="mt-2 space-y-1.5" data-why-drivers>
              <div class="text-[12px] font-700 uppercase tracking-wide text-sky-100/80">
                {t("why.drivers", props.locale)}
              </div>
              <For each={explanation().drivers}>
                {(driver) => (
                  <div
                    class="rounded-lg border border-sky-400/20 bg-sky-950/40 px-2 py-1.5"
                    data-why-driver={driver.gateId}
                  >
                    <button
                      type="button"
                      class="flex w-full items-center justify-between gap-2 text-left text-[12px] text-sky-50/95 hover:text-primary"
                      data-why-driver-select={driver.gateId}
                      onClick={() => props.onSelectDriver(driver)}
                    >
                      <span class="font-650">
                        {driver.kind}
                        <span class="ml-1 font-mono opacity-80">{driver.contribution}</span>
                      </span>
                      <span class="text-[12px] opacity-70">{t("why.walkIn", props.locale)}</span>
                    </button>
                    <Show when={(driver.inputs?.length ?? 0) > 0}>
                      <div class="mt-1 flex flex-wrap gap-1" data-why-driver-inputs>
                        <For each={driver.inputs ?? []}>
                          {(input) => (
                            <button
                              type="button"
                              class="cs-chip cs-chip--xs"
                              data-why-driver-input={input.node}
                              onClick={() => props.onInspectNode(input.node)}
                            >
                              {(props.signalNames[input.node] ?? humanizeNode(input.node)) +
                                "=" +
                                String(input.value)}
                            </button>
                          )}
                        </For>
                      </div>
                    </Show>
                  </div>
                )}
              </For>
            </div>
          </Show>
        </div>
      )}
    </Show>
  );
}
