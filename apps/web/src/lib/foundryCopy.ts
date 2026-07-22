/** Locale overlays for MIT mastery dims + foundry domains. */
import type { LocaleId } from "./i18n";

type DimCopy = { title: string; blurb: string };
type DomainCopy = { title: string; chapter: string; blurb: string };

const DIM_PT: Record<string, DimCopy> = {
  recognize: { title: "Reconhecer", blurb: "Identifique a estrutura ou o princípio." },
  predict: { title: "Prever", blurb: "Comprometa-se com o comportamento antes da máquina rodar." },
  construct: { title: "Construir", blurb: "Monte uma implementação correta." },
  debug: { title: "Depurar", blurb: "Repare uma versão defeituosa desconhecida." },
  explain: { title: "Explicar", blurb: "Dê a razão causal ou quantitativa." },
  transfer: { title: "Transferir", blurb: "Aplique estático, atrasado ou em novo contexto." },
};

const DOMAIN_PT: Record<string, DomainCopy> = {
  "digital_abstraction": {
    "title": "Abstração digital",
    "chapter": "Portaria de tensão",
    "blurb": "Níveis válidos, margens de ruído e quando a composição é legal."
  },
  "boolean_algebra": {
    "title": "Álgebra booleana",
    "chapter": "Pátio de roteamento lógico",
    "blurb": "Tabelas verdade, identidades, formas mínimas, universalidade NAND/NOR."
  },
  "cmos": {
    "title": "Lógica CMOS",
    "chapter": "Forja CMOS",
    "blurb": "Redes complementares, funções inversoras, orçamento de transistores."
  },
  "combinational_hdl": {
    "title": "Estrutura combinacional",
    "chapter": "Compilador de planta (Blueprint)",
    "blurb": "Estrutura parametrizada, intuição área/atraso, código ↔ portas."
  },
  "sequential_timing": {
    "title": "Timing sequencial",
    "chapter": "Relojoaria",
    "blurb": "Setup/hold, contaminação, skew, período mínimo."
  },
  "fsm": {
    "title": "Máquinas de estados finitos",
    "chapter": "Distrito de controle",
    "blurb": "Estado como memória, Moore/Mealy, transições completas."
  },
  "microarchitecture": {
    "title": "Microarquitetura",
    "chapter": "Oficina de pipeline (Pipeworks)",
    "blurb": "Pipeline, riscos (hazards), CPI, preditores, commit OOO, lanes SIMD."
  },
  "memory_systems": {
    "title": "Sistemas de memória",
    "chapter": "Salão da hierarquia (Hierarchy Hall)",
    "blurb": "Caches, TLB/VM, coerência, DRAM, ECC, atômicos, prefetch."
  },
  "interconnect": {
    "title": "Interconexão e handshakes",
    "chapter": "Pátio de enlaces (Link Yard)",
    "blurb": "Ready/valid, barramentos, AXI, roteamento e créditos NoC."
  },
  "computer_org": {
    "title": "Organização de computadores",
    "chapter": "Salão da máquina (Machine Hall)",
    "blurb": "Caminho de dados (datapath), multi-ciclo vs ciclo único, exceções, DFT."
  }
}
;

export function masteryDimCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: { title?: string; blurb?: string },
): DimCopy {
  const b = { title: base.title ?? id ?? "", blurb: base.blurb ?? "" };
  if (locale !== "pt-BR" || !id) return b;
  const o = DIM_PT[id];
  if (!o) return b;
  return { title: o.title || b.title, blurb: o.blurb || b.blurb };
}

export function domainCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: { title?: string; chapter?: string; blurb?: string },
): DomainCopy {
  const b = {
    title: base.title ?? id ?? "",
    chapter: base.chapter ?? "",
    blurb: base.blurb ?? "",
  };
  if (locale !== "pt-BR" || !id) return b;
  const o = DOMAIN_PT[id];
  if (!o) return b;
  return {
    title: o.title || b.title,
    chapter: o.chapter || b.chapter,
    blurb: o.blurb || b.blurb,
  };
}

export function masteryDimCoverageIds(): string[] {
  return Object.keys(DIM_PT);
}

export function domainCoverageIds(): string[] {
  return Object.keys(DOMAIN_PT);
}
