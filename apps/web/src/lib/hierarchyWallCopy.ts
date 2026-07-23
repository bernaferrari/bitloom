/** Locale overlays for hierarchy-wall gates (MIT fold pressure). */
import type { LocaleId } from "./i18n";
import type { HierarchyGateResult } from "./foundryFloor";
import { localizeJobTitle } from "./wallMeterCopy";

const PT_BLURB: Record<string, string> = {
  "If the board balloons past 14 gates flat, Make Chip the half-adder and stamp it.": "Se a placa passar de 14 portas planas, faça Make Chip do meio-somador e carimbe.",
  "A toggle cell sealed once with Make Chip beats four copy-pasted FF messes.": "Uma célula toggle selada uma vez com Make Chip vence quatro bagunças de FF coladas.",
  "Make Chip a toggle/FF slice before you widen the counter.": "Faça Make Chip de uma fatia toggle/FF antes de alargar o contador.",
  "Make Chip a 2:1 mux leaf; grow the tree by stamping, not redrawing.": "Faça Make Chip de uma folha mux 2:1; cresça a árvore carimbando, não redesenhando.",
  "Width jobs demand a Make Chip bit-slice — not one giant flat adder.": "Jobs de largura pedem um bit-slice Make Chip — não um somador plano gigante.",
  "Make Chip a FF/register cell, then stamp width.": "Faça Make Chip de uma célula FF/registrador e carimbe a largura.",
  "Flat 4-bit spaghetti won't ship — Make Chip a bit-slice first.": "Espaguete plano de 4 bits não embarca — faça Make Chip de um bit-slice primeiro.",
  "Reuse two stamped bit-slice chips. Width is a factory problem now.": "Reutilize dois chips bit-slice carimbados. Largura agora é problema de fábrica.",
  "Make Chip a storage cell; stamp instances, don't redraw.": "Faça Make Chip de uma célula de armazenamento; carimbe instâncias, não redesenhe.",
  "Stage blocks as sealed chips before you wire the highway.": "Estagie blocos como chips selados antes de ligar a rodovia.",
  "Stage blocks as sealed chips — the path is a pipeline of chips.": "Estagie blocos como chips selados — o caminho é um pipeline de chips.",
  "Make Chip compare/mux before scaling sets and ways.": "Faça Make Chip de compare/mux antes de escalar sets e ways.",
  "Compare/mux tile should be a sealed chip before you scale sets.": "O tile compare/mux deve ser um chip selado antes de escalar sets.",
  "A sealed handshake chip keeps control from drowning in gates.": "Um chip de handshake selado impede o controle de se afogar em portas.",
  "Bring at least one sealed chip into inventory before core sum chaos.": "Traga ao menos um chip selado ao inventário antes do caos da soma do core.",
  "A core is composed chips — ALU/decode blocks, not one flat netlist.": "Um núcleo é chips compostos — blocos ALU/decode, não uma netlist plana.",
  "Edge-triggered toggle is a sealed FF chip — not a pile of gates without a clock.": "Toggle por borda é um chip FF selado — não um monte de portas sem clock.",
  "Make Chip the state cell; the door is a machine with a clocked core.": "Faça Make Chip da célula de estado; a porta é uma máquina com núcleo clockado.",
  "Stamp FF chips and chain Q→D — shift is width in time.": "Carimbe chips FF e encadeie Q→D — deslocamento é largura no tempo.",
  "Two stamped FF chips beat redrawing the chain.": "Dois chips FF carimbados vencem redesenhar a cadeia.",
  "One clocked register chip — prove hold with edge, not combo loops.": "Um chip registrador clockado — prove hold com borda, não loops combinacionais.",
  "D must be stable around the clock edge — budget the path, don't race the edge.": "D deve estar estável em torno da borda do clock — orce o caminho, não dispute a borda.",
  "JK is a sealed sequential chip; keep the clock sacred.": "JK é um chip sequencial selado; mantenha o clock sagrado.",
  "State chip first, then the recognizer around it.": "Chip de estado primeiro, depois o reconhecedor em volta.",
  "Controller = clocked state chip + output decode — Make Chip the state core.": "Controlador = chip de estado clockado + decode de saída — faça Make Chip do núcleo de estado.",
  "Serial is a stamped shift chain under a clock — Make Chip the FF leaf.": "Serial é uma cadeia de deslocamento carimbada sob clock — faça Make Chip da folha FF.",
};

export function localizeHierarchyMessage(
  result: HierarchyGateResult,
  locale: LocaleId = "en",
): string {
  if (result.ok) return "";
  if (locale === "en") return result.message;
  const wall = result.wall;
  const title = localizeJobTitle(wall.jobTitle, locale);
  const blurb = PT_BLURB[wall.wallBlurb] ?? wall.wallBlurb;
  switch (result.code) {
    case "need_inventory":
      return `${title}: faça Make Chip de ${wall.requireFoldedInventory}+ chips no inventário primeiro. ${blurb}`;
    case "need_modules": {
      const have = /have (\d+)/.exec(result.message)?.[1] ?? "?";
      return `${title}: precisa de ${wall.requireModules}+ chip(s) de subcircuito na placa (tem ${have}). ${blurb}`;
    }
    case "flat_cap": {
      const gates = /(\d+) gates/.exec(result.message)?.[1] ?? "?";
      return `${title}: ${gates} portas com zero chips (teto ${wall.maxFlatGates} planas). Faça Make Chip de um recorte e carimbe. ${blurb}`;
    }
    case "delay_cap": {
      const m = /τ(\d+) > budget τ(\d+)/.exec(result.message);
      const d = m?.[1] ?? "?";
      const bud = m?.[2] ?? String(wall.maxDelay ?? "?");
      return `${title}: caminho crítico τ${d} > orçamento τ${bud}. Faça Make Chip da lógica profunda e encurte o caminho. ${blurb}`;
    }
    case "area_cap": {
      const m = /area (\d+) > budget (\d+)/.exec(result.message);
      const a = m?.[1] ?? "?";
      const bud = m?.[2] ?? String(wall.maxArea ?? "?");
      return `${title}: área ${a} > orçamento ${bud}. Faça Make Chip da estrutura repetida — largura é problema de carimbo. ${blurb}`;
    }
    default:
      return result.message;
  }
}

const PT_RELIEF_LABEL: Record<string, string> = {
  "Make Chip": "Make Chip",
  "Stamp chip from inventory": "Carimbar chip do inventário",
  "Make Chip from selection": "Make Chip a partir da seleção",
};
const PT_RELIEF_HINT: Record<string, string> = {
  "Stamp a chip from your inventory, then recheck.": "Carimbe um chip do inventário e teste de novo.",
  "Make Chip anything solid into inventory, then stamp it on this job.": "Faça Make Chip de qualquer coisa sólida no inventário e carimbe neste job.",
  "Select the repeated slice → Make Chip → stamp instances.": "Selecione o recorte repetido → Make Chip → carimbe instâncias.",
};

export function localizeHierarchyReliefLabel(label: string, locale: LocaleId = "en"): string {
  if (locale === "en") return label;
  return PT_RELIEF_LABEL[label] ?? label;
}

export function localizeHierarchyReliefHint(hint: string, locale: LocaleId = "en"): string {
  if (locale === "en") return hint;
  return PT_RELIEF_HINT[hint] ?? hint;
}
