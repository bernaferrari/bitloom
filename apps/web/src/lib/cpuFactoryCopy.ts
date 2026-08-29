/** Locale overlays for CPU factory cards (arch panel). */
import type { LocaleId } from "./i18n";

type Piece = { title: string; blurb: string };

const PT: Record<string, Piece> = {
  "rv32i-single": {
    title: "RV32I ciclo único",
    blurb: "Folha de ensino single-cycle — fetch/decode/exec limpo.",
  },
  "rv32i-pipe5": {
    title: "RV32I pipeline 5",
    blurb: "Cinco estágios com hazards de ensino — não tape-out.",
  },
  "arm-single": {
    title: "ARM ciclo único (estilo)",
    blurb: "PC · IMem · Reg · Barrel/ALU · DMem · Writeback — história classe phone numa folha.",
  },
  "arm-pipe": {
    title: "ARM pipeline 5 (estilo)",
    blurb: "Estações IF–ID–EX–MEM–WB; preencha hazards depois.",
  },
  "x86-front": {
    title: "Front-end x86 (ensino)",
    blurb:
      "Fetch → decode de comprimento → vista de µop → RF/ALU — história CISC sem sopa de portas.",
  },
  "x86-pipe": {
    title: "Esboço pipeline x86",
    blurb: "Fetch | Decode | Rename/Issue | Exec | Retire — história moderna, ainda uma folha.",
  },
  "lc3-single": {
    title: "LC-3 ciclo único",
    blurb: "Computador completo minúsculo — ISA clássica de intro numa folha agradável.",
  },
  "beta-single": {
    title: "Beta ciclo único",
    blurb: "Datapath Beta da linhagem Jade/MIT — uma folha, blocos abertos.",
  },
};

export function cpuFactoryCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: Piece,
): Piece {
  if (locale !== "pt-BR" || !id) return base;
  const o = PT[id];
  if (!o) return base;
  return { title: o.title || base.title, blurb: o.blurb || base.blurb };
}
