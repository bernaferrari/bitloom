/** Locale overlays for MIT mastery dims + foundry domains. */
import type { LocaleId } from "./i18n";

type DimCopy = { title: string; blurb: string };
type DomainCopy = { title: string; chapter: string; blurb: string };

const DIM_EN: Record<string, DimCopy> = {
  recognize: {
    title: "Recognize",
    blurb: "Identify the structure or principle on Living Device fabric.",
  },
  predict: { title: "Predict", blurb: "Commit to behavior before Living Device runs." },
  construct: {
    title: "Construct",
    blurb: "Build a correct implementation Living Device can light.",
  },
  debug: { title: "Debug", blurb: "Repair a broken unknown — Why on Living Device nets." },
  explain: { title: "Explain", blurb: "Give the causal or quantitative reason on Living Device." },
  transfer: {
    title: "Transfer",
    blurb: "Apply static, delayed, or new context — Living Device still the honesty check after.",
  },
};

const DIM_PT: Record<string, DimCopy> = {
  recognize: {
    title: "Reconhecer",
    blurb: "Identifique a estrutura ou o princípio no tecido do Dispositivo Vivo.",
  },
  predict: {
    title: "Prever",
    blurb: "Comprometa-se com o comportamento antes do Dispositivo Vivo rodar.",
  },
  construct: {
    title: "Construir",
    blurb: "Monte uma implementação correta que o Dispositivo Vivo possa acender.",
  },
  debug: {
    title: "Depurar",
    blurb: "Repare uma versão defeituosa desconhecida — Por quê nos nets do Dispositivo Vivo.",
  },
  explain: { title: "Explicar", blurb: "Dê a razão causal ou quantitativa no Dispositivo Vivo." },
  transfer: {
    title: "Transferir",
    blurb:
      "Aplique estático, atrasado ou em novo contexto — o Dispositivo Vivo ainda é a checagem honesta depois.",
  },
};

const DOMAIN_PT: Record<string, DomainCopy> = {
  digital_abstraction: {
    title: "Abstração digital",
    chapter: "Portaria de tensão",
    blurb:
      "Níveis válidos, margens de ruído e quando a composição é legal — depois o Dispositivo Vivo impõe ao vivo.",
  },
  boolean_algebra: {
    title: "Álgebra booleana",
    chapter: "Pátio de roteamento lógico",
    blurb:
      "Tabelas verdade, identidades, formas mínimas, universalidade NAND/NOR no Dispositivo Vivo.",
  },
  cmos: {
    title: "Lógica CMOS",
    chapter: "Forja CMOS",
    blurb:
      "Redes complementares, funções inversoras, orçamento de transistores sob o Dispositivo Vivo.",
  },
  combinational_hdl: {
    title: "Estrutura combinacional",
    chapter: "Compilador de planta (Blueprint)",
    blurb:
      "Estrutura parametrizada, intuição área/atraso, código ↔ portas — Make Chip no Dispositivo Vivo.",
  },
  sequential_timing: {
    title: "Timing sequencial",
    chapter: "Relojoaria",
    blurb: "Setup/hold, contaminação, skew, período mínimo — bordas no Dispositivo Vivo.",
  },
  fsm: {
    title: "Máquinas de estados finitos",
    chapter: "Distrito de controle",
    blurb: "Estado como memória, Moore/Mealy, transições completas no Dispositivo Vivo.",
  },
  microarchitecture: {
    title: "Microarquitetura",
    chapter: "Oficina de pipeline (Pipeworks)",
    blurb: "Pipeline, riscos (hazards), CPI, preditores — o Dispositivo Vivo ainda paga pausas.",
  },
  memory_systems: {
    title: "Sistemas de memória",
    chapter: "Salão da hierarquia (Hierarchy Hall)",
    blurb: "Caches, TLB/VM, coerência, DRAM — hit/miss no Dispositivo Vivo.",
  },
  interconnect: {
    title: "Interconexão e handshakes",
    chapter: "Pátio de enlaces (Link Yard)",
    blurb: "Ready/valid, barramentos, AXI — handshakes no Dispositivo Vivo.",
  },
  computer_org: {
    title: "Organização de computadores",
    chapter: "Salão da máquina (Machine Hall)",
    blurb: "Caminho de dados (datapath), multi-ciclo vs ciclo único — eixo no Dispositivo Vivo.",
  },
};

const DOMAIN_EN: Record<string, Partial<DomainCopy>> = {
  digital_abstraction: {
    blurb: "Valid levels, noise margins, legal composition — then Living Device enforces live.",
  },
  boolean_algebra: {
    blurb: "Truth tables, identities, minimal forms, NAND/NOR universality on Living Device.",
  },
  cmos: {
    blurb: "Complementary networks, inverting functions, transistor budget under Living Device.",
  },
  combinational_hdl: {
    blurb:
      "Parameterized structure, area/delay intuition, code ↔ gates — Make Chip on Living Device.",
  },
  sequential_timing: {
    blurb: "Setup/hold, contamination, skew, min period — edges on Living Device.",
  },
  fsm: { blurb: "State as memory, Moore/Mealy, complete transitions on Living Device." },
  microarchitecture: {
    blurb: "Pipeline, hazards, CPI, predictors — Living Device still pays stalls.",
  },
  memory_systems: { blurb: "Caches, TLB/VM, coherence, DRAM — hit/miss on Living Device." },
  interconnect: { blurb: "Ready/valid, buses, AXI — handshakes on Living Device." },
  computer_org: { blurb: "Datapath, multi-cycle vs single-cycle — spine on Living Device." },
};

export function masteryDimCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: { title?: string; blurb?: string },
): DimCopy {
  const b = { title: base.title ?? id ?? "", blurb: base.blurb ?? "" };
  if (!id) return b;
  if (locale === "pt-BR") {
    const o = DIM_PT[id];
    if (!o) return b;
    return { title: o.title || b.title, blurb: o.blurb || b.blurb };
  }
  const en = DIM_EN[id];
  if (!en) return b;
  return { title: en.title || b.title, blurb: en.blurb || b.blurb };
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
  if (!id) return b;
  if (locale === "pt-BR") {
    const o = DOMAIN_PT[id];
    if (!o) return b;
    return {
      title: o.title || b.title,
      chapter: o.chapter || b.chapter,
      blurb: o.blurb || b.blurb,
    };
  }
  const en = DOMAIN_EN[id];
  if (!en) {
    if (b.blurb && !/Living Device/i.test(b.blurb)) {
      return { ...b, blurb: `${b.blurb.replace(/[.\s]+$/, "")} · Living Device` };
    }
    return b;
  }
  return {
    title: b.title,
    chapter: b.chapter,
    blurb: en.blurb || b.blurb,
  };
}

export function masteryDimCoverageIds(): string[] {
  return Object.keys(DIM_PT);
}

export function domainCoverageIds(): string[] {
  return Object.keys(DOMAIN_PT);
}
