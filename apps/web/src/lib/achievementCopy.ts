/** Locale overlays for Steam-like achievement chrome. */
import type { LocaleId } from "./i18n";
import type { AchievementId } from "./achievements";
import { teachingCopy } from "./presentationCopy";

const PT: Record<string, { title: string; blurb: string }> = {
  first_light: {
    title: "Primeira luz",
    blurb: "Conclua a missão do inversor no Dispositivo Vivo.",
  },
  predict_prove: {
    title: "Comprometa e prove",
    blurb: "Trave uma previsão antes de concluir no Dispositivo Vivo.",
  },
  both_agree: {
    title: "Ambos devem concordar",
    blurb: "Conclua a missão AND no Dispositivo Vivo.",
  },
  half_adder: { title: "Soma e vai-um", blurb: "Conclua o meio-somador no Dispositivo Vivo." },
  code_is_structure: {
    title: "Código é estrutura",
    blurb: "Elabore código na placa no Dispositivo Vivo.",
  },
  cmos_opened: {
    title: "Abra o átomo",
    blurb: "Inspecione o interior CMOS de uma porta no Dispositivo Vivo.",
  },
  gate1_clear: {
    title: "Fundição Gate 1",
    blurb: "Derrote o chefe do Gate 1 no Dispositivo Vivo.",
  },
  factory_floor: {
    title: "Chão de fábrica",
    blurb: "Coloque uma fábrica de ensino RV32I no Dispositivo Vivo.",
  },
  debug_kit: {
    title: "Placa instrumentada",
    blurb: "Coloque um instrumento de debug no Dispositivo Vivo.",
  },
  layer_walker: {
    title: "Andarilho de camadas",
    blurb: "Troque andares espaciais no Dispositivo Vivo.",
  },
  core_runner: { title: "Roda", blurb: "Passe um mini programa RV32I no Dispositivo Vivo." },
  mux_master: { title: "Escolha a trilha", blurb: "Conclua o lab de MUX 2:1 no Dispositivo Vivo." },
  fsm_pulse: { title: "Estado vira", blurb: "Conclua a FSM toggle no Dispositivo Vivo." },
  exam_cleared: {
    title: "Exame limpo",
    blurb: "Passe o exame de retenção do Gate 1 no Dispositivo Vivo.",
  },
  ring_master: { title: "Batata quente", blurb: "Conclua o contador em anel no Dispositivo Vivo." },
  path_walker: {
    title: "Escolha seu lutador",
    blurb: "Escolha um caminho de arquitetura no Dispositivo Vivo.",
  },
  gate2_transfer: {
    title: "Transferência completa",
    blurb: "Passe o quiz de transferência de caminho Gate-2 no Dispositivo Vivo.",
  },
  adder_chain: {
    title: "Leve o vai-um",
    blurb: "Conclua a soma ripple de 2 bits no Dispositivo Vivo.",
  },
  counter_nibble: {
    title: "Clock do nibble",
    blurb: "Conclua o contador de 4 bits no Dispositivo Vivo.",
  },
  alu_muxer: {
    title: "Select de função",
    blurb: "Conclua o mux XOR/OR da ALU no Dispositivo Vivo.",
  },
  cache_sense: { title: "Tag bate", blurb: "Explique hit vs miss de cache no Dispositivo Vivo." },
  datapath_cartographer: {
    title: "Mapeie o ciclo",
    blurb: "Explique estágios de ciclo único no Dispositivo Vivo.",
  },
  branch_steerer: { title: "Desvie o PC", blurb: "Conclua o mux de Próx.-PC no Dispositivo Vivo." },
  regfile_wright: {
    title: "Arquivista",
    blurb: "Conclua o banco de regs de dois slots no Dispositivo Vivo.",
  },
  mutex_guard: {
    title: "Só one-hot",
    blurb: "Conclua o monitor SAFE one-hot no Dispositivo Vivo.",
  },
  uart_shifter: {
    title: "Andarilho de bits",
    blurb: "Conclua o shift de amostra UART no Dispositivo Vivo.",
  },
  float_sense: {
    title: "Não é só bits",
    blurb: "Explique armadilhas de comparação em float no Dispositivo Vivo.",
  },
  kmap_folder: {
    title: "Agrupe os uns",
    blurb: "Conclua a simplificação K-map no Dispositivo Vivo.",
  },
  meta_mind: {
    title: "Hábito dois-flops",
    blurb: "Explique sync de metaestabilidade no Dispositivo Vivo.",
  },
  gray_walker: { title: "Um bit por vez", blurb: "Conclua o contador Gray no Dispositivo Vivo." },
  pla_cover: { title: "Cubra os uns", blurb: "Conclua o PLA de maioria no Dispositivo Vivo." },
  shift_muxer: {
    title: "Deslize à esquerda",
    blurb: "Conclua o shift mux de 2 bits no Dispositivo Vivo.",
  },
  handshake_pro: { title: "Ready e valid", blurb: "Explique ready/valid no Dispositivo Vivo." },
  width_nibble: {
    title: "Hora do nibble",
    blurb: "Conclua ALU+add+reg de 4 bits no Dispositivo Vivo.",
  },
  width_byte: { title: "Byte na poeira", blurb: "Conclua a ALU de 8 bits no Dispositivo Vivo." },
  rv_builder: {
    title: "Artesão do core",
    blurb: "Monte o esqueleto do caminho de dados RV no Dispositivo Vivo.",
  },
  rv_explain: {
    title: "Defenda o eixo",
    blurb: "Explique o fluxo do esqueleto RV no Dispositivo Vivo.",
  },
  hazard_sense: {
    title: "Senso de glitch",
    blurb: "Conclua uma eletiva de hazard static/dinâmico no Dispositivo Vivo.",
  },
  bus_discipline: {
    title: "Disciplina de barramento",
    blurb: "Conclua eletiva tri-state ou open-drain no Dispositivo Vivo.",
  },
  mealy_timing: {
    title: "Timing de saída",
    blurb: "Conclua a eletiva Mealy vs Moore no Dispositivo Vivo.",
  },
  predict_ctrl: {
    title: "Senso de hazard de controle",
    blurb: "Conclua a eletiva de preditor de desvio no Dispositivo Vivo.",
  },
  cpi_sense: { title: "Conte as bolhas", blurb: "Relacione pausas ao CPI no Dispositivo Vivo." },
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
  return { title: teachingCopy(copy.title), blurb: teachingCopy(blurb) };
}

export function achievementCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: { title?: string | undefined; blurb?: string | undefined },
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
