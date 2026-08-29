/**
 * HDL / C-CODE structure coach — ports follow the def (MIT code↔circuit).
 */

import type { LocaleId } from "./i18n";

export type HdlCaseId = "and2" | "pins_count" | "add_port";

export type HdlSnap = {
  caseId: HdlCaseId;
  title: string;
  source: string;
  inputs: string[];
  outputs: string[];
  pinLine: string;
  blurb: string;
  takeaway: string;
};

type CaseBase = {
  source: string;
  inputs: string[];
  outputs: string[];
  pinLine: string;
};

const BASE: Record<HdlCaseId, CaseBase> = {
  and2: {
    source: "def f(a, b) -> (y):\n  y = a and b",
    inputs: ["a", "b"],
    outputs: ["y"],
    pinLine: "2 in · 1 out",
  },
  pins_count: {
    source: "def f(a, b, c) -> (y, z):\n  y = a and b\n  z = c",
    inputs: ["a", "b", "c"],
    outputs: ["y", "z"],
    pinLine: "3 in · 2 out",
  },
  add_port: {
    source: "def f(a, b, en) -> (y):\n  y = (a and b) if en else 0",
    inputs: ["a", "b", "en"],
    outputs: ["y"],
    pinLine: "3 in · 1 out",
  },
};

const COPY: Record<
  HdlCaseId,
  {
    en: { title: string; blurb: string; takeaway: string };
    pt: { title: string; blurb: string; takeaway: string };
  }
> = {
  and2: {
    en: {
      title: "AND as a function",
      blurb:
        "The signature is the pinout on Living Device. Body is the combinational rule — no hand-drawn AND required.",
      takeaway: "Edit code → ports move on Living Device. Structure is not a separate drawing.",
    },
    pt: {
      title: "AND como função",
      blurb:
        "A assinatura é o pinout no Dispositivo Vivo. O corpo é a regra combinacional — não precisa de AND desenhado à mão.",
      takeaway:
        "Edite o código → portas se movem no Dispositivo Vivo. Estrutura não é um desenho separado.",
    },
  },
  pins_count: {
    en: {
      title: "Count the pins",
      blurb:
        "Args before -> are inputs; tuple after -> are outputs. Names become labels on the Living Device block.",
      takeaway: "If the def lists c, a pin appears on Living Device — even if the body is trivial.",
    },
    pt: {
      title: "Conte os pinos",
      blurb:
        "Args antes de -> são entradas; a tupla depois de -> são saídas. Nomes viram rótulos no bloco do Dispositivo Vivo.",
      takeaway:
        "Se o def lista c, aparece um pino no Dispositivo Vivo — mesmo se o corpo for trivial.",
    },
  },
  add_port: {
    en: {
      title: "Refactor pins",
      blurb:
        "Adding en grows the left side of the box on Living Device. Wires that targeted old pins must be re-aimed.",
      takeaway:
        "Code refactors are schematic refactors on Living Device — that's the point of C-CODE.",
    },
    pt: {
      title: "Refatore pinos",
      blurb:
        "Adicionar en cresce o lado esquerdo da caixa no Dispositivo Vivo. Fios que miravam pinos antigos precisam ser reapontados.",
      takeaway:
        "Refactors de código são refactors de esquemático no Dispositivo Vivo — esse é o ponto do C-CODE.",
    },
  },
};

const PIN_PT: Record<HdlCaseId, string> = {
  and2: "2 ent · 1 sai",
  pins_count: "3 ent · 2 sai",
  add_port: "3 ent · 1 sai",
};

export function buildHdlSnap(caseId: HdlCaseId, locale: LocaleId = "en"): HdlSnap {
  const b = BASE[caseId];
  const c = locale === "pt-BR" ? COPY[caseId].pt : COPY[caseId].en;
  return {
    caseId,
    ...b,
    ...c,
    pinLine: locale === "pt-BR" ? PIN_PT[caseId] : b.pinLine,
  };
}

export function nextHdlCase(id: HdlCaseId): HdlCaseId {
  const order: HdlCaseId[] = ["and2", "pins_count", "add_port"];
  return order[(order.indexOf(id) + 1) % order.length]!;
}

export function isHdlCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (missionId === "sf.code-and" || missionId === "sf.alu-w8" || missionId === "sf.rv32i-sum") {
    return true;
  }
  return /code-and|hdl|c-code|code.block/i.test(missionId);
}
