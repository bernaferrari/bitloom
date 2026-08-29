/** Locale overlays for research tree + crystallize unlocks. */
import type { LocaleId } from "./i18n";

type NodeCopy = { title: string; blurb: string; unlocks?: string };

const RESEARCH_PT: Record<string, NodeCopy> = {
  bits: { title: "Bits", blurb: "Fios e níveis" },
  gates: { title: "Portas", blurb: "Tecido booleano" },
  arith: { title: "Aritmética", blurb: "Somadores e sum/carry" },
  fsm: { title: "FSM", blurb: "Estado e tempo" },
  "riscv-base": {
    title: "RISC-V",
    blurb: "Caminho RV32I de ciclo único",
    unlocks: "Factory RV32I",
  },
  "riscv-pipe": { title: "Pipeline", blurb: "RV32I de 5 estágios" },
  pipeline: { title: "Pipelining", blurb: "Hazards e CPI" },
  "arm-base": { title: "ARM", blurb: "Caminho estilo ARM" },
  "x86-base": { title: "x86", blurb: "Caminho x86" },
};

/** Multi-ISA research nodes (may share ids with base — prefer when blurb matches multi). */
const RESEARCH_MULTI_PT: Record<string, NodeCopy> = {
  "arm-base": {
    title: "Datapath ARM",
    blurb: "Load/store, flags/NZCV, história single-cycle classe phone.",
    unlocks: "Templates de factory ARM",
  },
  "arm-pipe": {
    title: "Pipeline ARM",
    blurb: "Estações estilo ARM de 5 estágios e labs de hazard.",
  },
  "x86-base": {
    title: "Front-end x86",
    blurb: "Decode de comprimento variável e intuição de µop — ensine CISC com honestidade.",
    unlocks: "Templates de factory x86",
  },
  "x86-pipe": {
    title: "Esboço de pipeline x86",
    blurb: "Fetch → decode → issue → exec → retire (ainda sem OoO completo).",
  },
  lc3: {
    title: "Computador LC-3",
    blurb: "ISA intro clássica — máquina completa minúscula numa folha.",
    unlocks: "Factory LC-3",
  },
  beta: {
    title: "Datapath Beta",
    blurb: "Linhagem Jade/MIT — mantenha Computation Structures vivo.",
    unlocks: "Factory Beta",
  },
};

const UNLOCK_PT: Record<string, NodeCopy> = {
  "palette-basics": { title: "Básicos", blurb: "E/S e portas na área de desenho." },
  "mission-and": { title: "Lab AND", blurb: "Decisões de duas entradas." },
  "mission-half-add": { title: "Meio-somador", blurb: "Soma e vai-um." },
  blueprints: { title: "Blueprints (plantas)", blurb: "Salve e carimbe seleções." },
};

const TRACK_PT: Record<string, string> = {
  foundations: "fundamentos",
  microarch: "microarquitetura",
  isa: "isa",
  systems: "sistemas",
  hdl: "hdl",
};

export function researchNodeCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: { title?: string; blurb?: string; unlocks?: string },
  opts?: { multi?: boolean },
): NodeCopy {
  const b: NodeCopy = {
    title: base.title ?? id ?? "",
    blurb: base.blurb ?? "",
  };
  if (base.unlocks !== undefined) b.unlocks = base.unlocks;
  if (locale !== "pt-BR" || !id) return b;
  const table = opts?.multi ? RESEARCH_MULTI_PT : RESEARCH_PT;
  // auto-detect multi by long blurb if arm/x86 multi
  let o = table[id];
  if (!opts?.multi && !o && RESEARCH_MULTI_PT[id]) o = RESEARCH_MULTI_PT[id];
  if (!o && opts?.multi) o = RESEARCH_PT[id];
  // prefer multi when base blurb looks like multi
  if (!opts?.multi && RESEARCH_MULTI_PT[id] && (base.blurb?.length ?? 0) > 40) {
    o = RESEARCH_MULTI_PT[id];
  }
  if (!o) return b;
  const next: NodeCopy = {
    title: o.title || b.title,
    blurb: o.blurb || b.blurb,
  };
  const unlocks = o.unlocks || b.unlocks;
  if (unlocks !== undefined) next.unlocks = unlocks;
  return next;
}

export function unlockCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: { title?: string; blurb?: string },
): NodeCopy {
  const b: NodeCopy = { title: base.title ?? id ?? "", blurb: base.blurb ?? "" };
  if (locale !== "pt-BR" || !id) return b;
  const o = UNLOCK_PT[id];
  if (!o) return b;
  return { title: o.title || b.title, blurb: o.blurb || b.blurb };
}

export function researchTrackCopy(track: string, locale: LocaleId): string {
  if (locale !== "pt-BR") return track;
  return TRACK_PT[track] ?? track;
}

export function researchNodeCoverageIds(): string[] {
  return [...new Set([...Object.keys(RESEARCH_PT), ...Object.keys(RESEARCH_MULTI_PT)])];
}

export function unlockCoverageIds(): string[] {
  return Object.keys(UNLOCK_PT);
}
