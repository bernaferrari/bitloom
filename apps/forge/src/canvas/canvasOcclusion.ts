import type { ScreenBox } from "./signalLayout";

const SELECTORS = ".cs-first-pixel,.lv-card,.gm-hotbar-wrap,.gm-order,.gm-top-left,.gm-top-right,.toolbar,.obj-hud,.obj-mini,.gm-hubdock:not(.closed),.gm-bottom,.gm-inspector,.reveal-card,.cs-inspector-stack[data-pro-experiment='floating'][data-has-experiment='true']";
export function canvasControls(svg: SVGSVGElement) { return [...new Set([...svg.closest(".editor")?.querySelectorAll(SELECTORS) ?? [], ...svg.ownerDocument.querySelectorAll(".reveal-card")])]; }
export function canvasOcclusions(svg: SVGSVGElement): ScreenBox[] {
  const origin = svg.getBoundingClientRect();
  return canvasControls(svg).flatMap((element) => {
    const rect = element.getBoundingClientRect();
    return rect.width && rect.height ? [{ x: rect.left - origin.left - 6, y: rect.top - origin.top - 6, w: rect.width + 12, h: rect.height + 12 }] : [];
  });
}

export function canvasControlBox(svg: SVGSVGElement, selector: string): ScreenBox | undefined {
  const element = canvasControls(svg).find((control) => control.matches(selector));
  if (!element) return;
  const rect = element.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const origin = svg.getBoundingClientRect();
  return { x: rect.left - origin.left, y: rect.top - origin.top, w: rect.width, h: rect.height };
}

/** Observe actual overlays, including unlock cards mounted outside the editor. Ignore signal DOM updates. */
export function observeCanvasControls(svg: SVGSVGElement, changed: () => void) {
  const resize = typeof ResizeObserver === "function" ? new ResizeObserver(changed) : null;
  const attach = () => {
    resize?.disconnect();
    resize?.observe(svg);
    for (const element of canvasControls(svg)) resize?.observe(element);
  };
  const mutation = typeof MutationObserver === "function" ? new MutationObserver((records) => {
    const relevant = records.some((record) => [...record.addedNodes, ...record.removedNodes].some((element) => element instanceof Element && (element.matches(SELECTORS) || element.querySelector(SELECTORS))));
    if (!relevant) return;
    attach();
    changed();
  }) : null;
  attach();
  mutation?.observe(svg.ownerDocument.body, { childList: true, subtree: true });
  return () => { resize?.disconnect(); mutation?.disconnect(); };
}
