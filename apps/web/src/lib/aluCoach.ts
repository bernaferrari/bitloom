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
  let formula = `Y = A ${opName} B`;
  if (op === 3)
    formula = pt
      ? "Y = A⊕B · Cout = A∧B (faixa half-add)"
      : "Y = A⊕B · Cout = A∧B (half-add lane)";
  let blurb = pt
    ? "OP é select de mux entre faixas de função — mesmos A/B, álgebra diferente."
    : "OP is a mux select across function lanes — same A/B, different algebra.";
  if (op === 0)
    blurb = pt
      ? "Faixa XOR — paridade / soma-sem-carry / detectar toggle."
      : "XOR lane — parity / add-without-carry / toggle detect.";
  else if (op === 1)
    blurb = pt
      ? "Faixa OR — setar bits / combinar enables."
      : "OR lane — set bits / combine enables.";
  else if (op === 2)
    blurb = pt
      ? "Faixa AND — máscara / forçar zeros."
      : "AND lane — mask / force zeros.";
  else
    blurb = pt
      ? "Faixa ADD — bit de soma + carry (fatia de ALU ripple)."
      : "ADD lane — sum bit + carry (slice of a ripple ALU).";
  return {
    a,
    b,
    op,
    y,
    cout,
    opName,
    formula,
    blurb,
    title: pt ? "Fatia de bit da ALU" : "ALU bit slice",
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
