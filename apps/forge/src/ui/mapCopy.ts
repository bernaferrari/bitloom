import type { Locale } from "../i18n";

type Translations = readonly [string, string, string, string, string, string];
const copy = {
  doneOf: ["{done} of {total} done", "{done} de {total} feitos", "{done} sur {total} faits", "{total} में से {done} पूरे", "已完成 {done}/{total}", "已完成 {done}/{total}"],
  lockedLink: ["This puzzle is still locked", "Este desafio ainda está bloqueado", "This puzzle is still locked", "This puzzle is still locked", "This puzzle is still locked", "This puzzle is still locked"],
  lockedLinkBody: [
    "The link works once you finish what it needs. Start with the first step below.",
    "O link funciona quando você terminar o que ele precisa. Comece pelo primeiro passo abaixo.",
    "The link works once you finish what it needs. Start with the first step below.",
    "The link works once you finish what it needs. Start with the first step below.",
    "The link works once you finish what it needs. Start with the first step below.",
    "The link works once you finish what it needs. Start with the first step below.",
  ],
  upNext: ["Up next", "A seguir", "À suivre", "अगला", "下一步", "下一步"],
  chapter: ["Chapter {n}", "Capítulo {n}", "Chapitre {n}", "अध्याय {n}", "第 {n} 章", "第 {n} 章"],
  chapterDone: ["Complete", "Completo", "Terminé", "पूरा", "已完成", "已完成"],
  chapterLocked: ["Locked", "Bloqueado", "Verrouillé", "बंद", "未解鎖", "未解锁"],
  show: ["Show", "Mostrar", "Afficher", "दिखाओ", "展開", "展开"],
  hide: ["Hide", "Ocultar", "Masquer", "छिपाओ", "收起", "收起"],
  readyCount: ["{n} ready", "{n} prontos", "{n} prêts", "{n} तैयार", "{n} 個可開始", "{n} 个可开始"],
  puzzleN: ["Puzzle {n}", "Desafio {n}", "Défi {n}", "पहेली {n}", "第 {n} 關", "第 {n} 关"],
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
  best: ["Your best: {value}", "Seu melhor: {value}", "Ton meilleur : {value}", "तुम्हारा सबसे अच्छा: {value}", "你的最佳：{value}", "你的最佳：{value}"],
  target: ["3 stars at {value}", "3 estrelas com {value}", "3 étoiles à {value}", "{value} पर 3 सितारे", "{value} 可得 3 顆星", "{value} 可得 3 颗星"],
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
  chapterOf: ["{done} of {total} puzzles", "{done} de {total} desafios", "{done} of {total} puzzles", "{done} of {total} puzzles", "{done} of {total} puzzles", "{done} of {total} puzzles"],
  chapterOfOne: ["{done} of 1 puzzle", "{done} de 1 desafio", "{done} of 1 puzzle", "{done} of 1 puzzle", "{done} of 1 puzzle", "{done} of 1 puzzle"],
  orTry: ["or try", "ou tente", "or try", "or try", "or try", "or try"],
  stuck: ["Stuck? Try one of these", "Travou? Tente um destes", "Stuck? Try one of these", "Stuck? Try one of these", "Stuck? Try one of these", "Stuck? Try one of these"],
  morePuzzlesChapter: ["+{n} more puzzles in this chapter", "+{n} desafios a mais neste capítulo", "+{n} more puzzles in this chapter", "+{n} more puzzles in this chapter", "+{n} more puzzles in this chapter", "+{n} more puzzles in this chapter"],
  moreLocked: ["+{n} more locked puzzles", "+{n} desafios bloqueados a mais", "+{n} more locked puzzles", "+{n} more locked puzzles", "+{n} more locked puzzles", "+{n} more locked puzzles"],
  goal0: ["Make a light turn on.", "Acenda uma luz.", "Make a light turn on.", "Make a light turn on.", "Make a light turn on.", "Make a light turn on."],
  goal1: ["Build every gate from NAND.", "Construa todas as portas a partir de NAND.", "Build every gate from NAND.", "Build every gate from NAND.", "Build every gate from NAND.", "Build every gate from NAND."],
  goal2: ["Teach your gates to add, subtract and compare.", "Ensine suas portas a somar, subtrair e comparar.", "Teach your gates to add, subtract and compare.", "Teach your gates to add, subtract and compare.", "Teach your gates to add, subtract and compare.", "Teach your gates to add, subtract and compare."],
  goal3: ["Build circuits that remember.", "Construa circuitos que se lembram.", "Build circuits that remember.", "Build circuits that remember.", "Build circuits that remember.", "Build circuits that remember."],
  goal4: ["Make machines that react to what came before.", "Faça máquinas que reagem ao que veio antes.", "Make machines that react to what came before.", "Make machines that react to what came before.", "Make machines that react to what came before.", "Make machines that react to what came before."],
  goal5: ["Build a computer that runs your programs.", "Construa um computador que roda seus programas.", "Build a computer that runs your programs.", "Build a computer that runs your programs.", "Build a computer that runs your programs.", "Build a computer that runs your programs."],
  goal6: ["Make your computer faster.", "Deixe seu computador mais rápido.", "Make your computer faster.", "Make your computer faster.", "Make your computer faster.", "Make your computer faster."],
  goal7: ["Build a tiny GPU that draws a picture.", "Construa uma pequena GPU que desenha uma imagem.", "Build a tiny GPU that draws a picture.", "Build a tiny GPU that draws a picture.", "Build a tiny GPU that draws a picture.", "Build a tiny GPU that draws a picture."],
  opensHere: ["Opens with this puzzle", "Abre com este desafio", "Opens with this puzzle", "Opens with this puzzle", "Opens with this puzzle", "Opens with this puzzle"],
  needsFirst: ["Needs", "Precisa de", "Needs", "Needs", "Needs", "Needs"],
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
