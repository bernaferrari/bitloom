/** Locale overlays for Gate-1 atomic skills (prereq + mastery). */
import type { LocaleId } from "./i18n";

type SkillCopy = { title: string; blurb: string };

const PT: Record<string, SkillCopy> = {
  "g1.abs.valid_levels": {
    "title": "Alto / baixo / inválido",
    "blurb": "Classifique tensões contra limiares no Dispositivo Vivo."
  },
  "g1.abs.compose": {
    "title": "Composição de módulos",
    "blurb": "Decida se duas interfaces podem conectar com segurança no Dispositivo Vivo."
  },
  "g1.bool.truth": {
    "title": "Tabelas verdade",
    "blurb": "Monte e leia tabelas verdade completas no Dispositivo Vivo."
  },
  "g1.bool.not": {
    "title": "Inversor",
    "blurb": "Y = NOT A no esquemático e no raciocínio no Dispositivo Vivo."
  },
  "g1.bool.and_or": {
    "title": "AND / OR",
    "blurb": "Decisões de duas entradas e formas duais no Dispositivo Vivo."
  },
  "g1.bool.xor_arith": {
    "title": "XOR e meio-somador",
    "blurb": "Átomo soma/vai-um da aritmética no Dispositivo Vivo."
  },
  "g1.bool.minimize": {
    "title": "Reescrita algébrica",
    "blurb": "Reescreva e minimize com identidades booleanas no Dispositivo Vivo."
  },
  "g1.cmos.inv": {
    "title": "Inversor CMOS",
    "blurb": "Rede CMOS complementar do inversor no Dispositivo Vivo."
  },
  "g1.cmos.nand": {
    "title": "NAND2 CMOS",
    "blurb": "NAND2 estático — série nMOS, paralelo pMOS no Dispositivo Vivo."
  },
  "g1.hdl.code_block": {
    "title": "Blocos de função",
    "blurb": "Blocos de função e elaborador código→portas no Dispositivo Vivo."
  },
  "g1.bool.mux": {
    "title": "Select e decode (MUX)",
    "blurb": "Select/decode — roteamento de dados com MUX no Dispositivo Vivo."
  },
  "g1.seq.reg": {
    "title": "Registrador como estado",
    "blurb": "Registrador como memória de estado no Dispositivo Vivo."
  },
  "g1.seq.timing": {
    "title": "Atraso e contaminação",
    "blurb": "Atraso, contaminação e o que o hold exige no Dispositivo Vivo."
  },
  "g1.fsm.need_state": {
    "title": "Por que estado é necessário",
    "blurb": "Por que tabela A→Y não lembra sequência no Dispositivo Vivo."
  },
  "g1.bool.arith_full": {
    "title": "Full-adder",
    "blurb": "Full-adder — Sum e Cout no Dispositivo Vivo."
  },
  "g1.bool.pri_enc": {
    "title": "Encode de prioridade",
    "blurb": "Prioridade entre pedidos no Dispositivo Vivo."
  },
  "g1.seq.ring": {
    "title": "Contador em anel",
    "blurb": "Token one-hot no anel no Dispositivo Vivo."
  },
  "g1.arith.adder2": {
    "title": "Soma de 2 bits",
    "blurb": "Soma ripple de 2 bits no Dispositivo Vivo."
  },
  "g1.mem.bit": {
    "title": "Célula de bit com gate",
    "blurb": "Célula de bit com write-enable (habilita escrita) no Dispositivo Vivo."
  },
  "g1.path.width": {
    "title": "Bitslice N-bit",
    "blurb": "Mesmas leis em N bits no Dispositivo Vivo."
  },
  "g1.path.rv_build": {
    "title": "Montar RV de ciclo único",
    "blurb": "Montar caminho de dados RV de ciclo único no Dispositivo Vivo."
  },
  "g1.bool.shift": {
    "title": "Shift barrel / mux",
    "blurb": "Shift com mux / barrel no Dispositivo Vivo."
  },
  "g1.path.handshake": {
    "title": "Handshake ready/valid",
    "blurb": "Transferência ready∧valid no Dispositivo Vivo."
  },
  "g1.seq.gray": {
    "title": "Contagem Gray",
    "blurb": "Contagem com um bit por borda no Dispositivo Vivo."
  },
  "g1.bool.pla": {
    "title": "Cobertura PLA / ROM",
    "blurb": "Cobertura PLA/ROM de minterms no Dispositivo Vivo."
  },
  "g1.bool.kmap": {
    "title": "Agrupamento Karnaugh",
    "blurb": "Agrupamento em mapa de Karnaugh no Dispositivo Vivo."
  },
  "g1.seq.meta": {
    "title": "Intuição de metaestabilidade",
    "blurb": "Metaestabilidade e dois flops no Dispositivo Vivo."
  },
  "g1.arith.fp": {
    "title": "Bitfields float",
    "blurb": "Campos de bits IEEE float no Dispositivo Vivo."
  },
  "g1.seq.uart": {
    "title": "Cadeia de amostra serial",
    "blurb": "Cadeia serial de amostragem no Dispositivo Vivo."
  },
  "g1.mem.regfile": {
    "title": "Regfile minúsculo",
    "blurb": "Banco de registradores minúsculo no Dispositivo Vivo."
  },
  "g1.fsm.mutex": {
    "title": "Segurança one-hot",
    "blurb": "Segurança one-hot de saídas no Dispositivo Vivo."
  },
  "g1.path.single_cycle": {
    "title": "Caminho de dados de ciclo único",
    "blurb": "Caminho de dados de ciclo único completo no Dispositivo Vivo."
  },
  "g1.path.branch_ctrl": {
    "title": "Next-PC de branch",
    "blurb": "Mux de next-PC no branch no Dispositivo Vivo."
  },
  "g1.mem.cache": {
    "title": "Intuição de cache hit",
    "blurb": "Hit/miss e tag/valid no Dispositivo Vivo."
  },
  "g1.path.alu_or": {
    "title": "Select de op da ALU",
    "blurb": "Select de operação da ALU no Dispositivo Vivo."
  },
  "g1.path.synth": {
    "title": "Síntese de path",
    "blurb": "Síntese e defesa do path no Dispositivo Vivo."
  },
  "g1.arith.cla": {
    "title": "Ideia de carry lookahead",
    "blurb": "Ideia de carry lookahead no Dispositivo Vivo."
  },
  "g1.seq.jk": {
    "title": "Flip-flop JK",
    "blurb": "Flip-flop JK universal no Dispositivo Vivo."
  },
  "g1.bool.decoder": {
    "title": "Decode binário",
    "blurb": "Decode binário one-hot no Dispositivo Vivo."
  },
  "g1.seq.sr": {
    "title": "Latch SR",
    "blurb": "Latch SR e hold ilegal no Dispositivo Vivo."
  },
  "g1.bool.cmp_gt": {
    "title": "Compare de magnitude",
    "blurb": "Compare de magnitude no Dispositivo Vivo."
  },
  "g1.bool.cmp": {
    "title": "Compare de igualdade",
    "blurb": "Compare de igualdade no Dispositivo Vivo."
  },
  "g1.seq.shift": {
    "title": "Registrador de deslocamento",
    "blurb": "Registrador de deslocamento no Dispositivo Vivo."
  },
  "g1.mem.rom": {
    "title": "ROM como função pura",
    "blurb": "ROM como função pura no Dispositivo Vivo."
  },
  "g1.fsm.traffic": {
    "title": "Encode de semáforo",
    "blurb": "Encode de fases de semáforo no Dispositivo Vivo."
  },
  "g1.seq.edge": {
    "title": "Pulso de borda de subida",
    "blurb": "Pulso só na borda de subida no Dispositivo Vivo."
  },
  "g1.fsm.seq10": {
    "title": "Detector de sequência 10",
    "blurb": "Detector da sequência 10 no Dispositivo Vivo."
  },
  "g1.seq.counter": {
    "title": "Contador binário",
    "blurb": "Contador binário no Dispositivo Vivo."
  },
  "g1.path.alu": {
    "title": "Fatia de bit da ALU",
    "blurb": "Fatia de bit da ALU no Dispositivo Vivo."
  },
  "g1.seq.setup_hold": {
    "title": "Setup e hold",
    "blurb": "Contrato setup e hold no Dispositivo Vivo."
  },
  "g1.path.hazard": {
    "title": "Intuição de hazard de pipeline",
    "blurb": "Intuição de hazard de pipeline no Dispositivo Vivo."
  }
}
;

function withLivingSkillBlurb(blurb: string, locale: LocaleId): string {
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

export function skillCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: { title?: string; blurb?: string },
): SkillCopy {
  const b = { title: base.title ?? id ?? "", blurb: base.blurb ?? "" };
  if (!id) return { ...b, blurb: withLivingSkillBlurb(b.blurb, locale) };
  if (locale === "pt-BR") {
    const o = PT[id];
    if (!o) return { ...b, blurb: withLivingSkillBlurb(b.blurb, locale) };
    return {
      title: o.title || b.title,
      blurb: withLivingSkillBlurb(o.blurb || b.blurb, locale),
    };
  }
  return { ...b, blurb: withLivingSkillBlurb(b.blurb, locale) };
}

export function skillCoverageIds(): string[] {
  return Object.keys(PT);
}
