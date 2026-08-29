/**
 * CISC micro-op / decode-cost coach — x86 surface vs fixed RV (MIT arch spine).
 * Pedagogical decomposition, not a real decoder.
 */

import type { LocaleId } from "./i18n";

export type MicroCaseId = "add_reg" | "load_rm" | "jcc_fuse";

export type MicroOp = { id: string; label: string; note: string };

export type MicroSnap = {
  caseId: MicroCaseId;
  title: string;
  x86Surface: string;
  microOps: MicroOp[];
  rvAnalog: string;
  decodeCost: "low" | "mid" | "high";
  blurb: string;
  takeaway: string;
};

type CaseBase = {
  title: string;
  x86Surface: string;
  rvAnalog: string;
  decodeCost: "low" | "mid" | "high";
};

const BASE: Record<MicroCaseId, CaseBase> = {
  add_reg: {
    title: "Reg-reg ADD",
    x86Surface: "add rax, rbx",
    rvAnalog: "add x1, x1, x2  (fixed 32-bit, single simple op)",
    decodeCost: "low",
  },
  load_rm: {
    title: "Mem-src ADD",
    x86Surface: "add rax, [rbx+8]",
    rvAnalog: "ld + add  (two explicit RV ops; programmer names the split)",
    decodeCost: "mid",
  },
  jcc_fuse: {
    title: "Compare + branch",
    x86Surface: "cmp rax,0 / jne L",
    rvAnalog: "bne x1, x0, L  (compare-and-branch fused in the ISA)",
    decodeCost: "high",
  },
};

const TITLE_PT: Record<MicroCaseId, string> = {
  add_reg: "ADD reg-reg",
  load_rm: "ADD com memória",
  jcc_fuse: "Compare + desvio",
};

const RV_PT: Record<MicroCaseId, string> = {
  add_reg: "add x1, x1, x2  (32 bits fixos, uma op simples)",
  load_rm: "ld + add  (duas ops RV explícitas; o asm nomeia a divisão)",
  jcc_fuse: "bne x1, x0, L  (compare-e-desvio fundidos na ISA)",
};

const COPY: Record<
  MicroCaseId,
  {
    en: { blurb: string; takeaway: string; ops: { label: string; note: string }[] };
    pt: { blurb: string; takeaway: string; ops: { label: string; note: string }[] };
  }
> = {
  add_reg: {
    en: {
      blurb:
        "Even on x86, the friendly case collapses to one µop on Living Device — complexity hides in the other forms.",
      takeaway:
        "CISC surface ≠ CISC execute when the frontend rewrites to RISC-like µops on Living Device.",
      ops: [{ label: "ADD", note: "Integer ALU — one µop when operands are registers." }],
    },
    pt: {
      blurb:
        "Mesmo no x86, o caso amigável vira um µop no Dispositivo Vivo — a complexidade se esconde nas outras formas.",
      takeaway:
        "Superfície CISC ≠ execução CISC quando o frontend reescreve em µops estilo RISC no Dispositivo Vivo.",
      ops: [{ label: "ADD", note: "ALU inteira — um µop quando os operandos são registradores." }],
    },
  },
  load_rm: {
    en: {
      blurb:
        "One x86 instruction became load→add on Living Device. Variable forms force decode/rename work RV pays in the asm.",
      takeaway:
        "Memory operands explode into multi-µop sequences on Living Device — decode cost is real.",
      ops: [
        { label: "LOAD", note: "AGU + cache read of [rbx+8]." },
        { label: "ADD", note: "ALU uses load result + rax." },
      ],
    },
    pt: {
      blurb:
        "Uma instrução x86 virou load→add no Dispositivo Vivo. Formas variáveis forçam decode/rename; no RV o asm já nomeia a divisão.",
      takeaway:
        "Operandos de memória explodem em sequências multi-µop no Dispositivo Vivo — custo de decode é real.",
      ops: [
        { label: "LOAD", note: "AGU + leitura de cache de [rbx+8]." },
        { label: "ADD", note: "ALU usa resultado do load + rax." },
      ],
    },
  },
  jcc_fuse: {
    en: {
      blurb:
        "x86 splits flag write and redirect; RV often folds compare into the branch opcode on Living Device.",
      takeaway:
        "ISA shape moves complexity between software, decode, and the Living Device branch unit.",
      ops: [
        { label: "SUB/CMP", note: "Flags from rax−0 (or test)." },
        { label: "JCC", note: "Branch on flags — may fuse with cmp on some cores." },
      ],
    },
    pt: {
      blurb:
        "x86 separa escrita de flags e redirect; RV costuma fundir o compare no opcode de branch no Dispositivo Vivo.",
      takeaway:
        "A forma da ISA move complexidade entre software, decode e a unidade de branch do Dispositivo Vivo.",
      ops: [
        { label: "SUB/CMP", note: "Flags de rax−0 (ou test)." },
        { label: "JCC", note: "Branch nas flags — pode fundir com cmp em alguns cores." },
      ],
    },
  },
};

export function buildMicroSnap(caseId: MicroCaseId, locale: LocaleId = "en"): MicroSnap {
  const b = BASE[caseId];
  const c = locale === "pt-BR" ? COPY[caseId].pt : COPY[caseId].en;
  return {
    caseId,
    title: locale === "pt-BR" ? TITLE_PT[caseId] : b.title,
    x86Surface: b.x86Surface,
    rvAnalog: locale === "pt-BR" ? RV_PT[caseId] : b.rvAnalog,
    decodeCost: b.decodeCost,
    blurb: c.blurb,
    takeaway: c.takeaway,
    microOps: c.ops.map((op, i) => ({
      id: `u${i + 1}`,
      label: op.label,
      note: op.note,
    })),
  };
}

export function nextMicroCase(id: MicroCaseId): MicroCaseId {
  const order: MicroCaseId[] = ["add_reg", "load_rm", "jcc_fuse"];
  return order[(order.indexOf(id) + 1) % order.length]!;
}

export function isMicroCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.x86-micro" ||
    missionId === "sf.path-synth" ||
    missionId === "sf.rv-explain" ||
    missionId === "sf.datapath1"
  ) {
    return true;
  }
  return /x86|micro-?op|cisc|decode/i.test(missionId);
}
