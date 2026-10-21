import type { Locale } from "../i18n";

type Translations = readonly [string, string, string, string, string, string];
const copy = {
  title: ["Live signals", "Sinais ao vivo", "Signaux en direct", "लाइव सिग्नल", "即時訊號", "实时信号"],
  settings: ["Component settings", "Configurações da peça", "Réglages du composant", "पुर्ज़े की सेटिंग", "元件設定", "元件设置"],
  trace: ["Trace connections", "Seguir conexões", "Suivre les connexions", "कनेक्शन का पता लगाएँ", "追蹤接線", "追踪接线"],
  portDetails: ["Port details", "Detalhes das portas", "Détails des ports", "पोर्ट विवरण", "接腳詳情", "引脚详情"],
  drivenByParent: ["Driven by the parent circuit. Change its source outside this chip.", "Controlado pelo circuito principal. Altere a fonte fora deste chip.", "Piloté par le circuit parent. Modifie sa source à l’extérieur de cette puce.", "मूल सर्किट से संचालित। इस चिप के बाहर इसका स्रोत बदलें।", "由上層電路驅動。請在此晶片外部變更其來源。", "由上层电路驱动。请在此芯片外部更改其来源。"],
  format: ["Signal value format", "Formato dos valores dos sinais", "Format des valeurs des signaux", "सिग्नल मान का प्रारूप", "訊號值格式", "信号值格式"],
  auto: ["Auto", "Auto", "Auto", "स्वतः", "自動", "自动"],
  binary: ["Binary", "Binário", "Binaire", "बाइनरी", "二進位", "二进制"],
  hex: ["Hex", "Hex", "Hex", "हेक्स", "十六進位", "十六进制"],
  decimal: ["Decimal", "Decimal", "Décimal", "दशमलव", "十進位", "十进制"],
  unknownFormat: ["Unknown bits stay in binary so you can see exactly what is missing.", "Bits desconhecidos ficam em binário para mostrar exatamente o que falta.", "Les bits inconnus restent en binaire pour voir exactement ce qui manque.", "अज्ञात बिट बाइनरी में रहते हैं ताकि आप देख सकें कि क्या अज्ञात है।", "未知位元保留二進位顯示，讓你看清楚哪些位元尚未確定。", "未知位保留二进制显示，让你看清哪些位尚未确定。"],
  input: ["Input", "Entrada", "Entrée", "इनपुट", "輸入", "输入"],
  output: ["Output", "Saída", "Sortie", "आउटपुट", "輸出", "输出"],
  bit: ["1 bit", "1 bit", "1 bit", "1 बिट", "1 位元", "1 位"],
  bits: ["{n} bits", "{n} bits", "{n} bits", "{n} बिट", "{n} 位元", "{n} 位"],
  value: ["{part} {port} value", "Valor de {part} {port}", "Valeur de {part} {port}", "{part} {port} का मान", "{part} {port} 的值", "{part} {port} 的值"],
  from: ["From {name} · {port}", "De {name} · {port}", "Depuis {name} · {port}", "{name} · {port} से", "來自 {name} · {port}", "来自 {name} · {port}"],
  to: ["To {name} · {port}", "Para {name} · {port}", "Vers {name} · {port}", "{name} · {port} को", "前往 {name} · {port}", "前往 {name} · {port}"],
  inspect: ["Inspect {name}, port {port}", "Inspecionar {name}, porta {port}", "Inspecter {name}, port {port}", "{name}, पोर्ट {port} देखें", "檢查 {name}，接腳 {port}", "检查 {name}，引脚 {port}"],
  unconnected: ["No source connected", "Sem fonte conectada", "Aucune source connectée", "कोई स्रोत जुड़ा नहीं है", "尚未連接來源", "尚未连接来源"],
  unused: ["No destinations yet", "Ainda sem destinos", "Aucune destination", "अभी कोई गंतव्य नहीं", "尚無目的地", "尚无目标"],
  defaultInput: ["Uses its default input", "Usa o valor padrão da entrada", "Utilise l’entrée par défaut", "डिफ़ॉल्ट इनपुट का उपयोग", "使用預設輸入", "使用默认输入"],
  unknown: ["X means this signal is not fully known.", "X indica um sinal ainda não totalmente conhecido.", "X indique un signal partiellement inconnu.", "X का अर्थ है कि सिग्नल पूरी तरह ज्ञात नहीं है।", "X 表示訊號尚未完全確定。", "X 表示信号尚未完全确定。"],
  bitwise: ["Applies separately to each bit position.", "Aplica-se separadamente a cada posição de bit.", "S’applique séparément à chaque position de bit.", "हर बिट स्थान पर अलग से लागू होता है।", "分別套用到每一個位元位置。", "分别应用到每一个位位置。"],
  mismatch: ["{from}-bit source → {to}-bit input. Match bit widths, or add a splitter or merger.", "Fonte de {from} bits → entrada de {to} bits. Iguale as larguras ou adicione um separador ou agrupador.", "Source de {from} bits → entrée de {to} bits. Fais correspondre les largeurs, ou ajoute un séparateur ou un regroupeur.", "{from}-बिट स्रोत → {to}-बिट इनपुट। बिट चौड़ाई मिलाएँ, या स्प्लिटर या मर्जर जोड़ें।", "{from} 位元來源 → {to} 位元輸入。請使用相同位寬，或加入分離器或合併器。", "{from} 位来源 → {to} 位输入。请使用相同位宽，或加入分离器或合并器。"],
  moreConnections: ["{n} more connections", "Mais {n} conexões", "{n} autres connexions", "{n} और कनेक्शन", "另外 {n} 條連線", "另外 {n} 条连接"],
  morePorts: ["{n} more ports", "Mais {n} portas", "{n} autres ports", "{n} और पोर्ट", "另外 {n} 個接腳", "另外 {n} 个引脚"],
  truthTable: ["Explore the truth table", "Explorar a tabela verdade", "Explorer la table de vérité", "ट्रुथ टेबल देखें", "探索真值表", "探索真值表"],
  and: ["Outputs 1 when every input is 1.", "Produz 1 quando todas as entradas são 1.", "Produit 1 quand toutes les entrées valent 1.", "हर इनपुट 1 होने पर आउटपुट 1 होता है।", "所有輸入都是 1 時，輸出為 1。", "所有输入都是 1 时，输出为 1。"],
  nand: ["Outputs 0 only when every input is 1.", "Produz 0 somente quando todas as entradas são 1.", "Produit 0 seulement quand toutes les entrées valent 1.", "सिर्फ़ हर इनपुट 1 होने पर आउटपुट 0 होता है।", "只有所有輸入都是 1 時，輸出才為 0。", "只有所有输入都是 1 时，输出才为 0。"],
  or: ["Outputs 1 when at least one input is 1.", "Produz 1 quando pelo menos uma entrada é 1.", "Produit 1 quand au moins une entrée vaut 1.", "कम से कम एक इनपुट 1 होने पर आउटपुट 1 होता है।", "至少有一個輸入為 1 時，輸出為 1。", "至少有一个输入为 1 时，输出为 1。"],
  nor: ["Outputs 1 only when every input is 0.", "Produz 1 somente quando todas as entradas são 0.", "Produit 1 seulement quand toutes les entrées valent 0.", "सिर्फ़ हर इनपुट 0 होने पर आउटपुट 1 होता है।", "只有所有輸入都是 0 時，輸出才為 1。", "只有所有输入都是 0 时，输出才为 1。"],
  xor: ["Outputs 1 when the two inputs differ.", "Produz 1 quando as duas entradas são diferentes.", "Produit 1 quand les deux entrées diffèrent.", "दोनों इनपुट अलग होने पर आउटपुट 1 होता है।", "兩個輸入不同時，輸出為 1。", "两个输入不同时，输出为 1。"],
  xnor: ["Outputs 1 when the two inputs match.", "Produz 1 quando as duas entradas são iguais.", "Produit 1 quand les deux entrées sont identiques.", "दोनों इनपुट समान होने पर आउटपुट 1 होता है।", "兩個輸入相同時，輸出為 1。", "两个输入相同时，输出为 1。"],
  xorMany: ["Outputs 1 when an odd number of inputs are 1.", "Produz 1 quando um número ímpar de entradas é 1.", "Produit 1 quand un nombre impair d’entrées vaut 1.", "विषम संख्या में इनपुट 1 होने पर आउटपुट 1 होता है।", "值為 1 的輸入數量是奇數時，輸出為 1。", "值为 1 的输入数量是奇数时，输出为 1。"],
  xnorMany: ["Outputs 1 when an even number of inputs are 1.", "Produz 1 quando um número par de entradas é 1.", "Produit 1 quand un nombre pair d’entrées vaut 1.", "सम संख्या में इनपुट 1 होने पर आउटपुट 1 होता है।", "值為 1 的輸入數量是偶數時，輸出為 1。", "值为 1 的输入数量是偶数时，输出为 1。"],
  not: ["Flips 0 to 1 and 1 to 0.", "Inverte 0 para 1 e 1 para 0.", "Inverse 0 en 1 et 1 en 0.", "0 को 1 और 1 को 0 करता है।", "將 0 反轉為 1，將 1 反轉為 0。", "将 0 反转为 1，将 1 反转为 0。"],
  buf: ["Copies its input unchanged.", "Copia a entrada sem alterá-la.", "Copie l’entrée sans la modifier.", "इनपुट को बिना बदले कॉपी करता है।", "原樣複製輸入。", "原样复制输入。"],
} satisfies Record<string, Translations>;

const localeIndex: Record<Locale, number> = { en: 0, pt: 1, fr: 2, hi: 3, "zh-TW": 4, "zh-CN": 5 };
export type SignalInspectorCopyKey = keyof typeof copy;
export function signalInspectorText(locale: Locale, key: SignalInspectorCopyKey, vars?: Record<string, string | number>) {
  let text: string = copy[key][localeIndex[locale]]!;
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
  return text;
}

export function signalRuleKey(kind: string, inputCount: number): SignalInspectorCopyKey | null {
  if (kind === "xor" && inputCount > 2) return "xorMany";
  if (kind === "xnor" && inputCount > 2) return "xnorMany";
  return ["and", "nand", "or", "nor", "xor", "xnor", "not", "buf"].includes(kind)
    ? kind as SignalInspectorCopyKey
    : null;
}
