import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { STUDIO_TIP_CARDS, studioVersionLine } from "./studioSettingsModel";
import { boolAttr, type StudioSettingsFormProps } from "./studioSettingsFormModel";

export function StudioSettingsFormTips(props: StudioSettingsFormProps) {
  const locale = () => props.locale;
  return (
    <>
      <p class="mt-3 text-xs leading-relaxed text-muted-foreground" data-privacy-note>
        {t("settings.privacyLocal", locale())}
      </p>
      <p class="mt-2 text-xs leading-relaxed text-muted-foreground" data-privacy-tip>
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
      <p class="mt-2 text-xs leading-relaxed text-muted-foreground">
        {t("share.localOnlySteam", locale())}
      </p>
      <For each={STUDIO_TIP_CARDS}>
        {(card) => (
          <>
            <div
              class="mt-2 rounded border border-info/20 bg-info/10 px-2 py-1.5 text-xs leading-snug"
              {...boolAttr(card.data)}
            >
              <div
                class="font-650 opacity-90"
                {...boolAttr("goalAttr" in card ? card.goalAttr : undefined)}
              >
                {t(card.goalKey, locale())}
              </div>
              <div
                class="opacity-85"
                {...boolAttr("blurbAttr" in card ? card.blurbAttr : undefined)}
              >
                {t(card.blurbKey, locale())}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1.5 w-full"
                {...boolAttr(card.supportAttr)}
                onClick={() => props.onOpenSupport(card.topic)}
              >
                {t(card.supportKey, locale())}
              </button>
            </div>
            <Show when={card.id === "deck"}>
              <p class="mt-2 text-xs leading-snug text-muted-foreground" data-cloud-disclaimer>
                {t("settings.cloud", locale())}
              </p>
            </Show>
          </>
        )}
      </For>
      <p class="cs-settings-version" data-app-version>
        {studioVersionLine(props.desktopInfo, t("settings.web", locale()))}
      </p>
    </>
  );
}
