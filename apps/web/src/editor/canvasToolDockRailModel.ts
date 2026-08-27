import type { LocaleId } from "../lib/i18n";
import { t } from "../lib/i18n";

export type CanvasDockTool = "select" | "place" | "wire" | "pan";

export function dockToolLabel(locale: LocaleId, id: CanvasDockTool, titleKey: string): string {
  if (id === "wire") return t("dock.wireAria", locale);
  if (id === "place") return t("dock.placeAria", locale);
  return t(titleKey as Parameters<typeof t>[0], locale);
}

export function dockToolTitle(label: string, key: string): string {
  return `${label} (${key})`;
}

export function dockToolPressed(
  current: string,
  id: CanvasDockTool,
  commentMode: boolean,
): boolean {
  return current === id && !commentMode;
}

export function dockTimedClass(on: boolean): { "text-sky-300": boolean } {
  return { "text-sky-300": on };
}

const dockToolChipKeys: Record<CanvasDockTool, Parameters<typeof t>[0]> = {
  select: "dock.move",
  place: "dock.place",
  wire: "dock.wire",
  pan: "dock.hand",
};

/** Short localized label for the narrow-viewport chip presentation (plan 004). */
export function dockToolChipLabel(locale: LocaleId, id: CanvasDockTool): string {
  return t(dockToolChipKeys[id], locale);
}

export function moreMenuId(): "canvas-tool-dock-more-menu" {
  return "canvas-tool-dock-more-menu";
}
