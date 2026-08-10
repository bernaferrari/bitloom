import { Button } from "@signal-foundry/ui";
import { Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";

type CanvasToolDockProps = {
  locale: LocaleId;
  tool: string;
  commentMode: boolean;
  timedSimulation: boolean;
  showValues: boolean;
  moreOpen: boolean;
  zoomLabel: string;
  onToolChange: (tool: "select" | "place" | "wire" | "pan") => void;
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
  ["select", "V", "dock.move", "M 7 7 H 17 V 17 H 7 Z M 12 5 V 9 M 12 15 V 19 M 5 12 H 9 M 15 12 H 19"],
  ["place", "P", "dock.place", "M 8 6 H 16 V 8 H 18 V 16 H 16 V 18 H 8 V 16 H 6 V 8 H 8 Z"],
  ["wire", "W", "dock.wire", "M 5 12 H 19 M 7 9 V 15 M 17 9 V 15"],
  ["pan", "H", "dock.hand", "M 8 11 V 8 H 10 V 11 M 10 11 V 7 H 12 V 11 M 12 11 V 7.5 H 14 V 12 M 14 12 V 9 H 16 V 14 C 16 16 14.5 17.5 12.5 17.5 H 10 C 8 17.5 7 16 7 14 V 11 H 8"],
] as const;

export function CanvasToolDock(props: CanvasToolDockProps) {
  const closeAnd = (action: () => void) => { action(); props.onMoreOpenChange(false); };
  return <><div class="cs-dock absolute bottom-5 left-1/2 z-20 -translate-x-1/2 max-[520px]:bottom-4 max-[520px]:scale-[0.92]" role="toolbar" aria-label={t("dock.tools", props.locale)}>{TOOLS.map(([id, key, titleKey, path]) => <button type="button" data-dock-tool={id} title={id === "wire" ? t("dock.wireAria", props.locale) : id === "place" ? t("dock.placeAria", props.locale) : `${t(titleKey, props.locale)} (${key})`} aria-label={id === "wire" ? t("dock.wireAria", props.locale) : id === "place" ? t("dock.placeAria", props.locale) : t(titleKey, props.locale)} aria-pressed={props.tool === id && !props.commentMode} class="cs-rail-btn" onClick={() => props.onToolChange(id)}><svg viewBox="0 0 24 24" class="size-[16px]" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d={path} /></svg></button>)}<button type="button" title={`${t("dock.comment", props.locale)} (C)`} aria-label={t("dock.comment", props.locale)} aria-pressed={props.commentMode} class="cs-rail-btn" data-dock-comment onClick={() => props.onCommentModeChange(!props.commentMode)}><svg viewBox="0 0 24 24" class="size-[16px]" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 7h12v8H9l-3 3V7z" stroke-linejoin="round" /></svg></button><div class="cs-dock-sep" aria-hidden="true" /><button type="button" data-dock-run title={t("dock.runAria", props.locale)} aria-label={t("dock.runAria", props.locale)} data-dock-run-label={t("dock.run", props.locale)} class="cs-rail-btn text-primary" onClick={props.onRun}><svg viewBox="0 0 24 24" class="size-[16px]" fill="currentColor"><path d="M9 7.5v9l8-4.5-8-4.5z" /></svg></button><button type="button" title={t("chrome.timedPath", props.locale)} aria-label={t("chrome.timedPath", props.locale)} aria-pressed={props.timedSimulation} class="cs-rail-btn" classList={{ "text-sky-300": props.timedSimulation }} data-dock-timed onClick={() => props.onTimedSimulationChange(!props.timedSimulation)}><span class="font-mono text-[12px] font-700">{props.timedSimulation ? "τ·" : "τ"}</span></button><button type="button" title={t("chrome.showValues", props.locale)} aria-label={t("chrome.showValues", props.locale)} aria-pressed={props.showValues} class="cs-rail-btn" classList={{ "text-sky-300": props.showValues }} data-show-values-toggle onClick={() => props.onShowValuesChange(!props.showValues)}><span class="font-mono text-[12px] font-700">01</span></button><button type="button" title={t("chrome.debugger", props.locale)} aria-label={t("chrome.debugger", props.locale)} class="cs-rail-btn" data-dock-debug onClick={props.onOpenDebugger}>?</button><div class="relative"><button type="button" title={t("chrome.moreTools", props.locale)} aria-label={t("chrome.moreTools", props.locale)} aria-expanded={props.moreOpen} class="cs-rail-btn" data-dock-more onClick={() => props.onMoreOpenChange(!props.moreOpen)}>+</button><Show when={props.moreOpen}><div class="cs-float absolute bottom-[calc(100%+8px)] left-1/2 z-30 min-w-[11rem] -translate-x-1/2 p-1" role="menu"><MenuButton onClick={() => closeAnd(props.onOpenParts)}>{t("chrome.partsLibrary", props.locale)}</MenuButton><MenuButton onClick={() => closeAnd(props.onOpenInspector)}>{t("rail.inspector", props.locale)}</MenuButton><MenuButton onClick={() => closeAnd(props.onToggleIconParts)}>{t("rail.toggleIconParts", props.locale)}</MenuButton><MenuButton onClick={() => closeAnd(props.onToggleGrid)}>{t("rail.toggleGrid", props.locale)}</MenuButton><MenuButton onClick={() => closeAnd(props.onFrameSelection)}>{t("rail.frameSelection", props.locale)}</MenuButton></div></Show></div></div><div class="cs-pill absolute bottom-4 right-4 z-20 flex items-center gap-0 p-1" aria-label={t("chrome.canvasControls", props.locale)}><Button variant="ghost" size="icon-sm" data-zoom-out aria-label={t("chrome.zoomOut", props.locale)} onClick={() => props.onZoom(-1)}>−</Button><button type="button" class="min-w-12 px-1 text-center font-mono text-[12px] tabular-nums text-muted-foreground hover:text-foreground" onClick={props.onResetZoom} title={`${t("chrome.resetZoom", props.locale)} (0)`}>{props.zoomLabel}</button><Button variant="ghost" size="icon-sm" data-zoom-in aria-label={t("chrome.zoomIn", props.locale)} onClick={() => props.onZoom(1)}>+</Button></div></>;
}

function MenuButton(props: { onClick: () => void; children: string }) { return <button type="button" role="menuitem" class="flex w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] hover:bg-accent" onClick={props.onClick}>{props.children}</button>; }
