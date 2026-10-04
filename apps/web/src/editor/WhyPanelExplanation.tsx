import type { NodeExplanation } from "@signal-foundry/simulator-js";
import { For, Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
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
          class="rounded-xl border border-border/70 bg-muted/15 p-2.5 text-xs leading-relaxed text-muted-foreground"
          data-why-placeholder
        >
          {t("why.placeholder", props.locale)}
        </div>
      }
    >
      {(explanation) => (
        <div class="rounded-xl border border-info/30 bg-info/10 p-2.5" data-why-explanation>
          <div class="mb-1 text-xs font-700 uppercase tracking-wide text-muted-foreground">
            {t("why.thisValue", props.locale)}
          </div>
          <p class="text-xs leading-relaxed text-foreground">{explanation().summary}</p>
          <Show when={explanation().drivers.length > 0}>
            <div class="mt-2 space-y-1.5" data-why-drivers>
              <div class="text-xs font-700 uppercase tracking-wide text-muted-foreground">
                {t("why.drivers", props.locale)}
              </div>
              <For each={explanation().drivers}>
                {(driver) => (
                  <div
                    class="rounded-lg border border-info/20 bg-background/40 px-2 py-1.5"
                    data-why-driver={driver.gateId}
                  >
                    <div class="grid">
                      <Button
                        variant="ghost"
                        size="md"
                        data-why-driver-select={driver.gateId}
                        onClick={() => props.onSelectDriver(driver)}
                      >
                        <span class="flex w-full items-center justify-between gap-2 whitespace-normal text-left">
                          <span class="font-650">
                            {driver.kind}
                            <span class="ml-1 font-mono tabular-nums opacity-80">
                              {driver.contribution}
                            </span>
                          </span>
                          <span class="text-xs opacity-70">{t("why.walkIn", props.locale)}</span>
                        </span>
                      </Button>
                    </div>
                    <Show when={(driver.inputs?.length ?? 0) > 0}>
                      <div class="mt-1 flex flex-wrap gap-1" data-why-driver-inputs>
                        <For each={driver.inputs ?? []}>
                          {(input) => (
                            <Button
                              variant="outline"
                              size="md"
                              data-why-driver-input={input.node}
                              onClick={() => props.onInspectNode(input.node)}
                            >
                              <span class="whitespace-normal break-all font-mono tabular-nums">
                                {(props.signalNames[input.node] ?? humanizeNode(input.node)) +
                                  "=" +
                                  String(input.value)}
                              </span>
                            </Button>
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
