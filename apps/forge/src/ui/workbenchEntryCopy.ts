import { tx, type Locale, type Text } from "../i18n";

const COPY = {
  title: { en: "Start with one part", pt: "Comece com uma peça", fr: "Commencez par un composant", hi: "एक पुर्ज़े से शुरू करें", "zh-TW": "從一個元件開始", "zh-CN": "从一个元件开始" },
  body: { en: "Add a switch, a light, or a gate. Connect their ports and see what happens.", pt: "Adicione um interruptor, uma luz ou uma porta. Conecte os terminais e veja o que acontece.", fr: "Ajoutez un interrupteur, une lampe ou une porte. Reliez leurs bornes et observez le résultat.", hi: "एक स्विच, लाइट या गेट जोड़ें। उनके पोर्ट जोड़कर देखें क्या होता है।", "zh-TW": "新增開關、燈或邏輯閘。連接接腳，看看會發生什麼。", "zh-CN": "添加开关、灯或逻辑门。连接引脚，看看会发生什么。" },
  starter: { en: "Try an AND circuit", pt: "Experimente um circuito AND", fr: "Essayer un circuit AND", hi: "AND सर्किट आज़माएँ", "zh-TW": "試試 AND 電路", "zh-CN": "试试 AND 电路" },
  starterHint: { en: "Light Y needs both switches. One Undo returns to blank.", pt: "Y acende com os dois interruptores. Desfazer volta à tela vazia.", fr: "Y s’allume avec les deux interrupteurs. Annuler rend le canevas vide.", hi: "दोनों स्विच से Y जलता है। एक बार पूर्ववत करने पर कैनवास खाली होता है।", "zh-TW": "兩個開關都開啟時，Y 會亮起。復原即可回到空白。", "zh-CN": "两个开关都开启时，Y 会亮起。撤销即可回到空白。" },
  canvasHint: { en: "Double-click empty canvas to add there.", pt: "Clique duas vezes na área vazia para adicionar ali.", fr: "Double-cliquez sur le canevas vide pour y ajouter un composant.", hi: "वहीं जोड़ने के लिए खाली कैनवास पर दो बार क्लिक करें।", "zh-TW": "在空白畫布上按兩下，即可在該處新增。", "zh-CN": "在空白画布上双击，即可在该处添加。" },
  properties: { en: "Inspect", pt: "Inspecionar", fr: "Inspecter", hi: "जाँचें", "zh-TW": "檢視", "zh-CN": "检查" },
  close: { en: "Close panel", pt: "Fechar painel", fr: "Fermer le panneau", hi: "पैनल बंद करें", "zh-TW": "關閉面板", "zh-CN": "关闭面板" },
  panel: { en: "Workbench panel", pt: "Painel de trabalho", fr: "Panneau de travail", hi: "कार्य पैनल", "zh-TW": "工作面板", "zh-CN": "工作面板" },
  stats: { en: "Circuit statistics", pt: "Estatísticas do circuito", fr: "Statistiques du circuit", hi: "सर्किट के आँकड़े", "zh-TW": "電路統計", "zh-CN": "电路统计" },
} satisfies Record<string, Text>;

export const workbenchEntryCopy = (locale: Locale, key: keyof typeof COPY) => tx(COPY[key], locale);
