/** Locale overlays for primary-next CTA label/detail (first-hour chrome). */
import type { LocaleId } from "./i18n";

const PT_LABEL: Record<string, string> = {
  "Predict Y": "Prever Y",
  "Open Quest": "Abrir Missão",
  "Open Mission": "Abrir Missão",
  "Predict first": "Preveja primeiro",
  "Build the bridge": "Monte a ponte",
  "Test structure": "Testar estrutura",
  Advance: "Avançar",
};

const PT_DETAIL: Record<string, string> = {
  "Lock your guess before Test structure.": "Trave seu palpite antes de Testar estrutura.",
  "Mission brief is in the right rail.": "O briefing da missão está no trilho direito.",
  "Commit Y, then verify — MIT style.": "Trave Y, depois verifique — estilo MIT.",
  "Place parts or use the seed I/O.": "Coloque partes ou use a placa inicial de E/S.",
  "Run the truth table under budget.": "Rode a tabela-verdade dentro do orçamento.",
  "Clear this beat, then take the next capsule.":
    "Conclua este passo, depois pegue a próxima cápsula.",
};

export function localizePrimaryNextLabel(label: string, locale: LocaleId = "en"): string {
  if (locale === "en") return label;
  return PT_LABEL[label] ?? label;
}

export function localizePrimaryNextDetail(detail: string, locale: LocaleId = "en"): string {
  if (locale === "en") return detail;
  if (PT_DETAIL[detail]) return PT_DETAIL[detail];
  // Dynamic mission-title detail from primaryNextAction
  const m = /^Check (.+) against the table\.$/.exec(detail);
  if (m) return `Confira ${m[1]} contra a tabela.`;
  return detail;
}
