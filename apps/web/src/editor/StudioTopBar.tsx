import { A } from "@solidjs/router";
import {
  LucideEllipsis,
  LucideHouse,
  LucidePause,
  LucideRedo2,
  LucideShare2,
  LucideUndo2,
  LucideVolume2,
  LucideVolumeX,
} from "lucide-solid";
import { Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import { ThemeToggle } from "../components/ThemeToggle";
import { MoreCommandMenu, type MoreCommand } from "./EditorCommandMenus";
import { StudioSettingsPanel, type StudioSettingsPanelProps } from "./StudioSettingsPanel";
import { StudioCircuitSwitcher, type StudioCircuitSwitcherProps } from "./StudioCircuitSwitcher";

export type StudioTopBarProps = Readonly<{
  locale: LocaleId;
  circuitSwitcher: StudioCircuitSwitcherProps;
  canUndo: boolean;
  canRedo: boolean;
  status: string;
  muted: boolean;
  moreOpen: boolean;
  aiEnabled: boolean;
  settings: StudioSettingsPanelProps;
  onUndo: () => void;
  onRedo: () => void;
  onMuteChange: (muted: boolean) => void;
  onPause: () => void;
  onMoreOpenChange: (open: boolean) => void;
  onCommand: (command: MoreCommand) => void;
  onShare: () => void;
}>;

/** The persistent top workspace chrome; all state remains owned by Studio. */
export function StudioTopBar(props: StudioTopBarProps) {
  return (
    <div class="cs-studio-top pointer-events-none max-[700px]:left-3 max-[700px]:right-3 max-[700px]:translate-x-0 max-[700px]:max-w-none">
      <div class="pointer-events-auto min-w-0 flex-1">
        <header class="cs-float flex h-11 w-full min-w-0 items-center gap-1 px-1.5">
          <A
            href="/"
            class="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label={t("chrome.home", props.locale)}
            title={t("chrome.home", props.locale)}
          >
            <LucideHouse size={16} strokeWidth={1.8} aria-hidden="true" />
          </A>

          <StudioCircuitSwitcher {...props.circuitSwitcher} />

          <div class="mx-1 hidden h-5 w-px bg-border sm:block" />
          <div class="hidden items-center gap-0.5 sm:flex">
            <button
              type="button"
              class="cs-rail-btn size-8"
              data-undo
              title={`${t("chrome.undo", props.locale)} (⌘Z)`}
              aria-label={t("chrome.undo", props.locale)}
              disabled={!props.canUndo}
              onClick={props.onUndo}
            >
              <LucideUndo2 size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button
              type="button"
              class="cs-rail-btn size-8"
              data-redo
              title={`${t("chrome.redo", props.locale)} (⌘⇧Z)`}
              aria-label={t("chrome.redo", props.locale)}
              disabled={!props.canRedo}
              onClick={props.onRedo}
            >
              <LucideRedo2 size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>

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
            title={
              props.muted
                ? t("settings.unmuteChime", props.locale)
                : t("settings.muteChime", props.locale)
            }
            aria-label={
              props.muted
                ? t("settings.unmuteSounds", props.locale)
                : t("settings.muteSounds", props.locale)
            }
            aria-pressed={props.muted}
            data-mute
            data-mute-on={props.muted ? "1" : "0"}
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
            title={`${t("chrome.pause", props.locale)} (Esc)`}
            aria-label={t("chrome.pauseStudio", props.locale)}
            data-studio-pause
            onClick={props.onPause}
          >
            <LucidePause size={16} strokeWidth={1.8} aria-hidden="true" />
          </button>
          <ThemeToggle compact />
          <div class="relative">
            <button
              type="button"
              class="cs-rail-btn size-8"
              data-more-menu
              title={t("menu.more", props.locale)}
              aria-label={t("menu.more", props.locale)}
              aria-haspopup="menu"
              aria-controls="studio-more-command-menu"
              aria-expanded={props.moreOpen}
              onClick={() => props.onMoreOpenChange(!props.moreOpen)}
            >
              <LucideEllipsis size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <MoreCommandMenu
              open={props.moreOpen}
              locale={props.locale}
              aiEnabled={props.aiEnabled}
              onOpenChange={props.onMoreOpenChange}
              onCommand={props.onCommand}
            />
            <StudioSettingsPanel {...props.settings} />
          </div>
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
        </header>
      </div>
    </div>
  );
}
