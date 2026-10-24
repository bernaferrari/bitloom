import { tx, type Locale, type Text } from "../i18n";

const COPY = {
  made: {
    en: "Made chip “{name}”. Type a name now, or keep building.",
    pt: "Chip “{name}” criado. Digite um nome agora ou continue montando.",
    fr: "Puce « {name} » créée. Tapez un nom maintenant, ou continuez.",
    hi: "चिप “{name}” बनी। अभी नाम लिखें, या बनाते रहें।",
    "zh-TW": "已建立晶片「{name}」。現在就輸入名稱，或繼續搭建。",
    "zh-CN": "已创建芯片“{name}”。现在就输入名称，或继续搭建。",
  },
  upgraded: { en: "{name} v{v}", pt: "{name} v{v}", fr: "{name} v{v}", hi: "{name} v{v}", "zh-TW": "{name} v{v}", "zh-CN": "{name} v{v}" },
  faster: { en: "{n}% faster", pt: "{n}% mais rápido", fr: "{n} % plus rapide", hi: "{n}% तेज़", "zh-TW": "快 {n}%", "zh-CN": "快 {n}%" },
  slower: { en: "{n}% slower", pt: "{n}% mais lento", fr: "{n} % plus lent", hi: "{n}% धीमा", "zh-TW": "慢 {n}%", "zh-CN": "慢 {n}%" },
  smaller: { en: "{n}% smaller", pt: "{n}% menor", fr: "{n} % plus petit", hi: "{n}% छोटा", "zh-TW": "小 {n}%", "zh-CN": "小 {n}%" },
  larger: { en: "{n}% larger", pt: "{n}% maior", fr: "{n} % plus grand", hi: "{n}% बड़ा", "zh-TW": "大 {n}%", "zh-CN": "大 {n}%" },
  usedIn: { en: "upgraded in {n} places", pt: "atualizado em {n} lugares", fr: "mise à jour à {n} endroits", hi: "{n} जगह अपडेट हुआ", "zh-TW": "已在 {n} 處升級", "zh-CN": "已在 {n} 处升级" },
  usedOnce: { en: "upgraded in 1 place", pt: "atualizado em 1 lugar", fr: "mise à jour à 1 endroit", hi: "1 जगह अपडेट हुआ", "zh-TW": "已在 1 處升級", "zh-CN": "已在 1 处升级" },
  repeated: {
    en: "Made {n} copies{chain}.",
    pt: "{n} cópias criadas{chain}.",
    fr: "{n} copies créées{chain}.",
    hi: "{n} प्रतियाँ बनीं{chain}।",
    "zh-TW": "已建立 {n} 份複本{chain}。",
    "zh-CN": "已创建 {n} 份副本{chain}。",
  },
  chained: { en: ", chained {from} → {to}", pt: ", encadeadas {from} → {to}", fr: ", enchaînées {from} → {to}", hi: ", {from} → {to} जुड़ीं", "zh-TW": "，串接 {from} → {to}", "zh-CN": "，串接 {from} → {to}" },
  chipName: { en: "Chip name", pt: "Nome do chip", fr: "Nom de la puce", hi: "चिप का नाम", "zh-TW": "晶片名稱", "zh-CN": "芯片名称" },
  version: { en: "Version {v}", pt: "Versão {v}", fr: "Version {v}", hi: "संस्करण {v}", "zh-TW": "第 {v} 版", "zh-CN": "第 {v} 版" },
  places: { en: "used in {n} places", pt: "usado em {n} lugares", fr: "utilisée à {n} endroits", hi: "{n} जगह इस्तेमाल", "zh-TW": "用於 {n} 處", "zh-CN": "用于 {n} 处" },
  place: { en: "used in 1 place", pt: "usado em 1 lugar", fr: "utilisée à 1 endroit", hi: "1 जगह इस्तेमाल", "zh-TW": "用於 1 處", "zh-CN": "用于 1 处" },
  history: { en: "History", pt: "Histórico", fr: "Historique", hi: "इतिहास", "zh-TW": "歷史", "zh-CN": "历史" },
  upgradeHint: {
    en: "Open it and improve it: every copy upgrades at once.",
    pt: "Abra e melhore: todas as cópias são atualizadas de uma vez.",
    fr: "Ouvrez-la et améliorez-la : toutes les copies se mettent à jour d’un coup.",
    hi: "इसे खोलकर सुधारें: हर प्रति एक साथ अपडेट होगी।",
    "zh-TW": "打開並改良它：所有複本會同時升級。",
    "zh-CN": "打开并改进它：所有副本会同时升级。",
  },
  repeat: { en: "Repeat", pt: "Repetir", fr: "Répéter", hi: "दोहराएँ", "zh-TW": "重複", "zh-CN": "重复" },
  repeatButton: { en: "Repeat ×{n}", pt: "Repetir ×{n}", fr: "Répéter ×{n}", hi: "×{n} दोहराएँ", "zh-TW": "重複 ×{n}", "zh-CN": "重复 ×{n}" },
  repeatChain: {
    en: "Stacks copies below and wires {from} → {to} from each to the next.",
    pt: "Empilha cópias abaixo e liga {from} → {to} de uma para a próxima.",
    fr: "Empile des copies dessous et relie {from} → {to} de chacune à la suivante.",
    hi: "नीचे प्रतियाँ रखता है और हर एक का {from} → अगली का {to} जोड़ता है।",
    "zh-TW": "在下方堆疊複本，並把每份的 {from} 接到下一份的 {to}。",
    "zh-CN": "在下方堆叠副本，并把每份的 {from} 接到下一份的 {to}。",
  },
  repeatPlain: {
    en: "Stacks copies below, ready to wire.",
    pt: "Empilha cópias abaixo, prontas para ligar.",
    fr: "Empile des copies dessous, prêtes à câbler.",
    hi: "नीचे प्रतियाँ रखता है, जोड़ने के लिए तैयार।",
    "zh-TW": "在下方堆疊複本，等你接線。",
    "zh-CN": "在下方堆叠副本，等你接线。",
  },
  copies: { en: "Copies", pt: "Cópias", fr: "Copies", hi: "प्रतियाँ", "zh-TW": "份數", "zh-CN": "份数" },
  yourChips: { en: "Your chips", pt: "Seus chips", fr: "Vos puces", hi: "आपकी चिप", "zh-TW": "你的晶片", "zh-CN": "你的芯片" },
  onlyIo: {
    en: "Switches and lights stay outside a chip as its pins. Select the gates between them too.",
    pt: "Chaves e luzes ficam fora do chip, como os pinos dele. Selecione também as portas entre elas.",
    fr: "Switches and lights stay outside a chip as its pins. Select the gates between them too.",
    hi: "Switches and lights stay outside a chip as its pins. Select the gates between them too.",
    "zh-TW": "Switches and lights stay outside a chip as its pins. Select the gates between them too.",
    "zh-CN": "Switches and lights stay outside a chip as its pins. Select the gates between them too.",
  },
  chip: { en: "Chip", pt: "Chip", fr: "Puce", hi: "चिप", "zh-TW": "晶片", "zh-CN": "芯片" },
} satisfies Record<string, Text>;

export function chipLoopText(locale: Locale, key: keyof typeof COPY, vars: Record<string, string | number> = {}) {
  return tx(COPY[key], locale).replace(/\{(\w+)\}/g, (match, name: string) => (vars[name] !== undefined ? String(vars[name]) : match));
}
