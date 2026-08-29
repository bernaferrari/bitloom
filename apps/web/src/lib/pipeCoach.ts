/**
 * Pipeline hazard coach — MIT 6.004-style intuition without a full CPU sim.
 * Scenarios show stalls, forwarding, and CPI impact on a 5-stage strip.
 */

import type { LocaleId } from "./i18n";

export type PipeStageName = "IF" | "ID" | "EX" | "MEM" | "WB";
export type PipeScenarioId = "alu_raw" | "load_use" | "branch";

export type PipeStageSlot = {
  name: PipeStageName;
  inst: string;
  bubble?: boolean;
  forwardFrom?: PipeStageName;
};

export type PipeCoachSnap = {
  scenario: PipeScenarioId;
  title: string;
  forwarding: boolean;
  stages: PipeStageSlot[];
  hazard: "none" | "raw" | "load_use" | "control";
  stalls: number;
  blurb: string;
  fix: string;
  cpi: number;
  cpiBlurb: string;
};

const SCENARIO_META: Record<PipeScenarioId, { title: string; producer: string; consumer: string }> =
  {
    alu_raw: {
      title: "ALU→ALU RAW",
      producer: "add x1,x2,x3",
      consumer: "sub x4,x1,x5",
    },
    load_use: {
      title: "Load-use",
      producer: "lw x1,0(x2)",
      consumer: "add x3,x1,x4",
    },
    branch: {
      title: "Control / branch",
      producer: "beq x1,x2,L",
      consumer: "add x3,x4,x5",
    },
  };

const TITLE_PT: Record<PipeScenarioId, string> = {
  alu_raw: "RAW ALU→ALU",
  load_use: "Load-use",
  branch: "Controle / branch",
};

/** Ideal CPI 1.0; each stall in a 5-inst window adds 1/5. */
export function pipeCpiEstimate(
  stallsPerWindow: number,
  window = 5,
  locale: LocaleId = "en",
): {
  cpi: number;
  blurb: string;
} {
  const pt = locale === "pt-BR";
  const s = Math.max(0, stallsPerWindow);
  const cpi = 1 + s / Math.max(1, window);
  const rounded = Math.round(cpi * 100) / 100;
  return {
    cpi: rounded,
    blurb:
      s <= 0
        ? pt
          ? "CPI ≈ 1.0 — pipe cheio no Dispositivo Vivo, sem bolhas nesta janela."
          : "CPI ≈ 1.0 — pipe full on Living Device, no bubbles in this window."
        : pt
          ? `CPI ≈ ${rounded} — ${s} bolha(s) de stall / ${window} slots de issue no Dispositivo Vivo (ideal 1.0).`
          : `CPI ≈ ${rounded} — ${s} stall bubble(s) / ${window} issue slots on Living Device (ideal 1.0).`,
  };
}

