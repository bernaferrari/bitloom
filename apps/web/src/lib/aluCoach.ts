/**
 * ALU bit-slice coach — OP selects function (MIT datapath spine).
 */

import type { LocaleId } from "./i18n";

export type AluOp = 0 | 1 | 2 | 3; // XOR, OR, AND, ADD(sum bit only)

export type AluSnap = {
  a: 0 | 1;
  b: 0 | 1;
  op: AluOp;
  y: 0 | 1;
  cout: 0 | 1;
  opName: string;
  formula: string;
  blurb: string;
  title: string;
};

const OP_NAME: Record<AluOp, string> = {
  0: "XOR",
  1: "OR",
  2: "AND",
  3: "ADD",
};

export function aluEval(a: 0 | 1, b: 0 | 1, op: AluOp): { y: 0 | 1; cout: 0 | 1 } {
  if (op === 0) return { y: (a ^ b) as 0 | 1, cout: 0 };
  if (op === 1) return { y: (a | b) as 0 | 1, cout: 0 };
  if (op === 2) return { y: (a & b) as 0 | 1, cout: 0 };
  // ADD sum/carry
  return { y: (a ^ b) as 0 | 1, cout: (a & b) as 0 | 1 };
}

export function buildAluSnap(
  a: 0 | 1,
  b: 0 | 1,
  op: AluOp,
  locale: LocaleId = "en",
): AluSnap {
  const pt = locale === "pt-BR";
  const { y, cout } = aluEval(a, b, op);
  const opName = OP_NAME[op];
  let formula = pt
    ? `Y = A ${opName} B · lâmpada do Dispositivo Vivo`
    : `Y = A ${opName} B · Living Device lamp`;
  if (op === 3)
    formula = pt
      ? "Y = A⊕B · Cout = A∧B (faixa half-add) · Dispositivo Vivo"
      : "Y = A⊕B · Cout = A∧B (half-add lane) · Living Device";
  let blurb = pt
    ? "OP é select de mux entre faixas — mesmos A/B, álgebra diferente. Y no Dispositivo Vivo segue a faixa."
    : "OP is a mux select across function lanes — same A/B, different algebra. Living Device Y follows the lane.";
  if (op === 0)
    blurb = pt
      ? "Faixa XOR — paridade / soma-sem-carry / toggle. Y no Dispositivo Vivo = A⊕B."
      : "XOR lane — parity / add-without-carry / toggle. Living Device Y = A⊕B.";
  else if (op === 1)
    blurb = pt
      ? "Faixa OR — setar bits / combinar enables. Y no Dispositivo Vivo = A∨B."
      : "OR lane — set bits / combine enables. Living Device Y = A∨B.";
  else if (op === 2)
    blurb = pt
      ? "Faixa AND — máscara / forçar zeros. Y no Dispositivo Vivo = A∧B."
      : "AND lane — mask / force zeros. Living Device Y = A∧B.";
  else
    blurb = pt
      ? `Faixa ADD — Y=${y} Cout=${cout} no Dispositivo Vivo (fatia half-add de ALU ripple).`
      : `ADD lane — Y=${y} Cout=${cout} on Living Device (half-add slice of a ripple ALU).`;
  return {
    a,
    b,
    op,
    y,
    cout,
    opName,
    formula,
    blurb,
    title: pt ? "Fatia de bit da ALU · OP" : "ALU bit slice · OP",
  };
}

export function nextAluOp(op: AluOp): AluOp {
  return ((op + 1) % 4) as AluOp;
}

export function isAluCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.alu-or" ||
    missionId === "sf.alu-bit" ||
    missionId === "sf.alu-w4" ||
    missionId === "sf.alu-w8" ||
    missionId === "sf.gate1-boss"
  ) {
    return true;
  }
  return /alu|gate1-boss/i.test(missionId);
}
