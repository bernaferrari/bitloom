import { tx, type Locale, type Text } from "../i18n";

const COPY = {
  estimate: { en: "Estimated path delay · {t}", pt: "Atraso estimado do caminho · {t}", fr: "Délai estimé du chemin · {t}", hi: "अनुमानित पथ विलंब · {t}", "zh-TW": "預估路徑延遲 · {t}", "zh-CN": "预计路径延迟 · {t}" },
  contribution: { en: "This part {own} · Before it {upstream}", pt: "Esta peça {own} · Antes dela {upstream}", fr: "Ce composant {own} · En amont {upstream}", hi: "यह भाग {own} · इससे पहले {upstream}", "zh-TW": "此元件 {own} · 上游 {upstream}", "zh-CN": "此元件 {own} · 上游 {upstream}" },
  model: { en: "Model estimate, not a live countdown. Wire delay is excluded.", pt: "Estimativa do modelo, não uma contagem regressiva. Não inclui atraso dos fios.", fr: "Estimation du modèle, pas un compte à rebours. Délai des fils exclu.", hi: "मॉडल का अनुमान, लाइव उलटी गिनती नहीं। तार का विलंब शामिल नहीं है।", "zh-TW": "模型估計，非即時倒數。不含導線延遲。", "zh-CN": "模型估计，非实时倒数。不含导线延迟。" },
  takes: { en: "Takes {t}", pt: "Leva {t}", fr: "Prend {t}", hi: "{t} लेता है", "zh-TW": "需要 {t}", "zh-CN": "需要 {t}" },
  light: {
    en: "light travels {d} in that time",
    pt: "a luz percorre {d} nesse tempo",
    fr: "la lumière parcourt {d} pendant ce temps",
    hi: "इतने समय में रोशनी {d} चलती है",
    "zh-TW": "光在這段時間只走 {d}",
    "zh-CN": "光在这段时间只走 {d}",
  },
  ready: { en: "Answer ready at {t}", pt: "Resposta pronta em {t}", fr: "Réponse prête à {t}", hi: "{t} पर जवाब तैयार", "zh-TW": "{t} 時得出答案", "zh-CN": "{t} 时得出答案" },
  lights: { en: "Lights up at {t}", pt: "Acende em {t}", fr: "S’allume à {t}", hi: "{t} पर जलता है", "zh-TW": "{t} 時亮起", "zh-CN": "{t} 时亮起" },
  waits: { en: "Waits for", pt: "Espera por", fr: "Attend", hi: "इंतज़ार करता है", "zh-TW": "等待", "zh-CN": "等待" },
  slowest: {
    en: "This is the slowest path in the circuit",
    pt: "Este é o caminho mais lento do circuito",
    fr: "C’est le chemin le plus lent du circuit",
    hi: "यह सर्किट का सबसे धीमा रास्ता है",
    "zh-TW": "這是電路中最慢的路徑",
    "zh-CN": "这是电路中最慢的路径",
  },
  tick: {
    en: "Changes on the clock tick, {t} after it",
    pt: "Muda no tique do clock, {t} depois dele",
    fr: "Change au tic de l’horloge, {t} après",
    hi: "क्लॉक टिक पर बदलता है, उसके {t} बाद",
    "zh-TW": "在時脈跳動時改變，之後 {t}",
    "zh-CN": "在时钟跳动时改变，之后 {t}",
  },
  instant: {
    en: "Takes no time: it only passes the signal on",
    pt: "Não leva tempo: só repassa o sinal",
    fr: "Ne prend pas de temps : il transmet le signal",
    hi: "समय नहीं लेता: सिर्फ़ संकेत आगे बढ़ाता है",
    "zh-TW": "不花時間：只是把訊號傳下去",
    "zh-CN": "不花时间：只是把信号传下去",
  },
  inside: { en: "its slowest path inside", pt: "seu caminho mais lento por dentro", fr: "son chemin le plus lent à l’intérieur", hi: "अंदर का सबसे धीमा रास्ता", "zh-TW": "內部最慢的路徑", "zh-CN": "内部最慢的路径" },
  scale: {
    en: "Estimate for a modern 28 nm chip. Wires count as instant.",
    pt: "Estimativa para um chip moderno de 28 nm. Fios contam como instantâneos.",
    fr: "Estimation pour une puce moderne en 28 nm. Les fils comptent comme instantanés.",
    hi: "आधुनिक 28 nm चिप का अनुमान। तार तुरंत माने गए हैं।",
    "zh-TW": "以現代 28 奈米晶片估算，導線視為瞬間。",
    "zh-CN": "按现代 28 纳米芯片估算，导线视为瞬时。",
  },
} satisfies Record<string, Text>;

export function timingText(locale: Locale, key: keyof typeof COPY, vars: Record<string, string> = {}) {
  return tx(COPY[key], locale).replace(/\{(\w+)\}/g, (match, name: string) => vars[name] ?? match);
}
