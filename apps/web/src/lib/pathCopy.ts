/** Locale overlays for architecture path + difficulty chrome. */
import type { LocaleId } from "./i18n";
import type { ArchitecturePathId, PathDifficulty } from "./campaignPaths";
import { teachingCopy } from "./presentationCopy";

type PathCopy = { title: string; short?: string; blurb: string };

function presentPathCopy(copy: PathCopy): PathCopy {
  return {
    title: teachingCopy(copy.title),
    blurb: teachingCopy(copy.blurb),
    ...(copy.short === undefined ? {} : { short: teachingCopy(copy.short) }),
  };
}

const PATH_PT: Record<string, PathCopy> = {
  logic_only: {
    title: "Ofício lógico",
    short: "Portas",
    blurb:
      "Fique em Booleano + HDL sem se comprometer com uma ISA de CPU ainda. Dispositivo Vivo + Make Chip ainda escalam.",
  },
  riscv: {
    title: "Caminho RISC-V",
    short: "RV32I",
    blurb:
      "ISA aberta; caminho estilo MIT 6.1910. Ciclo único limpo → história de pipeline. A demanda do Dispositivo Vivo ainda força selos limpos no datapath.",
  },
  lc3: {
    title: "Caminho LC-3",
    short: "LC-3",
    blurb:
      "Computador completo minúsculo — história de arquitetura mais gentil após a cert. Mesmo tecido do Dispositivo Vivo.",
  },
  arm: {
    title: "Caminho ARM",
    short: "ARM",
    blurb:
      "Modelo mental classe phone: load/store, flags/NZCV, A64 depois. Mesma fábrica Make Chip sob demanda crescente no Dispositivo Vivo.",
  },
  beta: {
    title: "Caminho Beta",
    short: "Beta",
    blurb:
      "Beta histórico MIT/Jade — mantenha a linhagem viva como skin de lab. Loop de fábrica inalterado no Dispositivo Vivo.",
  },
  x86: {
    title: "Caminho x86",
    short: "x86",
    blurb:
      "Visão CISC de ensino: decode de comprimento variável, micro-ops, legado + moderno. O Dispositivo Vivo ainda escala a máquina.",
  },
};

const DIFF_PT: Record<string, PathCopy> = {
  gentle: {
    title: "Suave",
    blurb:
      "Mais dicas, esqueletos vivos ligados, sem pressão cronometrada. A demanda do Dispositivo Vivo ainda ensina crescimento.",
  },
  standard: {
    title: "Padrão",
    blurb:
      "Ritmo de oficina equilibrado — prever, montar, certificar; Make Chip quando o recorte se sustenta no Dispositivo Vivo.",
  },
  hardline: {
    title: "Linha dura",
    blurb:
      "Esqueleto primeiro, dicas mais finas, tabelas-verdade mais rígidas. O seletor de demanda ainda expõe gargalos no Dispositivo Vivo.",
  },
};

function withPathLivingBlurb(blurb: string, locale: LocaleId): string {
  if (!blurb) return blurb;
  if (locale === "pt-BR") {
    if (/Dispositivo Vivo/i.test(blurb)) return blurb;
    return /[.!?]$/.test(blurb.trim())
      ? `${blurb.trim().replace(/[.!?]\s*$/, "")} no Dispositivo Vivo.`
      : `${blurb} · Dispositivo Vivo`;
  }
  if (/Living Device/i.test(blurb)) return blurb;
  return /[.!?]$/.test(blurb.trim())
    ? `${blurb.trim().replace(/[.!]\s*$/, "")} on Living Device.`
    : `${blurb} · Living Device`;
}

export function pathCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: { title?: string; short?: string; blurb?: string },
): PathCopy {
  const b: PathCopy = {
    title: base.title ?? id ?? "",
    blurb: withPathLivingBlurb(base.blurb ?? "", locale),
  };
  if (base.short !== undefined) b.short = base.short;
  if (locale !== "pt-BR" || !id) return presentPathCopy(b);
  const o = PATH_PT[id];
  if (!o) return presentPathCopy(b);
  const next: PathCopy = {
    title: o.title || b.title,
    blurb: withPathLivingBlurb(o.blurb || base.blurb || "", locale),
  };
  const short = o.short || b.short;
  if (short !== undefined) next.short = short;
  return presentPathCopy(next);
}

/** Topic chip labels on path cards. */
const TOPIC_PT: Record<string, string> = {
  "code blocks": "blocos de código",
  "static transfer": "transferência estática",
  minimize: "minimizar",
  "RV32I base": "base RV32I",
  "fetch/decode/exec": "fetch/decode/exec",
  "pipeline hazards": "riscos de pipeline",
  "CSR later": "CSR depois",
  "register file": "banco de regs",
  "load/store": "load/store",
  "flags/NZCV": "flags/NZCV",
  "exception levels later": "níveis de exceção depois",
  "decode complexity": "complexidade de decode",
  "µop view": "visão de µop",
  flags: "flags",
  "mem operand forms": "formas de operando mem",
  TRAPS: "TRAPS",
  "PC-relative": "PC-relativo",
  "simple datapath": "datapath simples",
  "Beta datapath": "datapath Beta",
  "cache labs later": "labs de cache depois",
};

export function pathTopicCopy(topic: string, locale: LocaleId): string {
  if (locale !== "pt-BR" || !topic) return topic;
  return TOPIC_PT[topic] ?? topic;
}

export function pathTopicCoverage(): string[] {
  return Object.keys(TOPIC_PT);
}

export function difficultyCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: { title?: string; blurb?: string },
): PathCopy {
  const b: PathCopy = {
    title: base.title ?? id ?? "",
    blurb: withPathLivingBlurb(base.blurb ?? "", locale),
  };
  if (locale !== "pt-BR" || !id) return presentPathCopy(b);
  const o = DIFF_PT[id];
  if (!o) return presentPathCopy(b);
  return presentPathCopy({
    title: o.title || b.title,
    blurb: withPathLivingBlurb(o.blurb || base.blurb || "", locale),
  });
}

export function pathCopyCoverageIds(): string[] {
  return Object.keys(PATH_PT);
}

export function difficultyCopyCoverageIds(): string[] {
  return Object.keys(DIFF_PT);
}
