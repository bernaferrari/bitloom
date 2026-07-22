/** Locale overlays for the Device→Cluster scale ladder. */
import type { LocaleId } from "./i18n";
import type { ScaleRung } from "./scaleLadder";

type RungCopy = { title: string; fantasy: string; efficiencyLabel: string };

const PT: Record<string, RungCopy> = {
  "device": {
    "title": "Dispositivo",
    "fantasy": "Abra o FET. CMOS é o mundo interior de uma porta.",
    "efficiencyLabel": "FETs · legalidade estática · τ da célula"
  },
  "gate": {
    "title": "Porta",
    "fantasy": "Tecido booleano — fios, verdade, instrumentos na placa.",
    "efficiencyLabel": "Portas · área · caminho crítico"
  },
  "block": {
    "title": "Bloco",
    "fantasy": "Fatias de ALU, FSMs, blocos de código, tiles de memória.",
    "efficiencyLabel": "Orçamento de módulo · fechamento de timing leve"
  },
  "core": {
    "title": "Núcleo",
    "fantasy": "Uma CPU viva — ciclo único e depois pipeline, caminhos multi-ISA.",
    "efficiencyLabel": "CPI · riscos · proxy de IPC (instruções/ciclo)"
  },
  "soc": {
    "title": "SoC",
    "fantasy": "Computador de bolso — barramento, MMIO, display, timers que você possui.",
    "efficiencyLabel": "Bandwidth (largura de banda) · latência"
  },
  "accelerator": {
    "title": "Acelerador",
    "fantasy": "Fatias GPU/SIMD — throughput (vazão) como placar.",
    "efficiencyLabel": "Throughput (vazão) · ocupação"
  },
  "machine": {
    "title": "Máquina",
    "fantasy": "Multi-core + hierarquia de cache como organismo composto.",
    "efficiencyLabel": "Miss (falha de cache) · interconnect (interconexão)"
  },
  "cluster": {
    "title": "Cluster",
    "fantasy": "Racks e supercomputadores — composição + joules, honestamente.",
    "efficiencyLabel": "Joule/op · escala do sistema"
  }
};

const MATURITY_PT: Record<string, string> = {
  playable: "jogável",
  partial: "parcial",
  stub: "esqueleto",
  future: "futuro",
};

export function scaleRungCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: Pick<ScaleRung, "title" | "fantasy" | "efficiencyLabel">,
): RungCopy {
  const b: RungCopy = {
    title: base.title,
    fantasy: base.fantasy,
    efficiencyLabel: base.efficiencyLabel,
  };
  if (locale !== "pt-BR" || !id) return b;
  const o = PT[id];
  if (!o) return b;
  return {
    title: o.title || b.title,
    fantasy: o.fantasy || b.fantasy,
    efficiencyLabel: o.efficiencyLabel || b.efficiencyLabel,
  };
}

export function scaleMaturityCopy(maturity: string, locale: LocaleId): string {
  if (locale !== "pt-BR") return maturity;
  return MATURITY_PT[maturity] ?? maturity;
}

/** Localized "order · title" progress chip. */
export function scaleProgressLabelCopy(
  r: Pick<ScaleRung, "id" | "order" | "title" | "fantasy" | "efficiencyLabel">,
  locale: LocaleId,
): string {
  const c = scaleRungCopy(r.id, locale, r);
  return `${r.order} · ${c.title}`;
}

export function scaleRungCoverageIds(): string[] {
  return Object.keys(PT);
}
