import { uiText as t, type LocaleId } from "../lib/i18n";

type I18nKey = Parameters<typeof t>[0];

export function beatThemeBit(theme: string | null | undefined): string {
  return theme ? ` · ${theme}` : "";
}

export function formatBeatTemplate(
  template: string,
  beat: number,
  beats: number | string | null | undefined,
  theme: string | null | undefined,
): string {
  return template
    .replace("{beat}", String(beat))
    .replace("{beats}", String(beats ?? ""))
    .replace("{theme}", beatThemeBit(theme));
}

export function spineChromeTitle(full: boolean, locale: LocaleId): string {
  return full ? t("rail.curriculumSpine", locale) : t("rail.certPath", locale);
}

export function spineChromeToggle(full: boolean, locale: LocaleId): string {
  return full ? t("rail.less", locale) : t("rail.details", locale);
}

export function trackKindLabel(kind: string | undefined, locale: LocaleId): string {
  if (kind === "run") return t("track.run", locale);
  if (kind === "explain") return t("track.explain", locale);
  return t("track.build", locale);
}

export function nextLabHintTip(kind: string | undefined, locale: LocaleId): string {
  if (kind === "explain") return t("spine.nextExplainTip", locale);
  if (kind === "run") return t("spine.nextRunTip", locale);
  return t("spine.nextBuildTip", locale);
}

export function requiredChipTitle(
  item: { beat: number | null; beats: number | null; beatTheme: string | null },
  requiredBeatTemplate: string,
  stillRequiredLabel: string,
): string {
  if (item.beat == null) return stillRequiredLabel;
  return formatBeatTemplate(requiredBeatTemplate, item.beat, item.beats, item.beatTheme);
}

export function allStagesClearBlurb(locale: LocaleId): string {
  return t("rail.allStagesClear", locale);
}

export function stageCoachCopy(
  meta: { titleKey: I18nKey; bodyKey: I18nKey },
  locale: LocaleId,
): { title: string; body: string } {
  return { title: t(meta.titleKey, locale), body: t(meta.bodyKey, locale) };
}
