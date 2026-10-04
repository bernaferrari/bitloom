import LucideMoreHorizontal from "lucide-solid/icons/more-horizontal";
import LucidePanelRightOpen from "lucide-solid/icons/panel-right-open";
import { Show, type JSX } from "solid-js";
import { Portal } from "solid-js/web";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { createMenuFocusOwner } from "./accessibility/focusOwnership";
import { moreMenuId } from "./canvasToolDockRailModel";

type DockMoreAction = "place" | "comment" | "timed" | "values" | "debug" | "inspector";

function MenuButton(props: {
  onClick: () => void;
  children: JSX.Element;
  action?: DockMoreAction;
  active?: boolean;
  shortcut?: string;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      aria-pressed={props.active}
      aria-keyshortcuts={props.shortcut}
      data-active={props.active ? "true" : "false"}
      data-dock-tool={props.action === "place" ? "place" : undefined}
      data-dock-comment={props.action === "comment" ? "" : undefined}
      data-dock-timed={props.action === "timed" ? "" : undefined}
      data-show-values-toggle={props.action === "values" ? "" : undefined}
      data-dock-debug={props.action === "debug" ? "" : undefined}
      data-dock-open-inspector={props.action === "inspector" ? "" : undefined}
      class="cs-dock-menu-action"
      onClick={props.onClick}
    >
      <span>{props.children}</span>
      <Show when={props.shortcut}>
        <kbd>{props.shortcut}</kbd>
      </Show>
    </button>
  );
}

export function CanvasToolDockMore(props: {
  locale: LocaleId;
  tool: string;
  commentMode: boolean;
  timedSimulation: boolean;
  showValues: boolean;
  debugOpen: boolean;
  moreOpen: boolean;
  onMoreOpenChange: (open: boolean) => void;
  onToolChange: (tool: "select" | "place" | "wire" | "pan") => void;
  onCommentModeChange: (enabled: boolean) => void;
  onTimedSimulationChange: (enabled: boolean) => void;
  onShowValuesChange: (enabled: boolean) => void;
  onOpenDebugger: () => void;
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
    <div class="cs-dock-more-wrap">
      <button
        type="button"
        class="cs-rail-btn cs-dock-edge-action"
        aria-label={t("rail.inspector", props.locale)}
        title={t("rail.inspector", props.locale)}
        data-dock-open-inspector
        onClick={props.onOpenInspector}
      >
        <LucidePanelRightOpen size={18} stroke-width={1.8} aria-hidden="true" />
      </button>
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
          <Portal>
            <div
              ref={moreMenu}
              id={moreMenuId()}
              class="cs-float cs-dock-more-menu ui-min-w-menu p-1"
              role="menu"
              aria-label={t("chrome.moreTools", props.locale)}
              onKeyDown={menuFocusOwner.onKeyDown}
            >
              <div class="cs-dock-menu-group" role="group">
                <MenuButton
                  action="place"
                  active={props.tool === "place" && !props.commentMode}
                  shortcut="Q"
                  onClick={() => closeAnd(() => props.onToolChange("place"))}
                >
                  {t("dock.place", props.locale)}
                </MenuButton>
                <MenuButton
                  action="comment"
                  active={props.commentMode}
                  shortcut="C"
                  onClick={() => closeAnd(() => props.onCommentModeChange(!props.commentMode))}
                >
                  {t("dock.comment", props.locale)}
                </MenuButton>
                <MenuButton
                  action="timed"
                  active={props.timedSimulation}
                  onClick={() =>
                    closeAnd(() => props.onTimedSimulationChange(!props.timedSimulation))
                  }
                >
                  {t("chrome.timedPath", props.locale)}
                </MenuButton>
                <MenuButton
                  action="values"
                  active={props.showValues}
                  onClick={() => closeAnd(() => props.onShowValuesChange(!props.showValues))}
                >
                  {t("chrome.showValues", props.locale)}
                </MenuButton>
                <MenuButton
                  action="debug"
                  active={props.debugOpen}
                  onClick={() => closeAnd(props.onOpenDebugger)}
                >
                  {t("chrome.debugger", props.locale)}
                </MenuButton>
              </div>
              <div class="cs-dock-menu-separator" role="separator" />
              <div class="cs-dock-menu-group" role="group">
                <MenuButton action="inspector" onClick={() => closeAnd(props.onOpenInspector)}>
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
            </div>
          </Portal>
        </Show>
      </div>
    </div>
  );
}
