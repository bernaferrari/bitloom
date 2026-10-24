import type { Locale } from "../i18n";

type Translations = readonly [string, string, string, string, string, string];
const copy = {
  title: ["Your progress", "Seu progresso", "Ta progression", "तुम्हारी प्रगति", "你的進度", "你的进度"],
  sub: [
    "Everything you have built, solved and learned so far.",
    "Tudo o que você já construiu, resolveu e aprendeu.",
    "Tout ce que tu as construit, résolu et appris jusqu’ici.",
    "अब तक तुमने जो बनाया, हल किया और सीखा।",
    "目前為止你做出、解開和學會的一切。",
    "到目前为止你做出、解开和学会的一切。",
  ],
  time: ["Time played", "Tempo jogado", "Temps de jeu", "खेलने का समय", "遊玩時間", "游玩时间"],
  puzzles: ["Puzzles solved", "Desafios resolvidos", "Défis résolus", "हल की गई पहेलियाँ", "解開的關卡", "解开的关卡"],
  lessons: ["Lesson steps done", "Passos de lição feitos", "Étapes de leçon faites", "पूरे किए पाठ के स्टेप", "完成的課程步驟", "完成的课程步骤"],
  resume: ["Continue lesson", "Continuar lição", "Reprendre la leçon", "पाठ जारी रखो", "繼續上課", "继续上课"],
  startLesson: ["Start a lesson", "Começar uma lição", "Commencer une leçon", "पाठ शुरू करो", "開始一堂課", "开始一节课"],
  stepOf: ["step {n} of {m}", "passo {n} de {m}", "étape {n} sur {m}", "स्टेप {n} / {m}", "第 {n} 步，共 {m} 步", "第 {n} 步，共 {m} 步"],
  skillDid: ["{did} of {of} done", "{did} de {of} feitos", "{did} sur {of} faits", "{of} में से {did} पूरे", "已完成 {did}／{of}", "已完成 {did}／{of}"],
  programs: ["CPU programs", "Programas da CPU", "Programmes CPU", "CPU प्रोग्राम", "CPU 程式", "CPU 程序"],
  items: ["Workshop items delivered", "Itens entregues na oficina", "Objets livrés à l’atelier", "वर्कशॉप में पहुँचाई चीज़ें", "工作坊交付件數", "工坊交付件数"],
  ofTotal: ["of {total}", "de {total}", "sur {total}", "{total} में से", "共 {total}", "共 {total}"],
  next: ["Up next", "A seguir", "À suivre", "अगला", "下一步", "下一步"],
  chapters: ["Chapters", "Capítulos", "Chapitres", "अध्याय", "章節", "章节"],
  chaptersSub: ["A chapter is complete when every puzzle in it is solved.", "Um capítulo fica completo quando todos os desafios dele estão resolvidos.", "A chapter is complete when every puzzle in it is solved.", "A chapter is complete when every puzzle in it is solved.", "A chapter is complete when every puzzle in it is solved.", "A chapter is complete when every puzzle in it is solved."],
  skills: ["Skills", "Habilidades", "Compétences", "कौशल", "技能", "技能"],
  skillsSub: [
    "Every lesson step, puzzle, CPU program and Workshop order counts once toward its skill.",
    "Cada passo de lição, desafio, programa da CPU e pedido da oficina conta uma vez para sua habilidade.",
    "Chaque étape de leçon, défi, programme CPU et commande d’atelier compte une fois pour sa compétence.",
    "हर पाठ का स्टेप, पहेली, CPU प्रोग्राम और वर्कशॉप ऑर्डर अपने कौशल में एक बार गिना जाता है।",
    "每個課程步驟、關卡、CPU 程式和工作坊訂單，都會在對應技能裡算一次。",
    "每个课程步骤、关卡、CPU 程序和工坊订单，都会在对应技能里算一次。",
  ],
  ideas: ["Ideas you can explain", "Ideias que você sabe explicar", "Idées que tu sais expliquer", "विचार जो तुम समझा सकते हो", "你能解釋的概念", "你能解释的概念"],
  none: ["Ideas appear here as you use them in puzzles and lessons.", "As ideias aparecem aqui conforme você as usa em desafios e lições.", "Les idées apparaissent ici quand tu les utilises dans les défis et les leçons.", "Ideas appear here as you use them in puzzles and lessons.", "Ideas appear here as you use them in puzzles and lessons.", "Ideas appear here as you use them in puzzles and lessons."],
  noneTitle: ["Nothing here yet", "Nada aqui ainda", "Rien ici pour l’instant", "Nothing here yet", "Nothing here yet", "Nothing here yet"],
  noneAction: ["Open the Puzzle map", "Abrir o Mapa de desafios", "Open the Puzzle map", "Open the Puzzle map", "Open the Puzzle map", "Open the Puzzle map"],
  partOf: ["Part {n}", "Parte {n}", "Partie {n}", "भाग {n}", "第 {n} 部分", "第 {n} 部分"],
} satisfies Record<string, Translations>;

const locales: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];
export function progressText(locale: Locale, key: keyof typeof copy, vars?: Record<string, string | number>) {
  let text = copy[key][Math.max(0, locales.indexOf(locale))]!;
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v));
  return text;
}
