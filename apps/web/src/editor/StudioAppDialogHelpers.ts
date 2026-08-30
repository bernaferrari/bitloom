import { uiText as t, type LocaleId } from "../lib/i18n";

export function focusAfterWireName(
  returnFocus: (HTMLElement & { isConnected: boolean }) | null | undefined,
  canvas: HTMLCanvasElement | null,
): void {
  queueMicrotask(() =>
    (returnFocus?.isConnected ? returnFocus : canvas)?.focus({ preventScroll: true }),
  );
}

export function wireNameSavedStatus(name: string, locale: LocaleId): string {
  return name
    ? t("status.namedWire", locale).replace("{name}", name)
    : t("status.wireNameCleared", locale);
}
