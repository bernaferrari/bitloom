import type { LocaleId } from "../../lib/i18n";
import type { WireCrossingAnalysis, WireCrossingBlockedReason } from "./wireCrossing";

const REASONS: Record<WireCrossingBlockedReason, readonly [string, string]> = {
  selection: [
    "Select two crossing wires to join or separate them.",
    "Selecione dois fios cruzados para uni-los ou separá-los.",
  ],
  missing: ["A selected wire no longer exists.", "Um fio selecionado não existe mais."],
  permission: [
    "Editing access is required to change this crossing.",
    "É necessário acesso de edição para alterar este cruzamento.",
  ],
  locked: [
    "Unlock the floor and connected parts to change this crossing.",
    "Desbloqueie o andar e as peças conectadas para alterar este cruzamento.",
  ],
  hidden: [
    "Show this floor before changing its crossing.",
    "Exiba este andar antes de alterar o cruzamento.",
  ],
  floors: [
    "Wires on different floors stay separate. Route a connection between them explicitly.",
    "Fios em andares diferentes ficam separados. Crie uma conexão explícita entre eles.",
  ],
  width: [
    "These wires have different widths. Use a splitter to connect their bits.",
    "Estes fios têm larguras diferentes. Use um divisor para conectar seus bits.",
  ],
  "bus-tap": [
    "Connect tapped bits through their splitter pins.",
    "Conecte os bits derivados pelos pinos do divisor.",
  ],
  "no-crossing": ["These two wires do not cross.", "Estes dois fios não se cruzam."],
  ambiguous: [
    "These routes overlap or cross more than once. Select a single crossing.",
    "Estes trajetos se sobrepõem ou se cruzam mais de uma vez. Escolha um único cruzamento.",
  ],
  terminal: [
    "This point is a wire endpoint. Reconnect its endpoint to change the connection.",
    "Este ponto é uma extremidade de fio. Reconecte a extremidade para alterar a conexão.",
  ],
  branches: [
    "Other wires meet here. Separate their branches before changing this crossing.",
    "Outros fios se encontram aqui. Separe suas ramificações antes de alterar o cruzamento.",
  ],
  "connected-elsewhere": [
    "These wires already share a connection elsewhere.",
    "Estes fios já compartilham uma conexão em outro ponto.",
  ],
};

export function wireCrossingCopy(
  analysis: WireCrossingAnalysis,
  locale: LocaleId,
): Readonly<{
  label: string;
  description: string;
  status: string;
}> {
  const pt = locale === "pt-BR";
  if (analysis.kind === "blocked") {
    const description = REASONS[analysis.reason][pt ? 1 : 0];
    return { label: pt ? "Cruzamento" : "Crossing", description, status: description };
  }
  if (analysis.kind === "join")
    return {
      label: pt ? "Unir cruzamento" : "Join crossing",
      description: pt
        ? "Adicionar uma junção aqui. Ambos os fios passam a compartilhar o mesmo sinal."
        : "Add a junction here. Both wires will share one signal.",
      status: pt
        ? "Cruzamento unido. Ambos os fios compartilham uma junção. Desfaça para separá-los."
        : "Crossing joined. Both wires share a junction. Undo to separate them.",
    };
  return {
    label: pt ? "Manter separados" : "Keep separate",
    description: pt
      ? "Remover apenas esta junção. O cruzamento deixa de conectar estes fios."
      : "Remove only this junction. This crossing will no longer connect these wires.",
    status: pt
      ? "Junção removida. Os fios cruzados estão separados. Desfaça para uni-los."
      : "Junction removed. The crossing wires are separate. Undo to rejoin them.",
  };
}
