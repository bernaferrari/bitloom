import type { Locale } from "../i18n";

const COPY = {
  signals: ["Signals", "Sinais", "Signaux", "संकेत", "訊號", "信号"],
  title: ["Signal detail", "Detalhe dos sinais", "Détail des signaux", "सिग्नल का विवरण", "訊號詳細程度", "信号详细程度"],
  contextual: ["On selection", "Ao selecionar", "À la sélection", "चुनने पर", "選取時", "选择时"],
  contextualHint: ["Values stay at ports. Cable markers show direction, not bits or delay.", "Valores nos terminais. Marcadores mostram a direção, não bits ou atraso.", "Valeurs aux bornes. Les repères indiquent le sens, pas des bits ni un délai.", "मान पोर्ट पर रहते हैं। तार के चिह्न दिशा दिखाते हैं, बिट या विलंब नहीं।", "數值固定於接腳。導線標記表示方向，不代表位元或延遲。", "数值固定于引脚。导线标记表示方向，不代表比特或延迟。"],
  all: ["All signals", "Todos os sinais", "Tous les signaux", "सभी संकेत", "所有訊號", "所有信号"],
  allShort: ["All", "Todos", "Tous", "सभी", "全部", "全部"],
  allHint: ["Live port values across the circuit, with directional cable markers.", "Valores atuais no circuito. O movimento não mede atraso.", "Valeurs actuelles du circuit. Le mouvement ne mesure pas le délai.", "सर्किट में वर्तमान मान। गति विलंब नहीं मापती।", "顯示電路即時數值。動作不代表延遲量測。", "显示电路实时数值。动作不代表延迟测量。"],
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
