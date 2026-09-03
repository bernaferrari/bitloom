import LucideShare2 from "lucide-solid/icons/share-2";
import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { StudioTopBarProps } from "./StudioTopBar";
import { StudioTopBarMore } from "./StudioTopBarMore";

export function StudioTopBarTools(props: StudioTopBarProps) {
  return (
    <>
      <div class="flex-1" />
      <span class="sr-only" role="status" aria-live="polite">
        {t("status.ready", props.locale)}
      </span>
      <StudioTopBarMore {...props} />
      <Show when={props.showShare !== false}>
        <button
          type="button"
          class="cs-btn cs-btn--primary cs-topbar-share shrink-0"
          aria-label={t("chrome.share", props.locale)}
          title={t("chrome.share", props.locale)}
          onClick={props.onShare}
          data-open-share
        >
          <LucideShare2 size={16} strokeWidth={1.8} aria-hidden="true" />
          <span class="cs-topbar-share__label">{t("chrome.share", props.locale)}</span>
        </button>
      </Show>
    </>
  );
}
