/** Locale overlays for pocket-computer ownership ladder. */
import type { LocaleId } from "./i18n";

export type OwnershipLabel = { title: string; blurb: string };

const STATE_PT: Record<string, OwnershipLabel> = {
  "borrowed": { title: "Emprestado", blurb: "Implementação de referência confiável." },
  "observed": { title: "Observado", blurb: "Você viu o comportamento representativo." },
  "understood": { title: "Compreendido", blurb: "Você prevê os casos importantes." },
  "repaired": { title: "Reparado", blurb: "Você consertou um defeito desconhecido." },
  "authored": { title: "Autoria", blurb: "Você construiu uma implementação." },
  "proven": { title: "Provado", blurb: "Testes e propriedades se sustentam." },
  "optimized": { title: "Otimizado", blurb: "Atende um alvo de restrição escolhido." },
};

const MODULE_PT: Record<string, OwnershipLabel> = {
  "alu_bit": { title: "Fatia de ALU 1 bit", blurb: "Soma e carry/vai-um — começa a aritmética." },
  "cache": { title: "Cache", blurb: "Armazém local para fluxos de memória." },
  "cpu_core": { title: "Processador", blurb: "Controle por instruções do mundo de bolso." },
  "display_ctrl": { title: "Controlador de display", blurb: "Luzes e contratos simples de pixel." },
  "input_ctrl": { title: "Controlador de entrada", blurb: "Botões e níveis digitais para a máquina." },
  "logic_fabric": { title: "Tecido lógico", blurb: "Estrutura booleana reutilizável e blocos de código." },
  "mmu": { title: "MMU", blurb: "Endereços virtuais, armazenamento real." },
  "timer": { title: "Timer", blurb: "Base de tempo para animações e prazos." },
};

export function moduleStateCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: { title?: string; blurb?: string },
): OwnershipLabel {
  const b = { title: base.title ?? id ?? "", blurb: base.blurb ?? "" };
  if (locale !== "pt-BR" || !id) return b;
  const o = STATE_PT[id];
  return o ? { title: o.title || b.title, blurb: o.blurb || b.blurb } : b;
}

export function pocketModuleCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: { title?: string; blurb?: string },
): OwnershipLabel {
  const b = { title: base.title ?? id ?? "", blurb: base.blurb ?? "" };
  if (locale !== "pt-BR" || !id) return b;
  const o = MODULE_PT[id];
  return o ? { title: o.title || b.title, blurb: o.blurb || b.blurb } : b;
}

export function ownershipStateCoverageIds(): string[] {
  return Object.keys(STATE_PT);
}

export function pocketModuleCoverageIds(): string[] {
  return Object.keys(MODULE_PT);
}
