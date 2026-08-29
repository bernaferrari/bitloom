/**
 * CPI / bubble coach — stalls → cycles per instruction (MIT performance spine).
 * Builds on pipe hazard intuition with a simple window model.
 */

import type { LocaleId } from "./i18n";

export type CpiScenarioId = "ideal" | "load_use" | "branch_mispred" | "mixed";

export type CpiSnap = {
  scenario: CpiScenarioId;
  title: string;
  instructions: number;
  idealCycles: number;
  stallCycles: number;
  totalCycles: number;
  cpi: number;
  blurb: string;
  formula: string;
  mitigation: string;
};

type ScBase = { title: string; n: number; stalls: number };

const BASE: Record<CpiScenarioId, ScBase> = {
  ideal: { title: "Ideal pipe", n: 100, stalls: 0 },
  load_use: { title: "Load-use every 5th", n: 100, stalls: 20 },
  branch_mispred: { title: "Branch mispredict", n: 100, stalls: 24 },
  mixed: { title: "Load-use + branches", n: 100, stalls: 20 + 12 },
};

const TITLE_PT: Record<CpiScenarioId, string> = {
  ideal: "Pipe ideal",
  load_use: "Load-use a cada 5ª",
  branch_mispred: "Erro de predição de branch",
  mixed: "Load-use + branches",
};

const COPY: Record<
  CpiScenarioId,
  {
    en: { blurb: string; mitigation: string };
    pt: { blurb: string; mitigation: string };
  }
> = {
  ideal: {
    en: {
      blurb:
        "No hazards → CPI ≈ 1.0 once the pipe is full (ignore fill/drain). Living Device throughput is cycles per instruction.",
      mitigation:
        "Keep forwarding + predict healthy; schedule independent work on Living Device paths.",
    },
    pt: {
      blurb:
        "Sem riscos → CPI ≈ 1.0 com o pipe cheio. Throughput do Dispositivo Vivo = ciclos por instrução.",
      mitigation:
        "Mantenha encaminhamento + predição saudáveis; agende trabalho independente nos caminhos do Dispositivo Vivo.",
    },
  },
  load_use: {
    en: {
      blurb:
        "If 1/5 of insts are load-use needing one bubble, stalls ≈ 20 on 100 insts — Living Device pays idle cycles.",
      mitigation:
        "Forwarding can't always hide load-use — interlock + compiler schedule on Living Device data paths.",
    },
    pt: {
      blurb:
        "Se 1/5 das insts são load-use com uma bolha, pausas ≈ 20 em 100 insts — o Dispositivo Vivo paga ciclos ociosos.",
      mitigation:
        "Encaminhamento nem sempre esconde load-use — interlock + agenda do compilador nos caminhos do Dispositivo Vivo.",
    },
  },
  branch_mispred: {
    en: {
      blurb:
        "Mispredict penalty × rate dominates control CPI. 8×3=24 extra cycles — wrong-path work on Living Device is waste.",
      mitigation:
        "Better predictors, shorter front-end, delayed branch effects — protect Living Device fetch.",
    },
    pt: {
      blurb:
        "Penalidade de erro de predição × taxa domina o CPI de controle. 8×3=24 ciclos extras — caminho errado no Dispositivo Vivo é desperdício.",
      mitigation:
        "Melhores preditores, front-end mais curto, efeitos de branch atrasados — proteja o fetch do Dispositivo Vivo.",
    },
  },
  mixed: {
    en: {
      blurb:
        "Hazards add. CPI = 1 + stalls/insts — Living Device performance is a first-class digital outcome.",
      mitigation: "Attack the biggest stall source first (profile the Living Device pipe).",
    },
    pt: {
      blurb:
        "Riscos somam. CPI = 1 + pausas/insts — desempenho do Dispositivo Vivo é resultado digital de primeira classe.",
      mitigation: "Ataque primeiro a maior fonte de pausa (perfil do pipe do Dispositivo Vivo).",
    },
  },
};

export function buildCpiSnap(scenario: CpiScenarioId, locale: LocaleId = "en"): CpiSnap {
  const s = BASE[scenario];
  const c = locale === "pt-BR" ? COPY[scenario].pt : COPY[scenario].en;
  const idealCycles = s.n; // 1 CPI baseline after fill
  const totalCycles = idealCycles + s.stalls;
  const cpi = Math.round((totalCycles / s.n) * 100) / 100;
  const formula =
    locale === "pt-BR"
      ? `CPI = ciclos/inst = ${totalCycles}/${s.n} = ${cpi} · Dispositivo Vivo`
      : `CPI = cycles/inst = ${totalCycles}/${s.n} = ${cpi} · Living Device`;
  return {
    scenario,
    title: locale === "pt-BR" ? TITLE_PT[scenario] : s.title,
    instructions: s.n,
    idealCycles,
    stallCycles: s.stalls,
    totalCycles,
    cpi,
    blurb: c.blurb,
    formula,
    mitigation: c.mitigation,
  };
}

export function nextCpiScenario(id: CpiScenarioId): CpiScenarioId {
  const order: CpiScenarioId[] = ["ideal", "load_use", "branch_mispred", "mixed"];
  const i = order.indexOf(id);
  return order[(i + 1) % order.length]!;
}

export function isCpiCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.cpi-reflect" ||
    missionId === "sf.pipe-hazard" ||
    missionId === "sf.datapath1"
  ) {
    return true;
  }
  return /cpi|hazard|pipe/i.test(missionId);
}
