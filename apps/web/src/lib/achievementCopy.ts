/** Locale overlays for Steam-like achievement chrome. */
import type { LocaleId } from "./i18n";
import type { AchievementId } from "./achievements";

const PT: Record<string, { title: string; blurb: string }> = {
  "first_light": { title: "Primeira luz", blurb: "Conclua a missão do inversor." },
  "predict_prove": { title: "Comprometa e prove", blurb: "Trave uma previsão antes de concluir." },
  "both_agree": { title: "Ambos devem concordar", blurb: "Conclua a missão AND." },
  "half_adder": { title: "Soma e vai-um", blurb: "Conclua o meio-somador." },
  "code_is_structure": { title: "Código é estrutura", blurb: "Elabore código na placa." },
  "cmos_opened": { title: "Abra o átomo", blurb: "Inspecione o interior CMOS de uma porta." },
  "gate1_clear": { title: "Fundição Gate 1", blurb: "Derrote o chefe do Gate 1." },
  "factory_floor": { title: "Chão de fábrica", blurb: "Coloque uma fábrica de ensino RV32I." },
  "debug_kit": { title: "Placa instrumentada", blurb: "Coloque um instrumento de debug." },
  "layer_walker": { title: "Andarilho de camadas", blurb: "Troque andares espaciais." },
  "core_runner": { title: "Roda", blurb: "Passe um mini programa RV32I." },
  "mux_master": { title: "Escolha a trilha", blurb: "Conclua o lab de MUX 2:1." },
  "fsm_pulse": { title: "Estado vira", blurb: "Conclua a FSM toggle." },
  "exam_cleared": { title: "Exame limpo", blurb: "Passe o exame de retenção do Gate 1." },
  "ring_master": { title: "Batata quente", blurb: "Conclua o contador em anel." },
  "path_walker": { title: "Escolha seu lutador", blurb: "Escolha um caminho de arquitetura." },
  "adder_chain": { title: "Leve o vai-um", blurb: "Conclua a soma ripple de 2 bits." },
  "counter_nibble": { title: "Clock do nibble", blurb: "Conclua o contador de 4 bits." },
  "alu_muxer": { title: "Select de função", blurb: "Conclua o mux XOR/OR da ALU." },
  "cache_sense": { title: "Tag bate", blurb: "Explique hit vs miss de cache." },
  "datapath_cartographer": { title: "Mapeie o ciclo", blurb: "Explique estágios de ciclo único." },
  "branch_steerer": { title: "Desvie o PC", blurb: "Conclua o mux de Próx.-PC." },
  "regfile_wright": { title: "Arquivista", blurb: "Conclua o banco de regs de dois slots." },
  "mutex_guard": { title: "Só one-hot", blurb: "Conclua o monitor SAFE one-hot." },
  "uart_shifter": { title: "Andarilho de bits", blurb: "Conclua o shift de amostra UART." },
  "float_sense": { title: "Não é só bits", blurb: "Explique armadilhas de comparação em float." },
  "kmap_folder": { title: "Agrupe os uns", blurb: "Conclua a simplificação K-map." },
  "meta_mind": { title: "Hábito dois-flops", blurb: "Explique sync de metaestabilidade." },
  "gray_walker": { title: "Um bit por vez", blurb: "Conclua o contador Gray." },
  "pla_cover": { title: "Cubra os uns", blurb: "Conclua o PLA de maioria." },
  "shift_muxer": { title: "Deslize à esquerda", blurb: "Conclua o shift mux de 2 bits." },
  "handshake_pro": { title: "Ready e valid", blurb: "Explique ready/valid." },
  "width_nibble": { title: "Hora do nibble", blurb: "Conclua ALU+add+reg de 4 bits." },
  "width_byte": { title: "Byte na poeira", blurb: "Conclua a ALU de 8 bits." },
  "rv_builder": { title: "Artesão do core", blurb: "Monte o esqueleto do caminho de dados RV." },
  "rv_explain": { title: "Defenda o eixo", blurb: "Explique o fluxo do esqueleto RV." },
  "cpi_sense": { title: "Conte as bolhas", blurb: "Relacione pausas ao CPI." },
};

function withAchievementLiving(
  copy: { title: string; blurb: string },
  locale: LocaleId,
): { title: string; blurb: string } {
  let blurb = copy.blurb || "";
  if (!blurb) return copy;
  if (locale === "pt-BR") {
    if (!/Dispositivo Vivo/i.test(blurb))
      blurb = `${blurb.replace(/[.\s]+$/, "")} · Dispositivo Vivo`;
  } else if (!/Living Device/i.test(blurb)) {
    blurb = `${blurb.replace(/[.\s]+$/, "")} · Living Device`;
  }
  return { title: copy.title, blurb };
}

export function achievementCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: { title?: string; blurb?: string },
): { title: string; blurb: string } {
  const b = { title: base.title ?? id ?? "", blurb: base.blurb ?? "" };
  if (!id) return withAchievementLiving(b, locale);
  if (locale === "pt-BR") {
    const o = PT[id];
    if (!o) return withAchievementLiving(b, locale);
    return withAchievementLiving({ title: o.title || b.title, blurb: o.blurb || b.blurb }, locale);
  }
  return withAchievementLiving(b, locale);
}

export function achievementCopyCoverageIds(): string[] {
  return Object.keys(PT);
}