export function buildPipeSnapshot(
  scenario: PipeScenarioId,
  forwarding: boolean,
  locale: LocaleId = "en",
): PipeCoachSnap {
  const pt = locale === "pt-BR";
  const meta = SCENARIO_META[scenario];
  const bubble = pt ? "bolha" : "bubble";
  const stages: PipeStageSlot[] = [
    { name: "IF", inst: "…" },
    { name: "ID", inst: "…" },
    { name: "EX", inst: "…" },
    { name: "MEM", inst: "…" },
    { name: "WB", inst: "…" },
  ];

  let hazard: PipeCoachSnap["hazard"] = "none";
  let stalls = 0;
  let blurb = "";
  let fix = "";

  if (scenario === "alu_raw") {
    stages[4] = { name: "WB", inst: meta.producer };
    stages[3] = { name: "MEM", inst: meta.producer };
    const ex: PipeStageSlot = {
      name: "EX",
      inst: meta.consumer,
    };
    if (forwarding) ex.forwardFrom = "MEM";
    stages[2] = ex;
    stages[1] = { name: "ID", inst: "and x9,x8,x7" };
    stages[0] = { name: "IF", inst: "or x10,x11,x12" };
    if (forwarding) {
      hazard = "none";
      stalls = 0;
      blurb = pt
        ? "RAW existe no datapath do Dispositivo Vivo, mas o encaminhamento EX←MEM entrega x1 antes do WB. Sem bolha."
        : "RAW exists on Living Device datapath, but EX←MEM forwarding delivers x1 before WB. No bubble.";
      fix = pt
        ? "Mantenha caminhos de encaminhamento no Dispositivo Vivo; ainda documente a dependência."
        : "Keep forwarding paths on Living Device; still document the dependence.";
    } else {
      hazard = "raw";
      stalls = 2;
      stages[2] = { name: "EX", inst: bubble, bubble: true };
      stages[1] = { name: "ID", inst: meta.consumer };
      stages[0] = { name: "IF", inst: "and x9,x8,x7" };
      blurb = pt
        ? "Sem encaminhamento no Dispositivo Vivo, sub espera o add chegar ao WB — insira pausas."
        : "Without forwarding on Living Device, sub must wait until add reaches WB — insert stalls.";
      fix = pt
        ? "Ative encaminhamento EX/MEM no Dispositivo Vivo (ou pausa de scoreboard só quando preciso)."
        : "Enable EX/MEM forwarding on Living Device (or scoreboard stall only when needed).";
    }
  } else if (scenario === "load_use") {
    stages[4] = { name: "WB", inst: "…" };
    stages[3] = { name: "MEM", inst: meta.producer };
    stages[2] = { name: "EX", inst: meta.consumer };
    stages[1] = { name: "ID", inst: "…" };
    stages[0] = { name: "IF", inst: "…" };
    hazard = "load_use";
    stalls = 1;
    stages[2] = { name: "EX", inst: bubble, bubble: true };
    stages[1] = { name: "ID", inst: meta.consumer };
    stages[0] = { name: "IF", inst: "xor x8,x9,x10" };
    if (forwarding) {
      blurb = pt
        ? "Encaminhamento ajuda RAW de ALU no Dispositivo Vivo, mas o dado do load chega no fim de MEM — ainda uma pausa load-use."
        : "Forwarding helps ALU RAW on Living Device, but load data arrives end of MEM — still one load-use stall.";
      fix = pt
        ? "Interlock + forward MEM→EX no próximo ciclo no Dispositivo Vivo; ou agende inst independente."
        : "Interlock + MEM→EX forward next cycle on Living Device; or schedule independent inst.";
    } else {
      stalls = 2;
      blurb = pt
        ? "Sem encaminhamento no Dispositivo Vivo: load-use espera mais. Interlock de hardware insere bolhas."
        : "No forwarding on Living Device: load-use waits longer. Hardware interlock inserts bubbles.";
      fix = pt
        ? "Adicione encaminhamento e detecção de risco load-use (interlock) no Dispositivo Vivo."
        : "Add forwarding and a load-use hazard detect (interlock) on Living Device.";
    }
  } else {
    stages[4] = { name: "WB", inst: "…" };
    stages[3] = { name: "MEM", inst: "…" };
    stages[2] = { name: "EX", inst: meta.producer };
    stages[1] = { name: "ID", inst: meta.consumer, bubble: !forwarding };
    stages[0] = { name: "IF", inst: "sw x7,0(x8)", bubble: !forwarding };
    hazard = "control";
    if (forwarding) {
      stalls = 1;
      stages[1] = { name: "ID", inst: bubble, bubble: true };
      stages[0] = { name: "IF", inst: bubble, bubble: true };
      blurb = pt
        ? "Branch resolve em EX no Dispositivo Vivo — descarte fetch do caminho errado (1–2 bolhas) salvo predição."
        : "Branch resolves in EX on Living Device — squash wrong-path fetch (1–2 bubbles) unless predicted.";
      fix = pt
        ? "Predição + BTB no Dispositivo Vivo; flush só no mispredict."
        : "Predict + branch target buffer on Living Device; flush only on mispredict.";
    } else {
      stalls = 3;
      stages[1] = { name: "ID", inst: bubble, bubble: true };
      stages[0] = { name: "IF", inst: bubble, bubble: true };
      blurb = pt
        ? "Hazard de controle stall-until-resolved drena a frente do pipe do Dispositivo Vivo."
        : "Stall-until-resolved control hazard drains the front of the Living Device pipe.";
      fix = pt
        ? "Prediga not-taken/taken no Dispositivo Vivo; compare cedo; minimize a penalidade de mispredict."
        : "Predict not-taken/taken on Living Device; compare early; minimize mispredict penalty.";
    }
  }

  const { cpi, blurb: cpiBlurb } = pipeCpiEstimate(stalls, 5, locale);
  return {
    scenario,
    title: pt ? TITLE_PT[scenario] : meta.title,
    forwarding,
    stages,
    hazard,
    stalls,
    blurb,
    fix,
    cpi,
    cpiBlurb,
  };
}

export function isPipeCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  return (
    missionId === "sf.stall-tax" ||
    missionId === "sf.pipe-hazard" ||
    missionId === "sf.forward-mux" ||
    missionId === "sf.load-use-stall" ||
    missionId === "sf.cpi-reflect" ||
    missionId === "sf.datapath1" ||
    missionId === "sf.branch-pc" ||
    missionId === "sf.datapath" ||
    missionId === "sf.path-synth"
  );
}

/** Prefer the coach strip that matches the open lab. */
export function preferredPipeScenario(missionId: string | null | undefined): PipeScenarioId {
  if (missionId === "sf.load-use-stall") return "load_use";
  if (missionId === "sf.forward-mux") return "alu_raw";
  if (missionId === "sf.branch-pc") return "branch";
  if (missionId === "sf.pipe-hazard") return "load_use";
  return "alu_raw";
}

export function nextPipeScenario(cur: PipeScenarioId): PipeScenarioId {
  if (cur === "alu_raw") return "load_use";
  if (cur === "load_use") return "branch";
  return "alu_raw";
}

export function pipeHazardLabel(h: PipeCoachSnap["hazard"], locale: LocaleId = "en"): string {
  const pt = locale === "pt-BR";
  if (h === "none") return pt ? "risco: nenhum" : "hazard: none";
  if (h === "raw") return pt ? "risco: RAW" : "hazard: RAW";
  if (h === "load_use") return pt ? "risco: load-use" : "hazard: load-use";
  return pt ? "risco: controle" : "hazard: control";
}
