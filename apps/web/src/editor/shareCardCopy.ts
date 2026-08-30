import { uiText as t, type LocaleId } from "../lib/i18n";

export function importClassLabel(classification: string, locale: LocaleId): string {
  switch (classification) {
    case "exact":
      return t("share.classExact", locale);
    case "equivalent":
      return t("share.classEquivalent", locale);
    case "approximated":
      return t("share.classApproximated", locale);
    case "opaque_preserved":
      return t("share.classOpaque", locale);
    case "unsupported":
      return t("share.classUnsupported", locale);
    default:
      return classification;
  }
}

export function copyActionStatus(
  copied: boolean,
  idleKey: Parameters<typeof t>[0],
  locale: LocaleId,
): string {
  return copied ? t("share.copied", locale) : t(idleKey, locale);
}

export function importCircLabel(importing: boolean, locale: LocaleId): string {
  return importing ? t("share.scanning", locale) : t("share.importCirc", locale);
}

export function shareOfflineHint(override: string | undefined, locale: LocaleId): string {
  return override ?? t("share.localFirst", locale);
}

export function dispatchShareSupport(topic: "progress" | "hierarchy" | "softlock"): void {
  window.dispatchEvent(new CustomEvent("cs:open-support", { detail: { topic } }));
}
