/**
 * RV toy decode / next-PC coach — MIT datapath intuition without full ISS.
 * 2-bit funct selects ALU op; branch mux picks sequential vs target PC.
 */

import type { LocaleId } from "./i18n";

export type RvFunct = 0 | 1 | 2 | 3;
export type RvOp = "ADD" | "OR" | "XOR" | "AND";

export type RvSnap = {
  funct: RvFunct;
  op: RvOp;
  a: number;
  b: number;
  y: number;
  pc: number;
  target: number;
  branch: boolean;
  nextPc: number;
  blurb: string;
  title: string;
  decodeLine: string;
  pcLine: string;
};

const OP_BY_FUNCT: RvOp[] = ["ADD", "OR", "XOR", "AND"];

export function opFromFunct(funct: RvFunct): RvOp {
  return OP_BY_FUNCT[funct] ?? "ADD";
}

export function evalAlu(op: RvOp, a: number, b: number, width = 4): number {
  const mask = (1 << width) - 1;
  const A = a & mask;
  const B = b & mask;
  let y = 0;
  if (op === "ADD") y = A + B;
  else if (op === "OR") y = A | B;
  else if (op === "XOR") y = A ^ B;
  else y = A & B;
  return y & mask;
}

export function nextPc(pc: number, target: number, branch: boolean): number {
  return branch ? target : pc + 4;
}

export function buildRvSnap(opts: {
  funct: RvFunct;
  a: number;
  b: number;
  pc: number;
  target: number;
  branch: boolean;
  width?: number;
  locale?: LocaleId;
}): RvSnap {
  const pt = opts.locale === "pt-BR";
  const width = opts.width ?? 4;
  const op = opFromFunct(opts.funct);
  const y = evalAlu(op, opts.a, opts.b, width);
  const npc = nextPc(opts.pc, opts.target, opts.branch);
  const decodeLine = pt
    ? `funct=${opts.funct} → ${op} · Y=${y} (A=${opts.a & 15}, B=${opts.b & 15})`
    : `funct=${opts.funct} → ${op} · Y=${y} (A=${opts.a & 15}, B=${opts.b & 15})`;
  const pcLine = opts.branch
    ? pt
      ? `branch tomado · NEXT=TARGET ${opts.target} · Dispositivo Vivo`
      : `branch taken · NEXT=TARGET ${opts.target} · Living Device`
    : pt
      ? `queda sequencial · NEXT=PC+4 ${opts.pc}+4=${npc} · Dispositivo Vivo`
      : `fall-through · NEXT=PC+4 ${opts.pc}+4=${npc} · Living Device`;
  let blurb = pt
    ? "Decode é um mux de controle no Dispositivo Vivo: opcode/funct escolhe a operação do datapath."
    : "Decode is a control mux on Living Device: opcode/funct pick the datapath operation.";
  if (opts.branch) {
    blurb = pt
      ? `Primo do hazard de controle: branch tomado → NEXT=${npc} (TARGET) no Dispositivo Vivo; senão PC+4.`
      : `Control hazard cousin: taken branch → NEXT=${npc} (TARGET) on Living Device; else sequential PC+4.`;
  } else if (op === "ADD") {
    blurb = pt
      ? `Caminho ALU ADD · Y=${y} no Dispositivo Vivo — mesma ideia do ADD RV sem o ROM completo de decode.`
      : `ALU ADD path · Y=${y} on Living Device — same idea as RV ADD without the full decoder ROM.`;
  } else if (op === "XOR") {
    blurb = pt
      ? `Faixa XOR · Y=${y} no Dispositivo Vivo — compare/toggle num core-brinquedo.`
      : `XOR lane · Y=${y} on Living Device — compare/toggle slices in a toy core.`;
  }

  return {
    funct: opts.funct,
    op,
    a: opts.a & 15,
    b: opts.b & 15,
    y,
    pc: opts.pc,
    target: opts.target,
    branch: opts.branch,
    nextPc: npc,
    blurb,
    title: pt ? "RV brinquedo · decode e PC" : "RV toy · decode & PC",
    decodeLine,
    pcLine,
  };
}

/** Mission sf.rv-decode: S picks XOR vs OR on a toy slice. */
export function buildRvDecodeLaneSnap(opts: {
  s: 0 | 1;
  a: number;
  b: number;
  width?: number;
  locale?: LocaleId;
}): {
  s: 0 | 1;
  op: "XOR" | "OR";
  y: number;
  formula: string;
  blurb: string;
  title: string;
} {
  const pt = opts.locale === "pt-BR";
  const width = opts.width ?? 4;
  const op = opts.s ? "OR" : "XOR";
  const y = evalAlu(op, opts.a, opts.b, width);
  return {
    s: opts.s,
    op,
    y,
    formula: opts.s
      ? pt
        ? "S=1 → Y = A OR B"
        : "S=1 -> Y = A OR B"
      : pt
        ? "S=0 → Y = A XOR B"
        : "S=0 -> Y = A XOR B",
    blurb: opts.s
      ? pt
        ? "Funct/select alto direciona a faixa OR — mesmos fios A,B, fatia ALU diferente."
        : "Funct/select high steers the OR lane - same A,B wires, different ALU slice."
      : pt
        ? "Funct/select baixo direciona a faixa XOR — decode é um mux de operações."
        : "Funct/select low steers the XOR lane - decode is a mux of operations.",
    title: pt ? "Faixas de opcode RV" : "RV opcode lanes",
  };
}

export function cycleFunct(f: RvFunct): RvFunct {
  return ((f + 1) % 4) as RvFunct;
}

export function isRvCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.rv-decode" ||
    missionId === "sf.rv32i-sum" ||
    missionId === "sf.rv32i-build" ||
    missionId === "sf.rv-explain" ||
    missionId === "sf.branch-pc" ||
    missionId === "sf.datapath1" ||
    missionId === "sf.alu-bit"
  ) {
    return true;
  }
  return /rv|branch-pc|datapath/i.test(missionId);
}
