import { t, type LocaleId } from "../lib/i18n";
import { localizeCoachFace } from "../lib/coachFaceCopy";
import { LAB_COACH_DOMAIN_LABEL } from "../lib/labCoachPolicy";

/** MIT coach prose stays on Living Device fabric without rewriting coachFace keys. */
export function faceLiving(s: string, locale: LocaleId): string {
  const b = localizeCoachFace(s, locale);
  if (/Living Device|Dispositivo Vivo/i.test(b)) return b;
  return locale === "pt-BR" ? `${b} · Dispositivo Vivo` : `${b} · Living Device`;
}

export function domainLabel(dom: string, locale: LocaleId): string {
  const key = `coach.domain.${dom}` as Parameters<typeof t>[0];
  const out = t(key, locale);
  return out === key ? ((LAB_COACH_DOMAIN_LABEL as Record<string, string>)[dom] ?? dom) : out;
}

export function tabLabel(id: string, fallback: string, locale: LocaleId): string {
  const key = `coach.tab.${id}` as Parameters<typeof t>[0];
  const out = t(key, locale);
  return out === key ? fallback : out;
}
