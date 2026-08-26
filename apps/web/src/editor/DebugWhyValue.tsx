import { For, Show } from "solid-js";
import { SectionLabel } from "@signal-foundry/ui";
import type { NodeExplanation } from "@signal-foundry/simulator-js";
import { t, type LocaleId } from "../lib/i18n";
import { driverInputValues, explanationFanouts, fanoutLabel } from "./debugPanelModel";

export function DebugWhyValue(props: {
  locale: LocaleId;
  explanation: NodeExplanation;
}) {
  const fanouts = () => explanationFanouts(props.explanation);
  return (
            <div class="rounded-lg border border-primary/20 bg-primary/5 p-2.5">
              <SectionLabel class="mb-1.5">{t("debug.whyValue", props.locale)}</SectionLabel>
              <p class="text-[12px] leading-relaxed text-foreground">{props.explanation.summary}</p>
              <Show when={props.explanation.drivers.length > 0}>
                <ul class="mt-2 space-y-1">
                  <For each={props.explanation.drivers}>
                    {(d) => (
                      <li class="rounded-lg border border-border/70 bg-background/40 px-2 py-1.5 font-mono text-[12px] text-muted-foreground">
                        <span class="text-foreground">{d.kind}</span>
                        <span>
                          {" "}
                          · {t("debug.drive", props.locale)} {d.contribution}
                        </span>
                        <Show when={(d.inputs?.length ?? 0) > 0}>
                          <span> ← {driverInputValues(d)}</span>
                        </Show>
                      </li>
                    )}
                  </For>
                </ul>
              </Show>
              <Show when={fanouts().length > 0}>
                <p class="mt-1.5 font-mono text-[12px] text-muted-foreground">
                  {fanoutLabel(fanouts().length, props.locale)}
                </p>
              </Show>
            </div>
  );
}
