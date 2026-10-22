import type { Locale } from "../i18n";

const COPY = {
  signals: ["Values", "Valores", "Valeurs", "मान", "數值", "数值"],
  title: ["Show values", "Mostrar valores", "Afficher les valeurs", "मान दिखाएँ", "顯示數值", "显示数值"],
  contextual: ["On selection", "Ao selecionar", "À la sélection", "चुनने पर", "選取時", "选择时"],
  contextualHint: ["Label the pins of the part you select with 0 or 1.", "Mostra 0 ou 1 nos pinos da peça selecionada.", "Affiche 0 ou 1 sur les broches de la pièce sélectionnée.", "चुने गए पुर्ज़े के पिन पर 0 या 1 दिखाएँ।", "在選取元件的接腳旁標示 0 或 1。", "在所选元件的引脚旁标示 0 或 1。"],
  all: ["Everywhere", "Em todo lugar", "Partout", "हर जगह", "全部", "全部"],
  allShort: ["All", "Todos", "Tous", "सभी", "全部", "全部"],
  allHint: ["Label every visible pin with its current value.", "Mostra o valor atual em todos os pinos visíveis.", "Affiche la valeur actuelle sur chaque broche visible.", "हर दिखने वाले पिन पर उसका मान दिखाएँ।", "在每個可見接腳旁標示目前數值。", "在每个可见引脚旁标示当前数值。"],
  hidden: ["Off", "Desligado", "Désactivé", "बंद", "關閉", "关闭"],
  hiddenShort: ["Off", "Off", "Non", "बंद", "關閉", "关闭"],
  hiddenHint: ["Wire colour shows every value: lit is 1, dark is 0.", "A cor do fio mostra cada valor: aceso é 1, apagado é 0.", "La couleur du fil montre chaque valeur : allumé = 1, sombre = 0.", "तार का रंग हर मान दिखाता है: चमकता 1, अँधेरा 0।", "導線顏色就是數值：亮是 1，暗是 0。", "导线颜色就是数值：亮是 1，暗是 0。"],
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
