import type { Locale } from "../i18n";

const COPY = {
  signals: ["Signals", "Sinais", "Signaux", "संकेत", "訊號", "信号"],
  title: ["Signal detail", "Detalhe dos sinais", "Détail des signaux", "सिग्नल का विवरण", "訊號詳細程度", "信号详细程度"],
  contextual: ["On selection", "Ao selecionar", "À la sélection", "चुनने पर", "選取時", "选择时"],
  contextualHint: ["Select a part or wire to reveal its values and flow.", "Selecione uma peça ou fio para ver seus valores e fluxo.", "Sélectionnez un composant ou un fil pour voir ses valeurs et leur circulation.", "मान और उनका प्रवाह देखने के लिए कोई पुर्ज़ा या तार चुनें।", "選取元件或導線，查看其數值與流動。", "选择元件或导线，查看其数值与流动。"],
  all: ["All signals", "Todos os sinais", "Tous les signaux", "सभी संकेत", "所有訊號", "所有信号"],
  allShort: ["All", "Todos", "Tous", "सभी", "全部", "全部"],
  allHint: ["Show values and flow across the visible circuit.", "Mostra valores e fluxo por todo o circuito visível.", "Affiche les valeurs et leur circulation dans le circuit visible.", "दिखाई दे रहे सर्किट में मान और उनका प्रवाह दिखाएँ।", "顯示可見電路的數值與流動。", "显示可见电路的数值与流动。"],
  hidden: ["Hidden", "Ocultos", "Masqués", "छिपे हुए", "隱藏", "隐藏"],
  hiddenShort: ["Off", "Off", "Non", "बंद", "關閉", "关闭"],
  hiddenHint: ["Keep circuit colours; hide extra values and flow.", "Mantém as cores do circuito; oculta valores extras e fluxo.", "Garde les couleurs du circuit, sans valeurs supplémentaires ni circulation animée.", "सर्किट के रंग बनाए रखें; अतिरिक्त मान और उनका प्रवाह छिपाएँ।", "保留電路顏色，隱藏額外數值與流動。", "保留电路颜色，隐藏额外数值与流动。"],
  close: ["Close signal detail", "Fechar detalhe dos sinais", "Fermer le détail des signaux", "सिग्नल विवरण बंद करें", "關閉訊號詳細程度", "关闭信号详细程度"],
} as const;
const LOCALES: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];
export function signalDetailCopy(locale: Locale, key: keyof typeof COPY) {
  return COPY[key][Math.max(0, LOCALES.indexOf(locale))]!;
}

/** Voice and screen-reader users hear the visible label before the fuller mode meaning. */
export function signalTriggerLabel(locale: Locale, mode: "contextual" | "all" | "hidden") {
  if (mode === "contextual") return `${signalDetailCopy(locale, "signals")} · ${signalDetailCopy(locale, "contextual")}`;
  const short = mode === "hidden" ? "hiddenShort" : "allShort";
  return `${signalDetailCopy(locale, "signals")} ${signalDetailCopy(locale, short)} · ${signalDetailCopy(locale, mode)}`;
}
