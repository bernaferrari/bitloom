import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { gate2TransferCatalog, supportFaqItems } from "../lib/supportFaq";
import { teachingCopy } from "../lib/presentationCopy";
import type { StudioSettingsFormProps } from "./studioSettingsFormModel";

export function StudioSettingsFormSupport(props: StudioSettingsFormProps) {
  const locale = () => props.locale;
  return (
    <details
      class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3"
      data-settings-support
      open={props.supportOpen ? true : undefined}
      onToggle={(event) => props.onSupportOpenChange(event.currentTarget.open)}
    >
      <summary class="cursor-pointer list-none">
        <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
          {t("settings.support", locale())}
        </div>
        <p class="mt-1 text-[12px] leading-snug text-muted-foreground">
          {t("settings.supportBlurb", locale())}
        </p>
        <p class="mt-1 text-[12px] font-600 text-sky-200/90" data-settings-support-open-hint>
          {t("settings.supportOpen", locale())}
        </p>
      </summary>
      <ul class="mt-2 space-y-2" data-settings-support-list>
        <For each={supportFaqItems(locale())}>
          {(item) => (
            <li
              class="rounded-lg border border-border/50 bg-background/40 px-2.5 py-2"
              data-support-faq={item.id}
            >
              <div class="text-[12px] font-650 leading-snug" data-support-q>
                {teachingCopy(item.q)}
              </div>
              <div class="mt-0.5 text-[12px] leading-snug text-muted-foreground" data-support-a>
                {teachingCopy(item.a)}
              </div>
              <Show when={item.id === "mit"}>
                <details
                  class="mt-2 rounded-md border border-sky-500/25 bg-sky-950/20 px-2 py-1.5"
                  data-settings-support-gate2-catalog
                >
                  <summary class="cursor-pointer list-none text-[12px] font-650 text-sky-200/95">
                    {t("support.gate2CatalogOpen", locale())}
                  </summary>
                  <p class="mt-1.5 whitespace-pre-wrap text-[12px] leading-snug text-sky-100/85">
                    {teachingCopy(gate2TransferCatalog(locale()))}
                  </p>
                </details>
              </Show>
            </li>
          )}
        </For>
      </ul>
    </details>
  );
}
