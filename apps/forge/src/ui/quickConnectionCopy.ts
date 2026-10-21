import { tx, type Locale, type Text } from "../i18n";

const UNCONNECTED = {
  en: "{part} added without a wire. {reason}",
  pt: "{part} adicionado sem fio. {reason}",
  fr: "{part} ajouté sans fil. {reason}",
  hi: "{part} बिना तार के जोड़ा गया। {reason}",
  "zh-TW": "已新增 {part}，但尚未接線。{reason}",
  "zh-CN": "已添加 {part}，但尚未接线。{reason}",
} satisfies Text;

export function quickConnectionWarning(locale: Locale, part: string, reason: string) {
  return tx(UNCONNECTED, locale).replace("{part}", part).replace("{reason}", reason);
}
