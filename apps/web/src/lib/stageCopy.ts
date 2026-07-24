/** Locale overlays for post-cert curriculum stage spine. */
import type { LocaleId } from "./i18n";
import type { CurriculumStage } from "./curriculumStages";

type StageCopy = { title: string; blurb: string; narrative: string };

const PT: Record<string, StageCopy> = {
  "boolean": {"title": "Oficina booleana", "blurb": "Mux, SOP/PLA, K-map, shifts — pensamento combinacional limpo. Make Chip quando o recorte for reutilizável no Dispositivo Vivo.", "narrative": "Lab 1 — Do select à cobertura: monte um mux de ALU (XOR/OR), simplifique com K-map, implemente maioria como PLA/SOP, depois um shift com mux. Uma história: controle uma função, comprima a lógica, depois desvie bits no Dispositivo Vivo."},
  "sequential": {"title": "Sequencial e timing", "blurb": "Estado, bordas, contadores, amostra UART, contratos de timing. O Dispositivo Vivo ainda mostra clocks e lâmpadas.", "narrative": "Lab 2 — Tempo vira estado: registradores, detectores de borda, contadores e UART sample. O clock não é decoração — é o contrato no Dispositivo Vivo."},
  "width": {"title": "Caminho de dados N-bit", "blurb": "As mesmas ideias em 4 e 8 bits — carimbe fatias Make Chip, não mágica nova no Dispositivo Vivo.", "narrative": "Lab 3 — Largura é parâmetro: ALU e somadores em nibble/byte. Carimbe fatias Make Chip — mesmas leis, mais fios no Dispositivo Vivo."},
  "structure": {"title": "Estrutura de processador", "blurb": "Mapa de ciclo único, mux de PC, banco de regs, handshakes, intuição de cache. Sele blocos sob demanda do Dispositivo Vivo.", "narrative": "Lab 4 — Nomeie o ciclo: IF/ID/EX/MEM/WB, próx.-PC, banco de regs e contratos ready/valid antes do pipeline no Dispositivo Vivo."},
  "rv32i_build": {"title": "Monte fatia RV32I", "blurb": "Monte um caminho de dados RV de ciclo único na placa — não só rode o Lab central. Mesmo tecido do Dispositivo Vivo.", "narrative": "Lab 5 — Eixo vivo no Dispositivo Vivo: PC→IMEM→RF→ALU→DMEM→WB na área de desenho, depois prove com Lab central Soma 1..3."},
  "pipeline": {"title": "Pipeline e sistemas", "blurb": "Riscos, CPI e o que vem depois de um core de ciclo único funcionando. A pressão de fábrica ainda premia chips limpos no Dispositivo Vivo.", "narrative": "Lab 6 — Custo da velocidade: load-use, encaminhamento, bolhas e CPI. Defenda o caminho completo — pressão de fábrica ainda premia chips limpos no Dispositivo Vivo."},
  "foundations": {"title": "Fundamentos", "blurb": "Cert Gate-1 — Boolean, CMOS, timing e o primeiro run do Lab central. Dispositivo Vivo acende desde a primeira luz.", "narrative": "Certificação — da primeira luz ao Lab central. Preveja, monte, prove no Dispositivo Vivo."},
};

const EN: Record<string, Partial<StageCopy>> = {
  boolean: {
    blurb:
      "Mux, SOP/PLA, K-map, shifts — clean combinational thinking. Make Chip when a slice is reusable on Living Device.",
    narrative:
      "Lab 1 — From select to cover on Living Device: build an ALU mux (XOR/OR), simplify with a K-map, implement majority as PLA/SOP, then a mux shift. One story: control a function, compress logic, then steer bits — lamps stay the honesty check.",
  },
  sequential: {
    blurb:
      "State, edges, counters, UART sample, timing contracts. Living Device still shows clocks and lamps.",
    narrative:
      "Lab 2 — Time becomes state on Living Device: registers, edge detectors, counters, UART sample. Clock is not decoration — it is the contract lamps must obey.",
  },
  width: {
    blurb:
      "Same ideas at 4 and 8 bits — stamp Make Chip slices on Living Device, not new magic.",
    narrative:
      "Lab 3 — Width is a parameter on Living Device: ALU and adders at nibble/byte. Stamp Make Chip slices — same laws, more wires, same lamp truth.",
  },
  structure: {
    blurb:
      "Single-cycle map, PC mux, regfile, handshakes, cache intuition. Seal blocks under Living Device demand.",
    narrative:
      "Lab 4 — Name the cycle on Living Device: IF/ID/EX/MEM/WB, next-PC, regfile, ready/valid contracts before pipeline pressure.",
  },
  rv32i_build: {
    blurb:
      "Assemble a single-cycle RV datapath on the board — do not only run Core lab. Same Living Device fabric.",
    narrative:
      "Lab 5 — Living spine on Living Device: PC→IMEM→RF→ALU→DMEM→WB on the canvas, then prove with Core lab Sum 1..3.",
  },
  pipeline: {
    blurb:
      "Hazards, CPI, and what comes after a working single-cycle core — Living Device still pays stalls.",
    narrative:
      "Lab 6 — Pipeline honesty on Living Device: name load-use stalls, forwarding, and branch cost. CPI is a living measurement, not a poster.",
  },
  foundations: {
    blurb:
      "First-hour Boolean spine — Living Device lamps from first light.",
    narrative:
      "Foundations — wire, predict, test, and watch Living Device before post-cert paths open.",
  },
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
  if (!id) return b;
  if (locale === "pt-BR") {
    const o = PT[id];
    if (!o) return b;
    let blurb = o.blurb || b.blurb;
    let narrative = o.narrative || b.narrative;
    if (!/Dispositivo Vivo/i.test(blurb)) {
      blurb = `${blurb.replace(/[.\s]+$/, "")} · Dispositivo Vivo`;
    }
    if (!/Dispositivo Vivo/i.test(narrative)) {
      narrative = `${narrative.replace(/[.\s]+$/, "")} · Dispositivo Vivo`;
    }
    return {
      title: o.title || b.title,
      blurb,
      narrative,
    };
  }
  const en = EN[id];
  if (!en) {
    // still stamp Living Device on base EN stage blurbs
    let blurb = b.blurb;
    let narrative = b.narrative;
    if (!/Living Device/i.test(`${blurb} ${narrative}`)) {
      blurb = `${blurb.replace(/[.\s]+$/, "")} · Living Device`;
    }
    return { title: b.title, blurb, narrative };
  }
  return {
    title: b.title,
    blurb: en.blurb || b.blurb,
    narrative: en.narrative || b.narrative,
  };
}

export function stageCopyCoverageIds(): string[] {
  return Object.keys(PT);
}
