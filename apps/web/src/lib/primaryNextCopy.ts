/** Locale overlays for primary-next CTA label/detail (first-hour chrome). */
import type { LocaleId } from "./i18n";
import { taskCopy } from "./presentationCopy";

const PT_LABEL: Record<string, string> = {
  "Wire A to Y": "Ligue A a Y",
  "Predict Y": "Prever Y",
  "Open Quest": "Abrir Missão",
  "Open Mission": "Abrir Missão",
  "Predict first": "Preveja primeiro",
  "Build the bridge": "Monte a ponte",
  "Wire the bridge": "Conecte a ponte",
  "Test structure": "Testar estrutura",
  Advance: "Avançar",
};

const PT_DETAIL: Record<string, string> = {
  "Connect A directly to Y, then run the machine.":
    "Ligue A diretamente a Y e execute a máquina.",
  "Lock your guess before Test structure.": "Trave seu palpite antes de Testar estrutura.",
  "Mission brief is in the right rail.": "O briefing da missão está no trilho direito.",
  "Commit Y, then verify — MIT style.": "Trave Y, depois verifique — estilo MIT.",
  "Place parts or use the seed I/O.": "Coloque partes ou use a placa inicial de E/S.",
  "Connect A through the taught gate to Y.": "Conecte A à porta ensinada e depois a Y.",
  "Run the truth table under budget.": "Rode a tabela-verdade dentro do orçamento.",
  "Clear this beat, then take the next capsule.":
    "Conclua este passo, depois pegue a próxima cápsula.",
};

export function localizePrimaryNextLabel(label: string, locale: LocaleId = "en"): string {
  if (locale === "en") return taskCopy(label);
  const place = /^Place (.+)$/.exec(label);
  return taskCopy(place ? `Coloque ${place[1]}` : (PT_LABEL[label] ?? label));
}

export function localizePrimaryNextDetail(detail: string, locale: LocaleId = "en"): string {
  if (locale === "en") return taskCopy(detail);
  if (PT_DETAIL[detail]) return taskCopy(PT_DETAIL[detail]);
  // Dynamic mission-title detail from primaryNextAction
  const m = /^Check (.+) against the table\.$/.exec(detail);
  if (m) return taskCopy(`Confira ${m[1]} contra a tabela.`);
  const place = /^Place (.+) between A and Y\.$/.exec(detail);
  if (place) return taskCopy(`Coloque ${place[1]} entre A e Y.`);
  return taskCopy(detail);
}
