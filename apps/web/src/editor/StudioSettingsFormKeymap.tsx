import { For } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { STUDIO_KEYMAP_ROWS } from "./studioSettingsModel";
import type { StudioSettingsFormProps } from "./studioSettingsFormModel";

export function StudioSettingsFormKeymap(props: StudioSettingsFormProps) {
  const locale = () => props.locale;
  return (
    <div class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3" data-keymap-card>
      <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
        {t("settings.keyboard", locale())}
      </div>
      <ul class="mt-2 space-y-1 font-mono text-[12px] text-foreground/90">
        <For each={STUDIO_KEYMAP_ROWS}>
          {(row) => (
            <li classList={{ "text-muted-foreground": "noteKey" in row }}>
              {"noteKey" in row
                ? t(row.noteKey, locale())
                : row.parts
                    .map((part, i) => `${i ? " · " : ""}${part.key} ${t(part.labelKey, locale())}`)
                    .join("")}
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}
