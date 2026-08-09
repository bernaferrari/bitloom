/** Locale overlays for representation / sim mode chrome. */
import type { LocaleId } from "./i18n";

type Piece = { title: string; blurb?: string | undefined };

const REP_PT: Record<string, Piece> = {
  structured_native: {
    title: "Nativo estruturado",
    blurb: "Editável visualmente e em texto.",
  },
  imported_synthesizable: {
    title: "Importado sintetizável",
    blurb: "Hierarquia inspecionável.",
  },
  behavioral_blackbox: {
    title: "Comportamental",
    blurb: "Caixa-preta com portas.",
  },
};

const SIM_PT: Record<string, Piece> = {
  four_state: { title: "Quatro estados", blurb: "0/1/X/Z" },
  ideal_logic: { title: "Lógica ideal", blurb: "0/1 sem X/Z" },
  timed_gate: { title: "Portas temporizadas", blurb: "Atrasos de porta" },
  fast_rtl: { title: "RTL rápido", blurb: "Ciclo de clock" },
  arch_transaction: { title: "Transação arch", blurb: "Tokens de arquitetura" },
  analog_mixed: { title: "Misto analógico", blurb: "Comportamento misto" },
};

export function representationCopy(
  id: string,
  locale: LocaleId,
  base: Piece,
): Piece {
  if (locale !== "pt-BR") return base;
  const o = REP_PT[id];
  if (!o) return base;
  const piece: Piece = { title: o.title || base.title };
  const blurb = o.blurb || base.blurb;
  if (blurb !== undefined) piece.blurb = blurb;
  return piece;
}

export function simModeCopy(id: string, locale: LocaleId, base: Piece): Piece {
  if (locale !== "pt-BR") return base;
  const o = SIM_PT[id];
  if (!o) return base;
  const piece: Piece = { title: o.title || base.title };
  const blurb = o.blurb || base.blurb;
  if (blurb !== undefined) piece.blurb = blurb;
  return piece;
}
