import type { Locale } from "../i18n";

type Translations = readonly [string, string, string, string, string, string];
const copy = {
  title: ["Crossings", "Cruzamentos", "Croisements", "तारों के क्रॉसिंग", "交叉處", "交叉处"],
  separate: [
    "Crossings keep these signals separate.",
    "Os cruzamentos mantêm estes sinais separados.",
    "Les croisements gardent ces signaux séparés.",
    "क्रॉसिंग पर ये सिग्नल अलग रहते हैं।",
    "這些訊號在交叉處保持分離。",
    "这些信号在交叉处保持分离。",
  ],
  inspect: [
    "Inspect crossings ({n})",
    "Inspecionar cruzamentos ({n})",
    "Examiner les croisements ({n})",
    "क्रॉसिंग देखें ({n})",
    "檢查交叉處（{n}）",
    "检查交叉处（{n}）",
  ],
  over: [
    "Passes over {name}",
    "Passa por cima de {name}",
    "Passe au-dessus de {name}",
    "{name} के ऊपर से जाता है",
    "從 {name} 上方通過",
    "从 {name} 上方通过",
  ],
  under: [
    "Passes under {name}",
    "Passa por baixo de {name}",
    "Passe sous {name}",
    "{name} के नीचे से जाता है",
    "從 {name} 下方通過",
    "从 {name} 下方通过",
  ],
} satisfies Record<string, Translations>;
const locales: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];

export function wireCrossingText(locale: Locale, key: keyof typeof copy, vars?: Record<string, string | number>) {
  let text = copy[key][locales.indexOf(locale)]!;
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
  return text;
}
