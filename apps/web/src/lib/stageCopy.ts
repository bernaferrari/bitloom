/** Locale overlays for post-cert curriculum stage spine. */
import type { LocaleId } from "./i18n";
import type { CurriculumStage } from "./curriculumStages";

type StageCopy = { title: string; blurb: string; narrative: string };

const PT: Record<string, StageCopy> = {
  "boolean": {"title": "Oficina booleana", "blurb": "Mux, SOP/PLA, K-map, shifts — pensamento combinacional limpo. Make Chip quando o recorte for reutilizável.", "narrative": "Lab 1 — Do select à cobertura: monte um mux de ALU (XOR/OR), simplifique com K-map, implemente maioria como PLA/SOP, depois um shift com mux. Uma história: controle uma função, comprima a lógica, depois desvie bits."},
  "sequential": {"title": "Sequencial e timing", "blurb": "Estado, bordas, contadores, amostra UART, contratos de timing. O Dispositivo Vivo ainda mostra clocks e lâmpadas.", "narrative": "Lab 2 — Tempo vira estado: registradores, detectores de borda, contadores e UART sample. O clock não é decoração — é o contrato."},
  "width": {"title": "Caminho de dados N-bit", "blurb": "As mesmas ideias em 4 e 8 bits — carimbe fatias Make Chip, não mágica nova.", "narrative": "Lab 3 — Largura é parâmetro: ALU e somadores em nibble/byte. Carimbe fatias Make Chip — mesmas leis, mais fios."},
  "structure": {"title": "Estrutura de processador", "blurb": "Mapa de ciclo único, mux de PC, banco de regs, handshakes, intuição de cache. Sele blocos sob demanda do Dispositivo Vivo.", "narrative": "Lab 4 — Nomeie o ciclo: IF/ID/EX/MEM/WB, próx.-PC, banco de regs e contratos ready/valid antes do pipeline."},
  "rv32i_build": {"title": "Monte fatia RV32I", "blurb": "Monte um caminho de dados RV de ciclo único na placa — não só rode o Lab central. Mesmo tecido do Dispositivo Vivo.", "narrative": "Lab 5 — Eixo vivo no Dispositivo Vivo: PC→IMEM→RF→ALU→DMEM→WB na área de desenho, depois prove com Lab central Soma 1..3."},
  "pipeline": {"title": "Pipeline e sistemas", "blurb": "Riscos, CPI e o que vem depois de um core de ciclo único funcionando. A pressão de fábrica ainda premia chips limpos.", "narrative": "Lab 6 — Custo da velocidade: load-use, encaminhamento, bolhas e CPI. Defenda o caminho completo — pressão de fábrica ainda premia chips limpos."},
  "foundations": {"title": "Fundamentos", "blurb": "Cert Gate-1 — Boolean, CMOS, timing e o primeiro run do Lab central. Dispositivo Vivo acende desde a primeira luz.", "narrative": "Certificação — da primeira luz ao Lab central. Preveja, monte, prove."},
};

export function stageCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: Pick<CurriculumStage, "title" | "blurb" | "narrative">,
): StageCopy {
  const b: StageCopy = {
    title: base.title,
    blurb: base.blurb,
    narrative: base.narrative,
  };
  if (locale !== "pt-BR" || !id) return b;
  const o = PT[id];
  if (!o) return b;
  return {
    title: o.title || b.title,
    blurb: o.blurb || b.blurb,
    narrative: o.narrative || b.narrative,
  };
}

export function stageCopyCoverageIds(): string[] {
  return Object.keys(PT);
}
