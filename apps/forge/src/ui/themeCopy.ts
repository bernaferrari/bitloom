import type { Locale } from "../i18n";
import type { ThemeChoice } from "../state/theme";

/* The theme switch: a plain word for each choice; the style names stay in the tooltip. */
const COPY = {
  theme: { en: "Theme", pt: "Tema", fr: "Thème", hi: "थीम", "zh-TW": "主題", "zh-CN": "主题" },
  light: { en: "Light", pt: "Claro", fr: "Clair", hi: "हल्का", "zh-TW": "淺色", "zh-CN": "浅色" },
  dark: { en: "Dark", pt: "Escuro", fr: "Sombre", hi: "गहरा", "zh-TW": "深色", "zh-CN": "深色" },
  system: { en: "Match system", pt: "Seguir o sistema", fr: "Suivre le système", hi: "सिस्टम जैसा", "zh-TW": "跟隨系統", "zh-CN": "跟随系统" },
  systemShort: { en: "System", pt: "Sistema", fr: "Système", hi: "सिस्टम", "zh-TW": "系統", "zh-CN": "系统" },
  lightHint: { en: "Precision: light paper", pt: "Precisão: papel claro", fr: "Précision : papier clair", hi: "Precision: light paper", "zh-TW": "Precision：淺色紙面", "zh-CN": "Precision：浅色纸面" },
  darkHint: { en: "Night bench: dark navy", pt: "Bancada noturna: azul-marinho escuro", fr: "Établi de nuit : bleu nuit", hi: "Night bench: dark navy", "zh-TW": "Night bench：深藍", "zh-CN": "Night bench：深蓝" },
  systemHint: { en: "Follows your device's light or dark setting", pt: "Acompanha o modo claro ou escuro do aparelho", fr: "Suit le réglage clair ou sombre de l'appareil", hi: "Follows your device's light or dark setting", "zh-TW": "依裝置的淺色或深色設定", "zh-CN": "按设备的浅色或深色设置" },
} satisfies Record<string, Record<Locale, string>>;

export type ThemeKey = keyof typeof COPY;

export function themeText(locale: Locale, key: ThemeKey): string {
  return COPY[key][locale] ?? COPY[key].en;
}

export const choiceLabel = (locale: Locale, choice: ThemeChoice) => themeText(locale, choice);
export const choiceHint = (locale: Locale, choice: ThemeChoice) => themeText(locale, `${choice}Hint`);
