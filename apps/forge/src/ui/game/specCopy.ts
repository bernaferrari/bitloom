import type { Locale } from "../../i18n";

/**
 * Copy for the puzzle spec panel, the result strip, the tool strip and the cost readout.
 * English and Portuguese written; the other languages show English for now.
 */
type Translations = readonly [string, string, string, string, string, string];
const en6 = (en: string, pt: string): Translations => [en, pt, en, en, en, en];

const copy = {
  spec: en6("Spec", "Spec"),
  par: en6("par", "par"),
  solved: en6("Solved", "Resolvido"),
  atPar: en6("at par", "no par"),
  underPar: en6("under par", "abaixo do par"),
  overPar: en6("over par", "acima do par"),
  improve: en6("Improve", "Melhorar"),
  improveTip: en6("Keep this board and look for fewer gates or less delay", "Mantenha esta placa e busque menos portas ou menos atraso"),
  showSpec: en6("Show spec", "Mostrar spec"),
  hideSpec: en6("Hide spec", "Ocultar spec"),
  rows: en6("{n}/{total} rows", "{n}/{total} linhas"),
  cost: en6("Cost of this board: gates, slowest path, area", "Custo desta placa: portas, caminho mais lento, área"),
  tryRow: en6("Put row {n} on the switches", "Colocar a linha {n} nas chaves"),
  chooseRow: [
    "Choose a row to test it on the circuit.",
    "Escolha uma linha para testar no circuito.",
    "Choisissez une ligne à tester sur le circuit.",
    "सर्किट पर जाँचने के लिए एक पंक्ति चुनें।",
    "選擇一列來測試電路。",
    "选择一行来测试电路。",
  ],
  compareRow: [
    "{out}={got} (expected {expected})",
    "{out}={got} (esperado {expected})",
    "{out}={got} (valeur attendue {expected})",
    "{out}={got} (अपेक्षित {expected})",
    "{out}={got}（預期 {expected}）",
    "{out}={got}（预期 {expected}）",
  ],
  expected: en6("expected", "esperado"),
  tools: en6("Tools", "Ferramentas"),
} satisfies Record<string, Translations>;

const locales: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];
export type SpecKey = keyof typeof copy;

export function specText(locale: Locale, key: SpecKey, vars?: Record<string, string | number>) {
  let text = copy[key][Math.max(0, locales.indexOf(locale))]!;
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
  return text;
}

export const SPEC_COPY_KEYS = Object.keys(copy) as SpecKey[];
