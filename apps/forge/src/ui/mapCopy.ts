import type { Locale } from "../i18n";

type Translations = readonly [string, string, string, string, string, string];
const copy = {
  guidedMap: ["Guided puzzle map", "Trilha de desafios", "Parcours de défis", "पहेलियों का मार्गदर्शित नक्शा", "關卡學習地圖", "关卡学习地图"],
  doneOf: ["{done} of {total} done", "{done} de {total} feitos", "{done} sur {total} faits", "{total} में से {done} पूरे", "已完成 {done}/{total}", "已完成 {done}/{total}"],
  lockedLink: ["Locked on the course path", "Bloqueado na trilha do curso", "Verrouillé dans le parcours", "कोर्स में अभी बंद है", "課程中尚未解鎖", "课程中尚未解锁"],
  lockedLinkBody: [
    "Finish the steps below or try this circuit in My console.",
    "Conclua as etapas abaixo ou teste o circuito em Meu console.",
    "Termine les étapes ci-dessous ou essaie ce circuit dans Ma console.",
    "नीचे के चरण पूरे करो या मेरा कंसोल में यह सर्किट आज़माओ।",
    "完成下列步驟，或在「我的遊戲機」中試玩這個電路。",
    "完成下列步骤，或在“我的游戏机”中试玩这个电路。",
  ],
  tryConsole: [
    "Try {code} in My console",
    "Testar {code} em Meu console",
    "Essayer {code} dans Ma console",
    "मेरा कंसोल में {code} आज़माओ",
    "在「我的遊戲機」中試玩 {code}",
    "在“我的游戏机”中试玩 {code}",
  ],
  startWith: ["Start with {title}", "Comece por {title}", "Commence par {title}", "{title} से शुरू करो", "先做「{title}」", "先做“{title}”"],
  courseNeeds: ["Course prerequisites", "Pré-requisitos do curso", "Prérequis du cours", "कोर्स के ज़रूरी चरण", "課程前置條件", "课程先决条件"],
  upNext: ["Up next", "A seguir", "À suivre", "अगला", "下一步", "下一步"],
  chapter: ["Chapter {n}", "Capítulo {n}", "Chapitre {n}", "अध्याय {n}", "第 {n} 章", "第 {n} 章"],
  chapterDone: ["Complete", "Completo", "Terminé", "पूरा", "已完成", "已完成"],
  chapterLocked: ["Locked", "Bloqueado", "Verrouillé", "बंद", "未解鎖", "未解锁"],
  show: ["Show", "Mostrar", "Afficher", "दिखाओ", "展開", "展开"],
  hide: ["Hide", "Ocultar", "Masquer", "छिपाओ", "收起", "收起"],
  readyCount: ["{n} ready", "{n} prontos", "{n} prêts", "{n} तैयार", "{n} 個可開始", "{n} 个可开始"],
  puzzleN: ["Puzzle {n}", "Desafio {n}", "Défi {n}", "पहेली {n}", "謎題 {n}", "谜题 {n}"],
  newWorkshopParts: ["New parts for the Workshop", "Peças novas para a oficina", "Nouvelles pièces pour l’atelier", "वर्कशॉप के लिए नए पुर्ज़े", "工作坊的新零件", "工坊的新零件"],
  plusParts: ["+{n} parts", "+{n} peças", "+{n} pièces", "+{n} पुर्ज़े", "+{n} 個零件", "+{n} 个零件"],
  ready: ["Ready", "Pronto", "Prêt", "तैयार", "可以開始", "可以开始"],
  done: ["Done", "Feito", "Fait", "पूरा", "完成", "完成"],
  locked: ["Locked", "Bloqueado", "Verrouillé", "बंद", "未解鎖", "未解锁"],
  play: ["Play", "Jogar", "Jouer", "खेलो", "開始", "开始"],
  playAgain: ["Play again", "Jogar de novo", "Rejouer", "फिर खेलो", "再玩一次", "再玩一次"],
  openLesson: ["Open lesson", "Abrir lição", "Ouvrir la leçon", "पाठ खोलो", "打開課程", "打开课程"],
  openWorkshop: ["Open workshop", "Abrir oficina", "Ouvrir l’atelier", "वर्कशॉप खोलो", "打開工作坊", "打开工坊"],
  writeProgram: ["Write the program", "Escrever o programa", "Écrire le programme", "प्रोग्राम लिखो", "撰寫程式", "编写程序"],
  needs: ["To open this, finish:", "Para abrir, termine:", "Pour l’ouvrir, termine :", "इसे खोलने के लिए पूरा करो:", "完成這些就能解鎖：", "完成这些就能解锁："],
  unlocks: ["New parts when done", "Peças novas ao terminar", "Nouvelles pièces à la fin", "पूरा होने पर नए पुर्ज़े", "完成後解鎖新零件", "完成后解锁新零件"],
  copyLink: ["Copy link", "Copiar link", "Copier le lien", "लिंक कॉपी करो", "複製連結", "复制链接"],
  copied: ["Link copied", "Link copiado", "Lien copié", "लिंक कॉपी हुआ", "已複製連結", "已复制链接"],
  close: ["Close", "Fechar", "Fermer", "बंद करो", "關閉", "关闭"],
  stars: ["{n} of 3 stars", "{n} de 3 estrelas", "{n} étoiles sur 3", "3 में से {n} सितारे", "3 顆星中的 {n} 顆", "3 颗星中的 {n} 颗"],
  best: ["Best {value}", "Melhor {value}", "Meilleur {value}", "सबसे अच्छा {value}", "最佳 {value}", "最佳 {value}"],
  target: ["par {value}", "par {value}", "par {value}", "par {value}", "par {value}", "par {value}"],
  gates: ["{n} gates", "{n} portas", "{n} portes", "{n} गेट", "{n} 個邏輯閘", "{n} 个逻辑门"],
  delay: ["{n} gates deep", "{n} portas de profundidade", "{n} portes de profondeur", "{n} गेट गहरा", "{n} 層邏輯閘", "{n} 层逻辑门"],
  score: ["score {n}", "pontuação {n}", "score {n}", "स्कोर {n}", "分數 {n}", "分数 {n}"],
  recordsTitle: ["Your best designs", "Seus melhores projetos", "Tes meilleurs circuits", "तुम्हारे सबसे अच्छे डिज़ाइन", "你的最佳設計", "你的最佳设计"],
  recordsSub: [
    "From your workshop orders. Fewer gates and shorter signal paths are better.",
    "Dos pedidos da oficina. Menos portas e caminhos de sinal mais curtos são melhores.",
    "D’après tes commandes d’atelier. Moins de portes et des chemins plus courts, c’est mieux.",
    "वर्कशॉप ऑर्डर से। कम गेट और छोटे सिग्नल रास्ते बेहतर हैं।",
    "來自工作坊訂單。邏輯閘越少、訊號路徑越短越好。",
    "来自工坊订单。逻辑门越少、信号路径越短越好。",
  ],
  recordGates: ["{n} gates per item", "{n} portas por item", "{n} portes par objet", "हर चीज़ पर {n} गेट", "每件 {n} 個邏輯閘", "每件 {n} 个逻辑门"],
  recordDelay: ["signal crosses {n} gates", "o sinal cruza {n} portas", "le signal traverse {n} portes", "सिग्नल {n} गेट पार करता है", "訊號經過 {n} 個邏輯閘", "信号经过 {n} 个逻辑门"],
  factoryRate: ["{n} items/s", "{n} itens/s", "{n} objets/s", "{n} चीज़ें/से", "{n} 件/秒", "{n} 件/秒"],
  chapterOf: ["{done} of {total} puzzles", "{done} de {total} desafios", "{done} défis sur {total}", "{total} में से {done} पहेलियाँ", "已解開 {done}/{total} 關", "已解开 {done}/{total} 关"],
  chapterOfOne: ["{done} of 1 puzzle", "{done} de 1 desafio", "{done} défi sur 1", "1 में से {done} पहेली", "已解開 {done}/1 關", "已解开 {done}/1 关"],
  orTry: ["Or try", "Ou tente", "Ou essaie", "या आज़माओ", "或試試", "或试试"],
  stuck: ["Also available", "Também disponíveis", "Aussi disponibles", "ये भी उपलब्ध हैं", "也可以試試", "也可以试试"],
  morePuzzlesChapter: ["{n} more puzzles in this chapter", "Mais {n} desafios neste capítulo", "Encore {n} défis dans ce chapitre", "इस अध्याय में {n} और पहेलियाँ", "本章還有 {n} 關", "本章还有 {n} 关"],
  morePuzzleChapter: ["1 more puzzle in this chapter", "Mais 1 desafio neste capítulo", "Encore 1 défi dans ce chapitre", "इस अध्याय में 1 और पहेली", "本章還有 1 關", "本章还有 1 关"],
  moreLockedOne: ["1 more locked puzzle", "Mais 1 desafio bloqueado", "Encore 1 défi verrouillé", "1 और बंद पहेली", "還有 1 關未解鎖", "还有 1 关未解锁"],
  moreLocked: ["{n} more locked puzzles", "Mais {n} desafios bloqueados", "Encore {n} défis verrouillés", "{n} और बंद पहेलियाँ", "還有 {n} 關未解鎖", "还有 {n} 关未解锁"],
  practice: ["Related practice", "Prática relacionada", "Exercices associés", "संबंधित अभ्यास", "相關練習", "相关练习"],
  needsFirst: ["Needs", "Precisa de", "Nécessite", "पहले चाहिए", "需要", "需要"],
  solvedIn: ["Solved · {value}", "Resolvido · {value}", "Résolu · {value}", "हल · {value}", "已解 · {value}", "已解 · {value}"],
  open: ["Open", "Aberto", "Ouvert", "खुला", "可開始", "可开始"],
  continueAt: ["Continue", "Continuar", "Continuer", "जारी रखो", "繼續", "继续"],
  solvedOf: ["{done}/{total} solved", "{done}/{total} resolvidos", "{done}/{total} résolus", "{done}/{total} हल", "已解 {done}/{total}", "已解 {done}/{total}"],
  moreSteps: ["+{n} more", "+{n} mais", "+{n} more", "+{n} more", "+{n} more", "+{n} more"],
} satisfies Record<string, Translations>;

const locales: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];
export type MapKey = keyof typeof copy;
export function mapText(locale: Locale, key: MapKey, vars?: Record<string, string | number>) {
  let text = copy[key][Math.max(0, locales.indexOf(locale))]!;
  if (vars)
    for (const [name, value] of Object.entries(vars))
      text = text.replaceAll(`{${name}}`, String(value));
  return text;
}
