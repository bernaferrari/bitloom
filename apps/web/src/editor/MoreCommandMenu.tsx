import { Show, type JSX } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { createMenuFocusOwner } from "./accessibility/focusOwnership";
import {
  MORE_MENU_ITEMS,
  moreMenuFlag,
  moreMenuItemClass,
  type MoreCommand,
} from "./editorCommandMenusModel";

export type MoreCommandMenuProps = {
  open: boolean;
  locale: LocaleId;
  aiEnabled: boolean;
  ariaLabel?: string;
  leadingItems?: JSX.Element;
  onOpenChange: (open: boolean) => void;
  onCommand: (command: MoreCommand) => void;
};

export function MoreCommandMenu(props: MoreCommandMenuProps) {
  let menu: HTMLDivElement | undefined;
  const menuFocusOwner = createMenuFocusOwner({
    open: () => props.open,
    menu: () => menu,
    onClose: () => props.onOpenChange(false),
  });
  const run = (command: MoreCommand) => {
    props.onOpenChange(false);
    props.onCommand(command);
  };
  return (
    <Show when={props.open}>
      <div
        ref={menu}
        id="studio-more-command-menu"
        class="cs-float cs-topbar-menu absolute right-0 top-[calc(100%+6px)] z-40 min-w-[13.5rem] p-1"
        role="menu"
        aria-label={props.ariaLabel ?? t("menu.more", props.locale)}
        onKeyDown={menuFocusOwner.onKeyDown}
      >
        <Show when={props.leadingItems}>
          {props.leadingItems}
          <div class="cs-topbar-menu__separator" role="separator" />
        </Show>
        {MORE_MENU_ITEMS.map(([command, key]) => (
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            class={moreMenuItemClass(command)}
            data-menu-settings={moreMenuFlag(command, "settings")}
            data-menu-support-faq={moreMenuFlag(command, "support")}
            data-menu-reset-via-support={moreMenuFlag(command, "reset")}
            data-fold-module={moreMenuFlag(command, "fold")}
            data-make-chip={moreMenuFlag(command, "fold")}
            onClick={() => run(command)}
          >
            {t(key, props.locale)}
          </button>
        ))}
        <Show when={props.aiEnabled}>
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent"
            data-menu-ai-assist
            onClick={() => run("ai")}
          >
            {t("menu.aiAssist", props.locale)}
          </button>
        </Show>
      </div>
    </Show>
  );
}
