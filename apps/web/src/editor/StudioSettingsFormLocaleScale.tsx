import { For } from "solid-js";
import { availableLocales, uiText as t } from "../lib/i18n";
import { parseLocaleId, parseUiScale, STUDIO_UI_SCALES } from "./studioSettingsModel";
import type { StudioSettingsFormProps } from "./studioSettingsFormModel";

export function StudioSettingsFormLocaleScale(props: StudioSettingsFormProps) {
  const locale = () => props.locale;
  return (
    <>
      <div class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3" data-settings-locale>
        <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
          {t("settings.language", locale())}
        </div>
        <select
          class="mt-2 w-full rounded-md border border-border bg-background px-2 py-1.5 text-[12px]"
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
      <label class="mt-3 block text-[12px]">
        <span class="text-muted-foreground">{t("settings.uiScale", locale())}</span>
        <select
          class="mt-1 w-full rounded-lg border border-border bg-black/30 px-2 py-1.5 text-[12px]"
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
        <p class="mt-1 text-[12px] leading-snug text-muted-foreground" data-ui-scale-tip>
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
      </label>
      <p class="mt-3 text-[12px] leading-snug text-muted-foreground" data-privacy-note>
        Crash notes stay on this device. Nothing is uploaded unless you share it.
      </p>
      <p class="mt-2 text-[12px] leading-snug text-muted-foreground" data-privacy-tip>
        {t("settings.privacyTip", locale())}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs mt-1 w-full"
        data-privacy-tip-support-faq
        onClick={() => props.onOpenSupport("softlock")}
      >
        {t("settings.privacySupport", locale())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--sm mt-3 w-full text-rose-100"
        onClick={props.onResetAll}
      >
        {t("studio.resetProgress", locale())}
      </button>
      <p class="mt-2 text-[12px] text-muted-foreground">{t("share.localOnlySteam", locale())}</p>
    </>
  );
}
