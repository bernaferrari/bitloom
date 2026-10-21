import { tx, type Locale, type Text } from "../i18n";

const COPY = {
  title: { en: "Set input", pt: "Definir entrada", fr: "Régler l’entrée", hi: "इनपुट सेट करें", "zh-TW": "設定輸入", "zh-CN": "设置输入" },
  value: { en: "Input value", pt: "Valor de entrada", fr: "Valeur d’entrée", hi: "इनपुट मान", "zh-TW": "輸入值", "zh-CN": "输入值" },
  setTo: { en: "Set to {value}", pt: "Mudar para {value}", fr: "Passer à {value}", hi: "{value} पर सेट करें", "zh-TW": "設為 {value}", "zh-CN": "设为 {value}" },
  bit: { en: "Bit {n}", pt: "Bit {n}", fr: "Bit {n}", hi: "बिट {n}", "zh-TW": "位元 {n}", "zh-CN": "位 {n}" },
  apply: { en: "Apply", pt: "Aplicar", fr: "Appliquer", hi: "लागू करें", "zh-TW": "套用", "zh-CN": "应用" },
  formats: { en: "Decimal, 0x hex, or 0b binary", pt: "Decimal, 0x hexadecimal ou 0b binário", fr: "Décimal, 0x hexadécimal ou 0b binaire", hi: "दशमलव, 0x हेक्स या 0b बाइनरी", "zh-TW": "十進位、0x 十六進位或 0b 二進位", "zh-CN": "十进制、0x 十六进制或 0b 二进制" },
  range: { en: "{bits} bits · 0–{max}", pt: "{bits} bits · 0–{max}", fr: "{bits} bits · 0–{max}", hi: "{bits} बिट · 0–{max}", "zh-TW": "{bits} 位元 · 0–{max}", "zh-CN": "{bits} 位 · 0–{max}" },
  syntax: { en: "Enter a whole number, 0x hex, or 0b binary.", pt: "Digite um número inteiro, 0x hexadecimal ou 0b binário.", fr: "Saisissez un entier, 0x hexadécimal ou 0b binaire.", hi: "पूर्ण संख्या, 0x हेक्स या 0b बाइनरी दर्ज करें।", "zh-TW": "請輸入整數、0x 十六進位或 0b 二進位數值。", "zh-CN": "请输入整数、0x 十六进制或 0b 二进制数值。" },
  invalidRange: { en: "Use a value from {min} to {max}.", pt: "Use um valor de {min} a {max}.", fr: "Utilisez une valeur de {min} à {max}.", hi: "{min} से {max} तक का मान दें।", "zh-TW": "請使用 {min} 到 {max} 之間的數值。", "zh-CN": "请使用 {min} 到 {max} 之间的数值。" },
  individual: { en: "Edit individual bits", pt: "Editar bits individuais", fr: "Modifier chaque bit", hi: "अलग-अलग बिट बदलें", "zh-TW": "編輯個別位元", "zh-CN": "编辑单个位" },
  bitOrder: { en: "Highest bit first · tap a bit to flip it", pt: "Bit mais alto primeiro · toque para inverter", fr: "Bit de poids fort en premier · touchez pour inverser", hi: "सबसे बड़ा बिट पहले · बदलने के लिए टैप करें", "zh-TW": "最高位元在前 · 點選以反轉位元", "zh-CN": "最高位在前 · 点击以翻转位" },
  editing: { en: "Enter to apply · Esc to cancel", pt: "Enter para aplicar · Esc para cancelar", fr: "Entrée pour appliquer · Échap pour annuler", hi: "लागू करने के लिए Enter · रद्द करने के लिए Esc", "zh-TW": "Enter 套用 · Esc 取消", "zh-CN": "Enter 应用 · Esc 取消" },
  parentSource: { en: "Find source in parent", pt: "Ver fonte no circuito principal", fr: "Voir la source dans le parent", hi: "मूल सर्किट में स्रोत देखें", "zh-TW": "尋找上層來源", "zh-CN": "查找上层来源" },
  parentInput: { en: "Inspect parent input", pt: "Inspecionar entrada no circuito principal", fr: "Inspecter l’entrée dans le parent", hi: "मूल सर्किट का इनपुट देखें", "zh-TW": "檢查上層輸入", "zh-CN": "检查上层输入" },
  parentUnconnected: { en: "This input has no source in the parent circuit.", pt: "Esta entrada não tem fonte no circuito principal.", fr: "Cette entrée n’a pas de source dans le circuit parent.", hi: "मूल सर्किट में इस इनपुट का कोई स्रोत नहीं है।", "zh-TW": "此輸入在上層電路中尚未連接來源。", "zh-CN": "此输入在上层电路中尚未连接来源。" },
} satisfies Record<string, Text>;

export function inputValueCopy(locale: Locale, key: keyof typeof COPY, vars?: Record<string, string | number>) {
  return tx(COPY[key], locale).replace(/\{(\w+)\}/g, (match, name: string) => String(vars?.[name] ?? match));
}
