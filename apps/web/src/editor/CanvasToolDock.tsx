import { Button } from "@signal-foundry/ui";
import {
  LucideBinary,
  LucideBox,
  LucideBug,
  LucideCable,
  LucideHand,
  LucideMessageSquare,
  LucideMinus,
  LucideMoreHorizontal,
  LucideMousePointer2,
  LucidePlay,
  LucidePlus,
  LucideTimer,
} from "lucide-solid";
import { For, Show } from "solid-js";
import { Dynamic } from "solid-js/web";
import { t, type LocaleId } from "../lib/i18n";
import { createMenuFocusOwner } from "./accessibility/focusOwnership";

export type StudioTool = "select" | "place" | "wire" | "pan";

export type CanvasToolDockProps = {
  locale: LocaleId;
  tool: string;
  commentMode: boolean;
  timedSimulation: boolean;
  showValues: boolean;
  moreOpen: boolean;
  zoomLabel: string;
  onToolChange: (tool: StudioTool) => void;
  onCommentModeChange: (enabled: boolean) => void;
  onRun: () => void;
  onTimedSimulationChange: (enabled: boolean) => void;
  onShowValuesChange: (enabled: boolean) => void;
  onOpenDebugger: () => void;
  onMoreOpenChange: (open: boolean) => void;
  onOpenParts: () => void;
  onOpenInspector: () => void;
  onToggleIconParts: () => void;
  onToggleGrid: () => void;
  onFrameSelection: () => void;
  onZoom: (direction: -1 | 1) => void;
  onResetZoom: () => void;
};

const TOOLS = [
  { id: "select", key: "V", titleKey: "dock.move", icon: LucideMousePointer2 },
  { id: "place", key: "P", titleKey: "dock.place", icon: LucideBox },
  { id: "wire", key: "W", titleKey: "dock.wire", icon: LucideCable },
  { id: "pan", key: "H", titleKey: "dock.hand", icon: LucideHand },
] as const;

export function CanvasToolDock(props: CanvasToolDockProps) {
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
    <>
      <div class="cs-dock absolute bottom-5 left-1/2 z-20 -translate-x-1/2 max-[520px]:bottom-4" role="toolbar" aria-label={t("dock.tools", props.locale)} data-canvas-tool-dock>
        <For each={TOOLS}>
          {(item) => {
            const label = () => item.id === "wire" ? t("dock.wireAria", props.locale) : item.id === "place" ? t("dock.placeAria", props.locale) : t(item.titleKey, props.locale);
            return (
              <button type="button" data-dock-tool={item.id} title={`${label()} (${item.key})`} aria-label={label()} aria-pressed={props.tool === item.id && !props.commentMode} class="cs-rail-btn" onClick={() => props.onToolChange(item.id)}>
                <Dynamic component={item.icon} size={18} stroke-width={1.8} aria-hidden="true" />
              </button>
            );
          }}
        </For>
        <button type="button" title={`${t("dock.comment", props.locale)} (C)`} aria-label={t("dock.comment", props.locale)} aria-pressed={props.commentMode} class="cs-rail-btn" data-dock-comment onClick={() => props.onCommentModeChange(!props.commentMode)}>
          <LucideMessageSquare size={18} stroke-width={1.8} aria-hidden="true" />
        </button>
        <div class="cs-dock-sep" aria-hidden="true" />
        <button type="button" data-dock-run title={t("dock.runAria", props.locale)} aria-label={t("dock.runAria", props.locale)} data-dock-run-label={t("dock.run", props.locale)} class="cs-rail-btn text-primary" onClick={props.onRun}>
          <LucidePlay size={18} stroke-width={1.8} aria-hidden="true" />
        </button>
        <button type="button" title={t("chrome.timedPath", props.locale)} aria-label={t("chrome.timedPath", props.locale)} aria-pressed={props.timedSimulation} class="cs-rail-btn" classList={{ "text-sky-300": props.timedSimulation }} data-dock-timed onClick={() => props.onTimedSimulationChange(!props.timedSimulation)}>
          <LucideTimer size={18} stroke-width={1.8} aria-hidden="true" />
        </button>
        <button type="button" title={t("chrome.showValues", props.locale)} aria-label={t("chrome.showValues", props.locale)} aria-pressed={props.showValues} class="cs-rail-btn" classList={{ "text-sky-300": props.showValues }} data-show-values-toggle onClick={() => props.onShowValuesChange(!props.showValues)}>
          <LucideBinary size={18} stroke-width={1.8} aria-hidden="true" />
        </button>
        <button type="button" title={t("chrome.debugger", props.locale)} aria-label={t("chrome.debugger", props.locale)} class="cs-rail-btn" data-dock-debug onClick={props.onOpenDebugger}>
          <LucideBug size={18} stroke-width={1.8} aria-hidden="true" />
        </button>
        <div class="relative">
          <button ref={moreTrigger} type="button" title={t("chrome.moreTools", props.locale)} aria-label={t("chrome.moreTools", props.locale)} aria-haspopup="menu" aria-controls="canvas-tool-dock-more-menu" aria-expanded={props.moreOpen} class="cs-rail-btn" data-dock-more onClick={() => props.onMoreOpenChange(!props.moreOpen)}>
            <LucideMoreHorizontal size={18} stroke-width={1.8} aria-hidden="true" />
          </button>
          <Show when={props.moreOpen}>
            <div ref={moreMenu} id="canvas-tool-dock-more-menu" class="cs-float absolute bottom-[calc(100%+8px)] left-1/2 z-30 min-w-[11rem] -translate-x-1/2 p-1" role="menu" aria-label={t("chrome.moreTools", props.locale)} onKeyDown={menuFocusOwner.onKeyDown}>
              <MenuButton onClick={() => closeAnd(props.onOpenParts)}>{t("chrome.partsLibrary", props.locale)}</MenuButton>
              <MenuButton onClick={() => closeAnd(props.onOpenInspector)}>{t("rail.inspector", props.locale)}</MenuButton>
              <MenuButton onClick={() => closeAnd(props.onToggleIconParts)}>{t("rail.toggleIconParts", props.locale)}</MenuButton>
              <MenuButton onClick={() => closeAnd(props.onToggleGrid)}>{t("rail.toggleGrid", props.locale)}</MenuButton>
              <MenuButton onClick={() => closeAnd(props.onFrameSelection)}>{t("rail.frameSelection", props.locale)}</MenuButton>
            </div>
          </Show>
        </div>
      </div>
      <div class="cs-pill absolute bottom-4 right-4 z-20 flex items-center gap-0 p-1" aria-label={t("chrome.canvasControls", props.locale)}>
        <Button variant="ghost" size="icon-sm" data-zoom-out aria-label={t("chrome.zoomOut", props.locale)} onClick={() => props.onZoom(-1)}><LucideMinus size={16} aria-hidden="true" /></Button>
        <button type="button" class="min-w-12 px-1 text-center font-mono text-[12px] tabular-nums text-muted-foreground hover:text-foreground" onClick={props.onResetZoom} title={`${t("chrome.resetZoom", props.locale)} (0)`}>{props.zoomLabel}</button>
        <Button variant="ghost" size="icon-sm" data-zoom-in aria-label={t("chrome.zoomIn", props.locale)} onClick={() => props.onZoom(1)}><LucidePlus size={16} aria-hidden="true" /></Button>
      </div>
    </>
  );
}

function MenuButton(props: { onClick: () => void; children: string }) {
  return <button type="button" role="menuitem" tabIndex={-1} class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" onClick={props.onClick}>{props.children}</button>;
}
