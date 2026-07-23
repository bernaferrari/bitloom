/**
 * Setup/hold capture-window coach — D vs CLK edge (MIT timing spine).
 * Discrete beats: not a SPICE eye diagram.
 */

import type { LocaleId } from "./i18n";

export type ShPhase =
  | "idle"
  | "d_early"
  | "at_edge"
  | "d_late_hold"
  | "hold_fail"
  | "setup_fail";

export type SetupHoldSnap = {
  phase: ShPhase;
  title: string;
  clk: 0 | 1;
  d: 0 | 1;
  q: 0 | 1;
  setupOk: boolean;
  holdOk: boolean;
  blurb: string;
  contract: string;
  takeaway: string;
};

const PHASES: ShPhase[] = [
  "idle",
  "d_early",
  "at_edge",
  "d_late_hold",
  "hold_fail",
  "setup_fail",
];

type Pack = {
  /** EN title key — dock/status localizes via coachFace */
  title: string;
  blurb: string;
  takeaway: string;
  contract: string;
  clk: 0 | 1;
  d: 0 | 1;
  q: 0 | 1;
  setupOk: boolean;
  holdOk: boolean;
};

function packFor(phase: ShPhase, locale: LocaleId): Pack {
  const pt = locale === "pt-BR";
  const contract = pt
    ? "Setup: D estável t_su antes da subida · Hold: D estável t_h depois da subida"
    : "Setup: D stable t_su before rise · Hold: D stable t_h after rise";

  switch (phase) {
    case "idle":
      return {
        title: pt ? "Quieto antes de armar · Dispositivo Vivo" : "Quiet before arm · Living Device",
        clk: 0, d: 0, q: 0, setupOk: true, holdOk: true,
        blurb: pt
          ? "CLK baixo, D baixo, Q mantém o anterior. Ainda sem borda."
          : "CLK low, D low, Q holds prior. No edge yet.",
        takeaway: pt
          ? "Timing é a vizinhança da borda — não a fase high inteira."
          : "Timing is about the edge neighborhood — not the whole high phase.",
        contract,
      };
    case "d_early":
      return {
        title: pt ? "D chega com margem" : "D arrives with margin",
        clk: 0, d: 1, q: 0, setupOk: true, holdOk: true,
        blurb: pt
          ? "D subiu com CLK ainda 0 — orçamento de setup está sendo pago cedo. Bom."
          : "D rose while CLK still 0 — setup budget is being paid early. Good.",
        takeaway: pt
          ? "Setup pergunta: D já é final *antes* da borda de amostra?"
          : "Setup asks: is D final *before* the sampling edge?",
        contract,
      };
    case "at_edge":
      return {
        title: pt ? "Borda de subida captura · Dispositivo Vivo" : "Rising edge captures · Living Device",
        clk: 1, d: 1, q: 1, setupOk: true, holdOk: true,
        blurb: pt
          ? "0→1 no CLK amostra D=1 em Q. Depois disso, Q deve ignorar D até a próxima borda."
          : "0→1 on CLK samples D=1 into Q. After this, Q should ignore D until the next edge.",
        takeaway: pt
          ? "A borda de subida é o único momento legal de amostra neste modelo de FF."
          : "Posedge is the only legal sample moment in this FF model.",
        contract,
      };
    case "d_late_hold":
      return {
        title: pt ? "D muda após captura (legal)" : "D moves after capture (legal)",
        clk: 1, d: 0, q: 1, setupOk: true, holdOk: true,
        blurb: pt
          ? "CLK ainda alto, D cai — Q fica 1. Hold já satisfeito logo após a borda."
          : "CLK still high, D falls — Q stays 1. Hold already satisfied just after the edge.",
        takeaway: pt
          ? "Hold é uma janela curta pós-borda, não 'D congelado o high inteiro'."
          : "Hold is a short post-edge window, not 'D frozen for the whole high'.",
        contract,
      };
    case "hold_fail":
      return {
        title: pt ? "Violação de hold · Dispositivo Vivo" : "Hold violation · Living Device",
        clk: 1, d: 0, q: 0, setupOk: true, holdOk: false,
        blurb: pt
          ? "D mudou cedo demais após a subida — o FF pode capturar lixo / metastabilidade. Falha de hold."
          : "D snapped too soon after the rise — FF may capture garbage / metastability. Hold fail.",
        takeaway: pt
          ? "Caminhos rápidos até D precisam de atraso ou borda de lançamento mais tarde."
          : "Fast paths into D need delay or a later launch edge.",
        contract,
      };
    case "setup_fail":
      return {
        title: pt ? "Violação de setup · Dispositivo Vivo" : "Setup violation · Living Device",
        clk: 1, d: 1, q: 0, setupOk: false, holdOk: true,
        blurb: pt
          ? "D ainda mudava na borda — Q não recebeu o valor novo com confiança. Falha de setup."
          : "D was still changing into the edge — Q didn't reliably get the new value. Setup fail.",
        takeaway: pt
          ? "Correção: combo mais curta, melhor lançamento ou clock mais lento (mais período)."
          : "Fix: shorter combo, better launch, or slower clock (more period).",
        contract,
      };
  }
}

export function buildSetupHoldSnap(phase: ShPhase, locale: LocaleId = "en"): SetupHoldSnap {
  const p = packFor(phase, locale);
  return { phase, ...p };
}

export function nextSetupHoldPhase(p: ShPhase): ShPhase {
  const i = PHASES.indexOf(p);
  return PHASES[(i + 1) % PHASES.length]!;
}

export function isSetupHoldCoachMission(
  missionId: string | null | undefined,
): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.setup-live" ||
    missionId === "sf.setup-hold" ||
    missionId === "sf.reg-hold"
  ) {
    return true;
  }
  return /setup|hold|capture.?window/i.test(missionId);
}
