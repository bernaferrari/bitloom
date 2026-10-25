import type { Locale } from "../../i18n";

/** Copy for the Teach and Help pages: written in English and Portuguese; other locales carry the English. */
export type DocText = Record<Locale, string>;

export const enPt = (en: string, pt: string): DocText => ({ en, pt, fr: en, hi: en, "zh-TW": en, "zh-CN": en });

export function fill(text: string, vars?: Record<string, string | number>) {
  if (!vars) return text;
  let out = text;
  for (const [name, value] of Object.entries(vars)) out = out.replaceAll(`{${name}}`, String(value));
  return out;
}
