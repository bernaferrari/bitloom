import type { Locale } from "../../i18n";

/** Copy for score histograms, Try again, locked puzzle links and achievements. */
type Translations = readonly [string, string, string, string, string, string];

const copy = {
  gates: ["Gates", "Portas", "Portes", "गेट", "閘數", "门数"],
  delay: ["Delay", "Atraso", "Délai", "देरी", "延遲", "延迟"],
  product: ["Gates × delay", "Portas × atraso", "Portes × délai", "गेट × देरी", "閘數 × 延遲", "门数 × 延迟"],
  scored: ["Scored", "Pontua", "Compte pour le score", "स्कोर में गिना जाता है", "計分項目", "计分项"],
  typical: ["Typical solutions", "Soluções típicas", "Solutions types", "आम हल", "典型解法", "典型解法"],
  typicalTip: ["{n} solutions built from our design and the common variations of it (a spare gate, a doubled inverter, a copied gate), each measured like yours. Not real players.", "{n} soluções feitas a partir do nosso projeto e das variações comuns dele (uma porta sobrando, um inversor duplo, uma porta copiada), cada uma medida como a sua. Não são jogadores reais.", "{n} solutions générées à partir de notre circuit et de ses variantes courantes (une porte en trop, un inverseur doublé, une porte copiée), mesurées comme la tienne. Ce ne sont pas de vrais joueurs.", "हमारे डिज़ाइन और उसके आम बदलावों (एक फ़ालतू गेट, दोहरा इनवर्टर, कॉपी किया गेट) से बने {n} हल, तुम्हारे हल की तरह मापे गए। ये असली खिलाड़ी नहीं हैं।", "由我們的設計及常見變化（多一個閘、重複的反相器、複製的閘）產生的 {n} 個解法，測量方式與你的相同。並非真實玩家。", "由我们的设计及常见变化（多一个门、重复的反相器、复制的门）生成的 {n} 个解法，测量方式与你的相同。并非真实玩家。"],
  players: ["{n} players", "{n} jogadores", "{n} joueurs", "{n} खिलाड़ी", "{n} 位玩家", "{n} 位玩家"],
  betterThan: ["Better than {p}%", "Melhor que {p}%", "Mieux que {p} %", "{p}% से बेहतर", "優於 {p}%", "优于 {p}%"],
  fewerGates: ["Fewer gates than {p}%", "Menos portas que {p}%", "Moins de portes que {p} %", "{p}% से कम गेट", "閘數少於 {p}%", "门数少于 {p}%"],
  fasterThan: ["Faster than {p}%", "Mais rápido que {p}%", "Plus rapide que {p} %", "{p}% से तेज़", "快於 {p}%", "快于 {p}%"],
  atFront: ["Level with the best", "Empatado com os melhores", "À égalité avec les meilleurs", "सबसे अच्छों के बराबर", "與最佳並列", "与最佳并列"],
  you: ["You", "Você", "Toi", "तुम", "你", "你"],
  ourBestIs: ["Our best: {value}.", "Nosso melhor: {value}.", "Notre meilleur : {value}.", "हमारा सबसे अच्छा: {value}।", "我們的最佳：{value}。", "我们的最佳：{value}。"],
  newBest: ["New best. You were at {value}.", "Novo recorde. Você estava em {value}.", "Nouveau record. Tu étais à {value}.", "नया रिकॉर्ड। पहले {value} था।", "新紀錄。先前為 {value}。", "新纪录。之前为 {value}。"],
  tryAgain: ["Try again", "Tentar de novo", "Réessayer", "फिर कोशिश करो", "再試一次", "再试一次"],
  tryAgainTip: ["Keep your board and look for a better score", "Mantenha sua placa e busque uma pontuação melhor", "Garde ton circuit et cherche un meilleur score", "अपना सर्किट रखो और बेहतर स्कोर खोजो", "保留電路，爭取更好的分數", "保留电路，争取更好的分数"],
  improving: ["Your board is kept. Best so far: {value}.", "Sua placa foi mantida. Melhor até agora: {value}.", "Ton circuit est conservé. Meilleur score : {value}.", "तुम्हारा सर्किट रखा गया है। अब तक सबसे अच्छा: {value}।", "已保留你的電路。目前最佳：{value}。", "已保留你的电路。目前最佳：{value}。"],
  improvingTarget: ["Our best: {value}.", "Nosso melhor: {value}.", "Notre meilleur : {value}.", "हमारा सबसे अच्छा: {value}।", "我們的最佳：{value}。", "我们的最佳：{value}。"],
  showResult: ["Back to result", "Voltar ao resultado", "Retour au résultat", "नतीजे पर वापस", "返回結果", "返回结果"],
  lockedTitle: ["{name} is still locked", "{name} ainda está bloqueado", "{name} est encore verrouillé", "{name} अभी बंद है", "{name} 尚未解鎖", "{name} 尚未解锁"],
  lockedBody: ["Finish what comes before it on the map, then the link opens it.", "Termine o que vem antes no mapa e o link abre o desafio.", "Termine ce qui précède sur la carte, puis le lien l’ouvrira.", "नक्शे पर इससे पहले के चरण पूरे करो, फिर लिंक इसे खोलेगा।", "先完成地圖上前面的關卡，連結就能開啟它。", "先完成地图上前面的关卡，链接就能打开它。"],
  achievements: ["Achievements", "Conquistas", "Succès", "उपलब्धियाँ", "成就", "成就"],
  achievementsSub: ["Milestones. Each one records something you built.", "Marcos. Cada um registra algo que você construiu.", "Des étapes. Chacune garde la trace de ce que tu as construit.", "पड़ाव। हर एक तुम्हारी बनाई किसी चीज़ को दर्ज करता है।", "里程碑。每一項都記錄你打造的成果。", "里程碑。每一项都记录你打造的成果。"],
  unlocked: ["Achievement · {title}", "Conquista · {title}", "Succès · {title}", "उपलब्धि · {title}", "成就 · {title}", "成就 · {title}"],
  unlockedOn: ["Unlocked {date}", "Desbloqueada em {date}", "Obtenu le {date}", "{date} को मिली", "{date} 解鎖", "{date} 解锁"],
  notYet: ["Not yet", "Ainda não", "Pas encore", "अभी नहीं", "尚未達成", "尚未达成"],
} satisfies Record<string, Translations>;

const locales: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];
export type ScoreKey = keyof typeof copy;

export function scoreText(locale: Locale, key: ScoreKey, vars?: Record<string, string | number>) {
  let text = copy[key][Math.max(0, locales.indexOf(locale))]!;
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
  return text;
}

export const SCORE_COPY_KEYS = Object.keys(copy) as ScoreKey[];
