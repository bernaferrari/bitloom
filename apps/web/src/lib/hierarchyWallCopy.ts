/** Locale overlays for hierarchy-wall gates (MIT fold pressure). */
import type { LocaleId } from "./i18n";
import type { HierarchyGateResult } from "./foundryFloor";
import { localizeJobTitle } from "./wallMeterCopy";

const PT_BLURB: Record<string, string> = {
  'A core is composed modules — ALU/decode blocks, not one flat netlist.': 'Um núcleo é módulos compostos — blocos ALU/decode, não uma netlist plana.',
  'A folded handshake leaf keeps control from drowning in gates.': 'Uma folha de handshake dobrada evita que o controle se afogue em portas.',
  'A toggle cell folded once beats four copy-pasted FF messes.': 'Uma célula toggle dobrada uma vez vence quatro bagunças de FF copiadas.',
  'Bring at least one folded module into inventory before core sum chaos.': 'Traga ao menos um módulo dobrado ao inventário antes do caos da soma do núcleo.',
  'Compare/mux tile should be a folded block before you scale sets.': 'O tile compare/mux deve ser um bloco dobrado antes de escalar conjuntos.',
  'Controller = clocked state module + output decode — fold the state core.': 'Controlador = módulo de estado com clock + decode de saída — dobre o núcleo de estado.',
  "D must be stable around the clock edge — budget the path, don't race the edge.": 'D deve estar estável em torno da borda do clock — orce o caminho, não dispute a borda.',
  'Edge-triggered toggle is a folded FF cell — not a pile of gates without a clock story.': 'Toggle por borda é uma célula FF dobrada — não um monte de portas sem história de clock.',
  'Edge-triggered toggle is a folded FF cell — not a pile of gates without a clock.': 'Toggle por borda é uma célula FF dobrada — não um monte de portas sem clock.',
  "Flat 4-bit spaghetti won't ship — fold a bit-slice module first.": 'Espaguete plano de 4 bits não embarca — dobre primeiro um módulo bit-slice.',
  'Fold a 2:1 mux leaf; grow the tree by instancing, not redrawing.': 'Dobre uma folha MUX 2:1; cresça a árvore instanciando, não redesenhando.',
  'Fold a FF/register cell, then stamp width.': 'Dobre uma célula FF/registrador e depois carimbe a largura.',
  "Fold a storage cell; instantiate, don't redraw.": 'Dobre uma célula de armazenamento; instancie, não redesenhe.',
  'Fold a toggle/FF slice before you widen the counter.': 'Dobre um slice toggle/FF antes de alargar o contador.',
  'Fold compare/mux before scaling sets and ways.': 'Dobre compare/mux antes de escalar sets e ways.',
  'Fold the state cell; the door is a machine with a clocked core.': 'Dobre a célula de estado; a porta é uma máquina com núcleo sincronizado.',
  'If the board balloons past 14 gates flat, fold the half-adder and reuse it.': 'Se a placa passar de 14 portas planas, dobre o meio-somador e reutilize.',
  'JK is a folded sequential cell; keep the clock sacred.': 'JK é uma célula sequencial dobrada; mantenha o clock sagrado.',
  'One clocked register cell — prove hold with edge, not combo loops.': 'Uma célula registradora com clock — prove hold na borda, não com laços combinacionais.',
  'Reuse two bit-slice modules. Width is a factory problem now.': 'Reutilize dois módulos bit-slice. Largura agora é problema de fábrica.',
  'Serial is a stamped shift chain under a clock — fold the FF leaf.': 'Serial é uma cadeia de deslocamento carimbada sob clock — dobre a folha FF.',
  'Stage blocks as modules before you wire the highway.': 'Estagie blocos como módulos antes de ligar a rodovia.',
  'Stage blocks as subcircuits — the path is a pipeline of modules.': 'Estagie blocos como subcircuitos — o caminho é um pipeline de módulos.',
  'Stamp FF cells and chain Q→D — shift is width in time.': 'Carimbe células FF e encadeie Q→D — shift é largura no tempo.',
  'State cell first, then the recognizer around it.': 'Célula de estado primeiro, depois o reconhecedor em volta.',
  'Two stamped FF modules beat redrawing the chain.': 'Dois módulos FF carimbados vencem redesenhar a cadeia.',
  'Width jobs demand a folded bit-slice — not one giant flat adder.': 'Jobs de largura pedem bit-slice dobrado — não um somador gigante plano.',
};

const PT_RELIEF_LABEL: Record<string, string> = {
  "Fold module": "Dobrar módulo",
  "Place module from Foundry": "Colocar módulo da Foundry",
  "Fold selection into module": "Dobrar seleção em módulo",
};

const PT_RELIEF_HINT: Record<string, string> = {
  "Place a Foundry module from your inventory, then recheck.":
    "Coloque um módulo da Foundry do inventário e teste de novo.",
  "Fold anything solid into inventory, then place it on this job.":
    "Dobre algo sólido no inventário e coloque neste job.",
  "Select the repeated slice → Fold module → place instances.":
    "Selecione o recorte repetido → Dobrar módulo → coloque instâncias.",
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
      return `${title}: dobre ${wall.requireFoldedInventory}+ módulos no inventário da foundry primeiro. ${blurb}`;
    case "need_modules": {
      const have = /have (\d+)/.exec(result.message)?.[1] ?? "?";
      return `${title}: precisa de ${wall.requireModules}+ módulo(s) de subcircuito na placa (tem ${have}). ${blurb}`;
    }
    case "flat_cap": {
      const gates = /(\d+) gates/.exec(result.message)?.[1] ?? "?";
      return `${title}: ${gates} portas com zero módulos (teto ${wall.maxFlatGates} planas). Dobre um recorte e instancie. ${blurb}`;
    }
    case "delay_cap": {
      const m = /τ(\d+) > budget τ(\d+)/.exec(result.message);
      const d = m?.[1] ?? "?";
      const bud = m?.[2] ?? String(wall.maxDelay ?? "?");
      return `${title}: caminho crítico τ${d} > orçamento τ${bud}. Dobre lógica profunda num módulo e encurte o caminho. ${blurb}`;
    }
    case "area_cap": {
      const m = /area (\d+) > budget (\d+)/.exec(result.message);
      const a = m?.[1] ?? "?";
      const bud = m?.[2] ?? String(wall.maxArea ?? "?");
      return `${title}: área ${a} > orçamento ${bud}. Dobre estrutura repetida — largura é problema de carimbo. ${blurb}`;
    }
    default:
      return result.message;
  }
}

export function localizeHierarchyReliefLabel(label: string, locale: LocaleId = "en"): string {
  if (locale === "en") return label;
  return PT_RELIEF_LABEL[label] ?? label;
}

export function localizeHierarchyReliefHint(hint: string, locale: LocaleId = "en"): string {
  if (locale === "en") return hint;
  return PT_RELIEF_HINT[hint] ?? hint;
}
