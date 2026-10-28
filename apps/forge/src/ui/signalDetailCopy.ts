import type { Locale } from "../i18n";

const COPY = {
  signals: ["Values", "Valores", "Valeurs", "मान", "數值", "数值"],
  title: ["Show values", "Mostrar valores", "Afficher les valeurs", "मान दिखाएँ", "顯示數值", "显示数值"],
  contextual: ["On selection", "Ao selecionar", "À la sélection", "चुनने पर", "選取時", "选择时"],
  contextualHint: ["Show current values on the selected part’s pins.", "Mostra os valores atuais nos pinos da peça selecionada.", "Affiche les valeurs actuelles sur les broches sélectionnées.", "चुने गए पुर्ज़े के पिन के वर्तमान मान दिखाएँ।", "顯示選取元件接腳的目前數值。", "显示所选元件引脚的当前值。"],
  all: ["Everywhere", "Em todo lugar", "Partout", "हर जगह", "全部", "全部"],
  allShort: ["All", "Todos", "Tous", "सभी", "全部", "全部"],
  allHint: ["Label every visible pin with its current value.", "Mostra o valor atual em todos os pinos visíveis.", "Affiche la valeur actuelle sur chaque broche visible.", "हर दिखने वाले पिन पर उसका मान दिखाएँ।", "在每個可見接腳旁標示目前數值。", "在每个可见引脚旁标示当前数值。"],
  hidden: ["Off", "Desligado", "Désactivé", "बंद", "關閉", "关闭"],
  hiddenShort: ["Off", "Off", "Non", "बंद", "關閉", "关闭"],
  hiddenHint: ["Hide numeric labels. Wire colours remain visible.", "Oculta os números. As cores dos fios continuam visíveis.", "Masque les nombres. Les couleurs des fils restent visibles.", "संख्याएँ छिपाएँ। तारों के रंग दिखते रहेंगे।", "隱藏數字標籤，保留導線顏色。", "隐藏数字标签，保留导线颜色。"],
  meaning: ["Values show the simulated state. Moving markers do not measure electrical travel time.", "Os valores mostram o estado simulado. Marcadores em movimento não medem o tempo de propagação elétrica.", "Les valeurs montrent l’état simulé. Les repères mobiles ne mesurent pas le temps de propagation électrique.", "मान सिमुलेट की गई स्थिति दिखाते हैं। चलते चिह्न विद्युत यात्रा का समय नहीं मापते।", "數值表示模擬狀態。移動標記不代表實際電氣傳播時間。", "数值表示模拟状态。移动标记不代表实际电气传播时间。"],
  close: ["Close", "Fechar", "Fermer", "बंद करें", "關閉", "关闭"],
} as const;
const LOCALES: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];
export function signalDetailCopy(locale: Locale, key: keyof typeof COPY) {
  return COPY[key][Math.max(0, LOCALES.indexOf(locale))]!;
}

/** Voice and screen-reader users hear the visible label before the fuller mode meaning. */
export function signalTriggerLabel(locale: Locale, mode: "contextual" | "all" | "hidden") {
  return `${signalDetailCopy(locale, "signals")} · ${signalDetailCopy(locale, mode)}`;
}
