/**
 * Path synthesis oral coach — connect ALU · timing · hazard (MIT exit ticket).
 * Case prompts with model answers — not a free-response grader.
 */

import type { LocaleId } from "./i18n";

export type PathSynthId = "alu_select" | "setup_period" | "load_use";

export type PathSynthSnap = {
  id: PathSynthId;
  prompt: string;
  model: string;
  checklist: string[];
  blurb: string;
  title: string;
};

type CaseCopy = {
  title: string;
  prompt: string;
  model: string;
  checklist: string[];
  blurb: string;
};

const CASES: Record<PathSynthId, { en: CaseCopy; pt: CaseCopy }> = {
  alu_select: {
    en: {
      title: "ALU select",
      prompt: "How does a single OP/control bit choose XOR vs OR on the same A,B wires?",
      model:
        "OP steers a mux of function lanes on Living Device. Same operands fan into XOR and OR; the mux picks which result becomes Y. Decode is control, not a second arithmetic unit.",
      checklist: [
        "OP is mux select / control",
        "A,B shared across lanes",
        "Y is one selected function",
      ],
      blurb:
        "Datapath reuse on Living Device — width grows the buses, not the number of OP stories.",
    },
    pt: {
      title: "Select da ALU",
      prompt: "Como um único bit OP/controle escolhe XOR vs OR nos mesmos fios A,B?",
      model:
        "OP direciona um mux de faixas de função no Dispositivo Vivo. Os mesmos operandos alimentam XOR e OR; o mux escolhe qual resultado vira Y. Decode é controle, não uma segunda unidade aritmética.",
      checklist: [
        "OP é select/controle do mux",
        "A,B compartilhados entre faixas",
        "Y é uma função selecionada",
      ],
      blurb:
        "Reúso do caminho de dados no Dispositivo Vivo — a largura cresce os barramentos, não o número de histórias de OP.",
    },
  },
  setup_period: {
    en: {
      title: "Timing contract",
      prompt: "State one setup or hold constraint and what a longer clock period buys you.",
      model:
        "Setup: D must be stable t_su before the rising edge so the FF samples the intended value. A longer period gives combinational logic more time to settle before that edge — it does not relax hold (hold is post-edge).",
      checklist: [
        "Setup is pre-edge stability",
        "Hold is post-edge stability",
        "Period helps setup, not hold",
      ],
      blurb: "Clocks don't forgive — Living Device timing is an edge neighborhood contract.",
    },
    pt: {
      title: "Contrato de timing",
      prompt: "Cite uma restrição de setup ou hold e o que um período de clock maior compra.",
      model:
        "Setup: D deve estar estável t_su antes da borda de subida para o FF amostrar o valor certo. Um período maior dá mais tempo à lógica combinacional assentarem antes dessa borda — não relaxa hold (hold é pós-borda).",
      checklist: [
        "Setup é estabilidade pré-borda",
        "Hold é estabilidade pós-borda",
        "Período ajuda setup, não hold",
      ],
      blurb: "Clocks não perdoam — timing do Dispositivo Vivo é contrato da vizinhança da borda.",
    },
  },
  load_use: {
    en: {
      title: "Pipe hazard",
      prompt: "Why can a load followed by a dependent use force a bubble even with forwarding?",
      model:
        "Load data isn't available until late MEM. The next instruction needs it in EX one cycle earlier than forwarding can provide from MEM→EX for that pair. Interlock inserts a stall (bubble) so EX waits for the load result.",
      checklist: [
        "Load result arrives in MEM",
        "Use needs it in EX earlier",
        "Stall/bubble or schedule around it",
      ],
      blurb:
        "Forwarding isn't magic on Living Device — some producer→consumer gaps are structural.",
    },
    pt: {
      title: "Risco de pipe",
      prompt:
        "Por que um load seguido de uso dependente pode forçar bolha mesmo com encaminhamento?",
      model:
        "O dado do load só fica disponível no fim de MEM. A próxima instrução precisa dele em EX um ciclo antes do que o encaminhamento MEM→EX consegue entregar nesse par. O interlock insere pausa (bolha) para EX esperar o resultado do load.",
      checklist: [
        "Resultado do load chega em MEM",
        "Uso precisa dele em EX antes",
        "Pausa/bolha ou agende em volta",
      ],
      blurb:
        "Encaminhamento não é mágica no Dispositivo Vivo — alguns gaps produtor→consumidor são estruturais.",
    },
  },
};

export function buildPathSynthSnap(id: PathSynthId, locale: LocaleId = "en"): PathSynthSnap {
  const c = locale === "pt-BR" ? CASES[id].pt : CASES[id].en;
  return { id, ...c };
}

export function nextPathSynth(id: PathSynthId): PathSynthId {
  const order: PathSynthId[] = ["alu_select", "setup_period", "load_use"];
  return order[(order.indexOf(id) + 1) % order.length]!;
}

export function isPathSynthCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (missionId === "sf.path-synth" || missionId === "sf.gate1-boss") return true;
  return /path-synth|path.?synthesis|exit.?ticket/i.test(missionId);
}
