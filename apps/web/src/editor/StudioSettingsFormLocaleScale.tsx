import { For } from "solid-js";
import { availableLocales, uiText as t } from "../lib/i18n";
import { parseLocaleId, parseUiScale, STUDIO_UI_SCALES } from "./studioSettingsModel";
import type { StudioSettingsFormProps } from "./studioSettingsFormModel";

export function StudioSettingsFormLocaleScale(props: StudioSettingsFormProps) {
  const locale = () => props.locale;
  return (
    <>
      <div class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3" data-settings-locale>
        <div class="text-xs font-700 uppercase tracking-wide text-muted-foreground">
          {t("settings.language", locale())}
        </div>
        <select
          class="mt-2 min-h-11 w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm"
          aria-label={t("settings.language", locale())}
          data-locale-select
          value={locale()}
          onChange={(event) => {
            const next = parseLocaleId(event.currentTarget.value, availableLocales());
            if (next) props.onLocaleChange(next);
          }}
        >
          <For each={availableLocales()}>
            {(item) => <option value={item.id}>{item.label}</option>}
          </For>
        </select>
      </div>
      <div class="mt-3 text-xs">
        <label class="block">
          <span class="text-muted-foreground">{t("settings.uiScale", locale())}</span>
          <select
            class="mt-1 min-h-11 w-full rounded-lg border border-border bg-black/30 px-2 py-1.5 text-sm tabular-nums"
            data-ui-scale-select
            value={props.uiScale}
            onChange={(event) => {
              const next = parseUiScale(event.currentTarget.value);
              if (next) props.onUiScaleChange(next);
            }}
          >
            <For each={STUDIO_UI_SCALES}>
              {(scale) => <option value={scale.value}>{scale.label}</option>}
            </For>
          </select>
        </label>
        <p class="mt-1 text-xs leading-snug text-muted-foreground" data-ui-scale-tip>
          {t("settings.uiScaleTip", locale())}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1 w-full"
          data-ui-scale-tip-support-faq
          onClick={() => props.onOpenSupport("deck")}
        >
          {t("settings.uiScaleSupport", locale())}
        </button>
      </div>
    </>
  );
}
