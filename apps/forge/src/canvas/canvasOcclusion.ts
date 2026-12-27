import type { ScreenBox } from "./signalLayout";

const SELECTORS = "[data-computer-summary],[data-duo-nav],[data-scope],[data-machine-popup],[data-lesson-zoom],.cs-share-goal,.cs-first-pixel,.lv-card,.gm-hotbar-wrap,.gm-order,.gm-top-left,.gm-top-right,.toolbar,.cs-3d-construction-dock,.cs-camera-dock,.cs-chrome-panel,.obj-hud,.obj-mini,.gm-hubdock:not(.closed),.gm-bottom,.gm-inspector,.reveal-card,.cs-inspector-stack[data-pro-experiment='floating'][data-has-experiment='true'],.cs-pro-workspace-panels[data-open='true'],.cs-placement-actions,.cs-project-options-panel,.cs-signal-detail-panel,.cs-wire-preview";
export function canvasControls(host: Element) { return [...new Set([...host.closest(".editor")?.querySelectorAll(SELECTORS) ?? [], ...host.ownerDocument.querySelectorAll(".reveal-card")])]; }
export function canvasOcclusions(host: Element): ScreenBox[] {
  const origin = host.getBoundingClientRect();
  return canvasControls(host).flatMap((element) => {
    const rect = element.getBoundingClientRect();
    return rect.width && rect.height ? [{ x: rect.left - origin.left - 6, y: rect.top - origin.top - 6, w: rect.width + 12, h: rect.height + 12 }] : [];
  });
}

export function canvasControlBox(host: Element, selector: string): ScreenBox | undefined {
  const element = canvasControls(host).find((control) => control.matches(selector));
  if (!element) return;
  const rect = element.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const origin = host.getBoundingClientRect();
  return { x: rect.left - origin.left, y: rect.top - origin.top, w: rect.width, h: rect.height };
}

/** Observe actual overlays, including unlock cards mounted outside the editor. Ignore signal DOM updates. */
export function observeCanvasControls(host: Element, changed: () => void) {
  const resize = typeof ResizeObserver === "function" ? new ResizeObserver(changed) : null;
  const attach = () => {
    resize?.disconnect();
    resize?.observe(host);
    for (const element of canvasControls(host)) resize?.observe(element);
  };
  const mutation = typeof MutationObserver === "function" ? new MutationObserver((records) => {
    const relevant = records.some((record) => record.type === "attributes"
      ? record.target instanceof Element && record.target.matches(".cs-pro-workspace-panels")
      : [...record.addedNodes, ...record.removedNodes].some((element) => element instanceof Element && (element.matches(SELECTORS) || element.querySelector(SELECTORS))));
    if (!relevant) return;
    attach();
    changed();
  }) : null;
  attach();
  mutation?.observe(host.ownerDocument.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-open", "data-panel-placement"] });
  return () => { resize?.disconnect(); mutation?.disconnect(); };
}
