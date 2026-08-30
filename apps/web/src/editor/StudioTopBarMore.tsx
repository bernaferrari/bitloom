import LucideEllipsis from "lucide-solid/icons/ellipsis";
import { For } from "solid-js";
import { setThemePreference, themeResolved } from "../lib/theme";
import { MoreCommandMenu } from "./EditorCommandMenus";
import { StudioSettingsPanel } from "./StudioSettingsPanel";
import type { StudioTopBarProps } from "./StudioTopBar";
import {
  createStudioTopBarUtilityHandler,
  studioMoreLabel,
  studioMoreMenuId,
  studioMuteAttr,
  studioTopBarUtilityItems,
} from "./studioTopBarModel";

export function StudioTopBarMore(props: StudioTopBarProps) {
  const runUtility = createStudioTopBarUtilityHandler({
    closeMore: () => props.onMoreOpenChange(false),
    pause: props.onPause,
    toggleSound: () => props.onMuteChange(!props.muted),
    toggleTheme: () => setThemePreference(themeResolved() === "dark" ? "light" : "dark"),
  });
  const label = () => studioMoreLabel(props.locale);
  return (
    <div class="relative">
      <button
        type="button"
        class="cs-rail-btn cs-topbar-icon"
        data-more-menu
        title={label()}
        aria-label={label()}
        aria-haspopup="menu"
        aria-controls={studioMoreMenuId()}
        aria-expanded={props.moreOpen}
        onClick={() => props.onMoreOpenChange(!props.moreOpen)}
      >
        <LucideEllipsis size={16} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <MoreCommandMenu
        open={props.moreOpen}
        locale={props.locale}
        aiEnabled={props.aiEnabled}
        ariaLabel={label()}
        leadingItems={
          <For each={studioTopBarUtilityItems(props.locale, props.muted, themeResolved())}>
            {(item) => (
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                class="cs-topbar-menu__item"
                aria-keyshortcuts={item.command === "pause" ? "Escape" : undefined}
                data-topbar-utility={item.command}
                data-mute={item.command === "sound" ? "" : undefined}
                data-mute-on={item.command === "sound" ? studioMuteAttr(props.muted) : undefined}
                data-studio-pause={item.command === "pause" ? "" : undefined}
                data-theme-toggle={item.command === "theme" ? "" : undefined}
                onClick={() => runUtility(item.command)}
              >
                <span>{item.label}</span>
                <span class="cs-topbar-menu__shortcut" aria-hidden="true">
                  {item.shortcut}
                </span>
              </button>
            )}
          </For>
        }
        onOpenChange={props.onMoreOpenChange}
        onCommand={props.onCommand}
      />
      <StudioSettingsPanel {...props.settings} />
    </div>
  );
}
