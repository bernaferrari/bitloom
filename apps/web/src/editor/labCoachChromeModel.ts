import { uiText as t, type LocaleId } from "../lib/i18n";

export type LabCoachSupportTopic = "softlock" | "testStructure";

export function labCoachMoreLabel(
  expanded: boolean,
  hiddenCount: number,
  locale: LocaleId,
): string {
  if (expanded) return t("coach.less", locale);
  if (hiddenCount > 0) return t("coach.moreCount", locale).replace("{n}", String(hiddenCount));
  return t("coach.more", locale);
}

export function dispatchLabCoachSupport(topic: LabCoachSupportTopic): void {
  window.dispatchEvent(new CustomEvent("cs:open-support", { detail: { topic } }));
}
