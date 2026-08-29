import { LucidePause, LucideShare2, LucideVolume2, LucideVolumeX } from "lucide-solid";
import { Show } from "solid-js";
import { t } from "../lib/i18n";
import { ThemeToggle } from "../components/ThemeToggle";
import type { StudioTopBarProps } from "./StudioTopBar";
import { StudioTopBarMore } from "./StudioTopBarMore";
import {
  studioMuteAttr,
  studioMuteLabel,
  studioMuteTitle,
  studioPauseTitle,
} from "./studioTopBarModel";

export function StudioTopBarTools(props: StudioTopBarProps) {
  return (
    <>
      <div class="flex-1" />
      <span
        class="mr-1 hidden max-w-[14rem] truncate text-[12px] text-muted-foreground md:inline"
        role="status"
        aria-live="polite"
      >
        {props.status}
      </span>
      <button
        type="button"
        class="cs-rail-btn size-8 shrink-0"
        title={studioMuteTitle(props.locale, props.muted)}
        aria-label={studioMuteLabel(props.locale, props.muted)}
        aria-pressed={props.muted}
        data-mute
        data-mute-on={studioMuteAttr(props.muted)}
        onClick={() => props.onMuteChange(!props.muted)}
      >
        <Show
          when={props.muted}
          fallback={<LucideVolume2 size={16} strokeWidth={1.8} aria-hidden="true" />}
        >
          <LucideVolumeX size={16} strokeWidth={1.8} aria-hidden="true" />
        </Show>
      </button>
      <button
        type="button"
        class="cs-rail-btn size-8 shrink-0"
        title={studioPauseTitle(props.locale)}
        aria-label={t("chrome.pauseStudio", props.locale)}
        data-studio-pause
        onClick={props.onPause}
      >
        <LucidePause size={16} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <ThemeToggle compact />
      <StudioTopBarMore {...props} />
      <button
        type="button"
        class="cs-rail-btn size-8 shrink-0"
        aria-label={t("chrome.share", props.locale)}
        title={t("chrome.share", props.locale)}
        onClick={props.onShare}
        data-open-share
      >
        <LucideShare2 size={16} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </>
  );
}
