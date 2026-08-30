import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { STUDIO_TIP_CARDS, studioVersionLine } from "./studioSettingsModel";
import { boolAttr, type StudioSettingsFormProps } from "./studioSettingsFormModel";

export function StudioSettingsFormTips(props: StudioSettingsFormProps) {
  const locale = () => props.locale;
  return (
    <>
      <For each={STUDIO_TIP_CARDS}>
        {(card) => (
          <>
            <div
              class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[12px] leading-snug"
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
              <p class="mt-2 text-[12px] leading-snug text-muted-foreground" data-cloud-disclaimer>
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
