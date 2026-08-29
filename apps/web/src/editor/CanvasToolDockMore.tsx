import { LucideMoreHorizontal } from "lucide-solid";
import { Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import { createMenuFocusOwner } from "./accessibility/focusOwnership";
import { moreMenuId } from "./canvasToolDockRailModel";

function MenuButton(props: { onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent"
      onClick={props.onClick}
    >
      {props.children}
    </button>
  );
}

export function CanvasToolDockMore(props: {
  locale: LocaleId;
  moreOpen: boolean;
  onMoreOpenChange: (open: boolean) => void;
  onOpenParts: () => void;
  onOpenInspector: () => void;
  onToggleIconParts: () => void;
  onToggleGrid: () => void;
  onFrameSelection: () => void;
}) {
  let moreTrigger: HTMLButtonElement | undefined;
  let moreMenu: HTMLDivElement | undefined;
  const menuFocusOwner = createMenuFocusOwner({
    open: () => props.moreOpen,
    menu: () => moreMenu,
    trigger: () => moreTrigger,
    onClose: () => props.onMoreOpenChange(false),
  });
  const closeAnd = (action: () => void) => {
    props.onMoreOpenChange(false);
    action();
  };
  return (
    <div class="relative">
      <button
        ref={moreTrigger}
        type="button"
        title={t("chrome.moreTools", props.locale)}
        aria-label={t("chrome.moreTools", props.locale)}
        aria-haspopup="menu"
        aria-controls={moreMenuId()}
        aria-expanded={props.moreOpen}
        class="cs-rail-btn"
        data-dock-more
        onClick={() => props.onMoreOpenChange(!props.moreOpen)}
      >
        <LucideMoreHorizontal size={18} stroke-width={1.8} aria-hidden="true" />
      </button>
      <Show when={props.moreOpen}>
        <div
          ref={moreMenu}
          id={moreMenuId()}
          class="cs-float absolute bottom-[calc(100%+8px)] left-1/2 z-30 min-w-[11rem] -translate-x-1/2 p-1"
          role="menu"
          aria-label={t("chrome.moreTools", props.locale)}
          onKeyDown={menuFocusOwner.onKeyDown}
        >
          <MenuButton onClick={() => closeAnd(props.onOpenParts)}>
            {t("chrome.partsLibrary", props.locale)}
          </MenuButton>
          <MenuButton onClick={() => closeAnd(props.onOpenInspector)}>
            {t("rail.inspector", props.locale)}
          </MenuButton>
          <MenuButton onClick={() => closeAnd(props.onToggleIconParts)}>
            {t("rail.toggleIconParts", props.locale)}
          </MenuButton>
          <MenuButton onClick={() => closeAnd(props.onToggleGrid)}>
            {t("rail.toggleGrid", props.locale)}
          </MenuButton>
          <MenuButton onClick={() => closeAnd(props.onFrameSelection)}>
            {t("rail.frameSelection", props.locale)}
          </MenuButton>
        </div>
      </Show>
    </div>
  );
}
