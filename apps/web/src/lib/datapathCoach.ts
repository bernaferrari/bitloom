/**
 * Single-cycle RV datapath coach — one long beat, five jobs (MIT path spine).
 * Not a pipeline: IF…WB all finish in the same cycle.
 */

import type { LocaleId } from "./i18n";

export type DpInstId = "add" | "lw" | "sw" | "beq";

export type DpBlockId = "PC" | "IMEM" | "RF" | "ALU" | "DMEM" | "NPC";

export type DpSnap = {
  inst: DpInstId;
  title: string;
  asm: string;
  active: DpBlockId[];
  pathLine: string;
  ctrlLine: string;
  blurb: string;
  takeaway: string;
};

type CaseBase = {
  title: string;
  asm: string;
  active: DpBlockId[];
  pathLine: string;
  ctrlLine: string;
};

const BASE: Record<DpInstId, CaseBase> = {
  add: {
    title: "R-type ADD",
    asm: "add rd, rs1, rs2",
    active: ["PC", "IMEM", "RF", "ALU", "NPC"],
    pathLine: "PC→IMEM→RF→ALU→RF(wb) · NPC=PC+4",
    ctrlLine: "RegWrite=1 · ALUSrc=reg · Mem=off · Branch=0",
  },
  lw: {
    title: "Load word",
    asm: "lw rd, off(rs1)",
    active: ["PC", "IMEM", "RF", "ALU", "DMEM", "NPC"],
    pathLine: "PC→IMEM→RF→ALU(addr)→DMEM→RF(wb)",
    ctrlLine: "RegWrite=1 · ALUSrc=imm · MemRead=1 · MemToReg=1",
  },
  sw: {
    title: "Store word",
    asm: "sw rs2, off(rs1)",
    active: ["PC", "IMEM", "RF", "ALU", "DMEM", "NPC"],
    pathLine: "PC→IMEM→RF→ALU(addr)→DMEM(write rs2)",
    ctrlLine: "RegWrite=0 · MemWrite=1 · ALUSrc=imm",
  },
  beq: {
    title: "Branch if equal",
    asm: "beq rs1, rs2, label",
    active: ["PC", "IMEM", "RF", "ALU", "NPC"],
    pathLine: "PC→IMEM→RF→ALU(compare) → NPC mux (PC+4 vs target)",
    ctrlLine: "Branch=1 · ALU=sub/xor · NPC = taken ? TGT : PC+4",
  },
};

const COPY: Record<
  DpInstId,
  { en: { blurb: string; takeaway: string }; pt: { blurb: string; takeaway: string } }
> = {
  add: {
    en: {
      blurb: "One beat on Living Device: fetch, read two regs, ALU, write rd. No DMEM.",
      takeaway: "Single-cycle still has five jobs on Living Device — they just share one clock.",
    },
    pt: {
      blurb: "Um ciclo no Dispositivo Vivo: busca, lê dois regs, ALU, escreve rd. Sem DMEM.",
      takeaway:
        "Ciclo único ainda tem cinco trabalhos no Dispositivo Vivo — só compartilham um clock.",
    },
  },
  lw: {
    en: {
      blurb:
        "ALU makes the address; memory returns data; RF writeback from DMEM lights Living Device path.",
      takeaway: "Load uses every major Living Device block — critical path often through memory.",
    },
    pt: {
      blurb:
        "ALU faz o endereço; memória devolve o dado; writeback do RF do DMEM ilumina o caminho no Dispositivo Vivo.",
      takeaway:
        "Load usa todos os blocos grandes do Dispositivo Vivo — caminho crítico muitas vezes pela memória.",
    },
  },
  sw: {
    en: {
      blurb: "No RF writeback. Living Device data path splits: address vs store data.",
      takeaway: "Store is a side exit on Living Device — control must not also write the regfile.",
    },
    pt: {
      blurb:
        "Sem writeback no RF. O caminho do Dispositivo Vivo se divide: endereço vs dado de store.",
      takeaway:
        "Store é saída lateral no Dispositivo Vivo — o controle não pode também escrever no regfile.",
    },
  },
  beq: {
    en: {
      blurb:
        "Same RF+ALU compare as datapath; control steers Living Device fetch for the *next* beat.",
      takeaway:
        "Branch is why Next-PC is a mux on Living Device — control hazard root before pipelining.",
    },
    pt: {
      blurb:
        "Mesmo compare RF+ALU do caminho de dados; o controle direciona a busca do *próximo* ciclo no Dispositivo Vivo.",
      takeaway:
        "Branch explica o mux de Próx.-PC no Dispositivo Vivo — raiz do risco de controle antes do pipeline.",
    },
  },
};

const BASE_PT: Record<DpInstId, Pick<CaseBase, "title" | "pathLine" | "ctrlLine">> = {
  add: {
    title: "ADD tipo R",
    pathLine: "PC→IMEM→RF→ALU→RF(wb) · NPC=PC+4",
    ctrlLine: "RegWrite=1 · ALUSrc=reg · Mem=off · Branch=0",
  },
  lw: {
    title: "Load (lw)",
    pathLine: "PC→IMEM→RF→ALU(end)→DMEM→RF(wb)",
    ctrlLine: "RegWrite=1 · ALUSrc=imm · MemRead=1 · MemToReg=1",
  },
  sw: {
    title: "Store (sw)",
    pathLine: "PC→IMEM→RF→ALU(end)→DMEM(escreve rs2)",
    ctrlLine: "RegWrite=0 · MemWrite=1 · ALUSrc=imm",
  },
  beq: {
    title: "Branch se igual",
    pathLine: "PC→IMEM→RF→ALU(compara) → mux NPC (PC+4 vs alvo)",
    ctrlLine: "Branch=1 · ALU=sub/xor · NPC = tomado ? TGT : PC+4",
  },
};

export function buildDatapathSnap(inst: DpInstId, locale: LocaleId = "en"): DpSnap {
  const b = BASE[inst];
  const c = locale === "pt-BR" ? COPY[inst].pt : COPY[inst].en;
  const o = locale === "pt-BR" ? BASE_PT[inst] : null;
  return {
    inst,
    title: o?.title ?? b.title,
    asm: b.asm,
    active: b.active,
    pathLine: o?.pathLine ?? b.pathLine,
    ctrlLine: o?.ctrlLine ?? b.ctrlLine,
    blurb: c.blurb,
    takeaway: c.takeaway,
  };
}

export function nextDpInst(id: DpInstId): DpInstId {
  const order: DpInstId[] = ["add", "lw", "sw", "beq"];
  return order[(order.indexOf(id) + 1) % order.length]!;
}

export function isDatapathCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.rv32i-build" ||
    missionId === "sf.datapath1" ||
    missionId === "sf.wb-mux" ||
    missionId === "sf.rv-explain" ||
    missionId === "sf.rv32i-sum" ||
    missionId === "sf.regfile2" ||
    missionId === "sf.branch-pc" ||
    missionId === "sf.ready-valid"
  ) {
    return true;
  }
  return /rv32i-build|datapath1|single-cycle|rv-explain/i.test(missionId);
}
