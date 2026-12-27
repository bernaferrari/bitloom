import type { Locale } from "../../i18n";

/**
 * Copy for the puzzle spec panel, the result strip, the tool strip and the cost readout.
 */
type Translations = readonly [string, string, string, string, string, string];

const copy = {
  spec: ["Spec", "Spec", "Fiche", "विवरण", "規格", "规格"],
  par: ["par", "par", "par", "par", "標準", "标准"],
  solved: ["Solved", "Resolvido", "Résolu", "हल हो गया", "已解出", "已解出"],
  atPar: ["at par", "no par", "au par", "par पर", "達到標準", "达到标准"],
  underPar: ["under par", "abaixo do par", "sous le par", "par से बेहतर", "優於標準", "优于标准"],
  overPar: ["over par", "acima do par", "au-dessus du par", "par से ऊपर", "高於標準", "高于标准"],
  improve: ["Improve", "Melhorar", "Améliorer", "सुधारो", "改進", "改进"],
  improveTip: ["Keep this board and look for fewer gates or less delay", "Mantenha esta placa e busque menos portas ou menos atraso", "Garde ce circuit et cherche moins de portes ou moins de délai", "यही सर्किट रखो और कम गेट या कम देरी खोजो", "保留這個電路，試著用更少的閘或更短的延遲", "保留这个电路，试着用更少的门或更短的延迟"],
  showSpec: ["Show spec", "Mostrar spec", "Afficher la fiche", "विवरण दिखाओ", "顯示規格", "显示规格"],
  hideSpec: ["Hide spec", "Ocultar spec", "Masquer la fiche", "विवरण छिपाओ", "隱藏規格", "隐藏规格"],
  rows: ["{n}/{total} rows", "{n}/{total} linhas", "{n}/{total} lignes", "{n}/{total} पंक्तियाँ", "{n}/{total} 列", "{n}/{total} 行"],
  cost: ["Cost of this board: gates, slowest path, area", "Custo desta placa: portas, caminho mais lento, área", "Coût de ce circuit : portes, chemin le plus lent, surface", "इस सर्किट की लागत: गेट, सबसे धीमा रास्ता, क्षेत्रफल", "此電路的成本：閘數、最慢路徑、面積", "此电路的成本：门数、最慢路径、面积"],
  tryRow: ["Put row {n} on the switches", "Colocar a linha {n} nas chaves", "Mettre la ligne {n} sur les interrupteurs", "पंक्ति {n} को स्विचों पर लगाओ", "將第 {n} 列套用到開關", "将第 {n} 行应用到开关"],
  chooseRow: [
    "Choose a row to test it on the circuit.",
    "Escolha uma linha para testar no circuito.",
    "Choisissez une ligne à tester sur le circuit.",
    "सर्किट पर जाँचने के लिए एक पंक्ति चुनें।",
    "選擇一列來測試電路。",
    "选择一行来测试电路。",
  ],
  compareRow: [
    "{out}={got} (expected {expected})",
    "{out}={got} (esperado {expected})",
    "{out}={got} (valeur attendue {expected})",
    "{out}={got} (अपेक्षित {expected})",
    "{out}={got}（預期 {expected}）",
    "{out}={got}（预期 {expected}）",
  ],
  expected: ["expected", "esperado", "attendu", "अपेक्षित", "預期", "预期"],
  tools: ["Tools", "Ferramentas", "Outils", "औज़ार", "工具", "工具"],
} satisfies Record<string, Translations>;

const locales: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];
export type SpecKey = keyof typeof copy;

export function specText(locale: Locale, key: SpecKey, vars?: Record<string, string | number>) {
  let text = copy[key][Math.max(0, locales.indexOf(locale))]!;
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
  return text;
}

export const SPEC_COPY_KEYS = Object.keys(copy) as SpecKey[];
