import { tx, type Locale, type Text } from "../i18n";

const COPY = {
  tools: { en: "Tools", pt: "Ferramentas", fr: "Outils", hi: "उपकरण", "zh-TW": "工具", "zh-CN": "工具" },
  analyze: { en: "Analyze", pt: "Analisar", fr: "Analyser", hi: "विश्लेषण", "zh-TW": "分析", "zh-CN": "分析" },
  circuitDetails: { en: "Circuit details", pt: "Detalhes do circuito", fr: "Détails du circuit", hi: "सर्किट विवरण", "zh-TW": "電路詳細資料", "zh-CN": "电路详情" },
  board: { en: "Board", pt: "Placa", fr: "Carte", hi: "बोर्ड", "zh-TW": "電路板", "zh-CN": "电路板" },
  closeAnalysis: { en: "Close analysis", pt: "Fechar análise", fr: "Fermer l’analyse", hi: "विश्लेषण बंद करें", "zh-TW": "關閉分析", "zh-CN": "关闭分析" },
  panels: {
    en: "Panels",
    pt: "Painéis",
    fr: "Panneaux",
    hi: "पैनल",
    "zh-TW": "面板",
    "zh-CN": "面板",
  },
  live: {
    en: "Live",
    pt: "Ao vivo",
    fr: "En direct",
    hi: "लाइव",
    "zh-TW": "即時",
    "zh-CN": "实时",
  },
  liveHint: {
    en: "Switches update immediately",
    pt: "As chaves atualizam imediatamente",
    fr: "Les interrupteurs réagissent immédiatement",
    hi: "स्विच तुरंत अपडेट होते हैं",
    "zh-TW": "開關會立即更新",
    "zh-CN": "开关会立即更新",
  },
  options: {
    en: "Project options",
    pt: "Opções do projeto",
    fr: "Options du projet",
    hi: "प्रोजेक्ट विकल्प",
    "zh-TW": "專案選項",
    "zh-CN": "项目选项",
  },
  project: {
    en: "Project",
    pt: "Projeto",
    fr: "Projet",
    hi: "प्रोजेक्ट",
    "zh-TW": "專案",
    "zh-CN": "项目",
  },
  language: {
    en: "Language",
    pt: "Idioma",
    fr: "Langue",
    hi: "भाषा",
    "zh-TW": "語言",
    "zh-CN": "语言",
  },
  slow: {
    en: "Slow propagation",
    pt: "Propagação lenta",
    fr: "Propagation lente",
    hi: "धीमा प्रसार",
    "zh-TW": "慢速傳播",
    "zh-CN": "慢速传播",
  },
  nextGate: { en: "Next gate step", pt: "Próxima etapa lógica", fr: "Étape logique suivante", hi: "अगला गेट चरण", "zh-TW": "下一邏輯步驟", "zh-CN": "下一逻辑步骤" },
  propagationHint: {
    en: "One logical propagation step. Drawn wire length does not set the delay.",
    pt: "Uma etapa de propagação lógica. O comprimento desenhado do fio não define o atraso.",
    fr: "Une étape de propagation logique. La longueur dessinée du fil ne fixe pas le délai.",
    hi: "लॉजिक प्रसार का एक चरण। खींचे गए तार की लंबाई देरी तय नहीं करती।",
    "zh-TW": "推進一個邏輯傳播步驟。繪製的導線長度不決定延遲。",
    "zh-CN": "推进一个逻辑传播步骤。绘制的导线长度不决定延迟。",
  },
  placing: {
    en: "Placing {part}",
    pt: "Posicionando {part}",
    fr: "Placement de {part}",
    hi: "{part} रख रहे हैं",
    "zh-TW": "正在放置 {part}",
    "zh-CN": "正在放置 {part}",
  },
  placeHint: {
    en: "Click or tap the canvas to place",
    pt: "Clique ou toque na tela para posicionar",
    fr: "Cliquez ou touchez le canevas pour placer",
    hi: "रखने के लिए कैनवास पर क्लिक या टैप करें",
    "zh-TW": "點按畫布以放置",
    "zh-CN": "点按画布以放置",
  },
} satisfies Record<string, Text>;

export function editorChromeCopy(
  locale: Locale,
  key: keyof typeof COPY,
  vars?: Record<string, string>,
) {
  return tx(COPY[key], locale).replace(
    /\{(\w+)\}/g,
    (match, name: string) => vars?.[name] ?? match,
  );
}
