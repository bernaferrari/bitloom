import type { Locale } from "../i18n";

/** Words for the "Program the CPU" screens, in the six Forge locales (en, pt, fr, hi, zh-TW, zh-CN). */
type Translations = readonly [string, string, string, string, string, string];
const locales: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];
const at = (t: Translations, locale: Locale) => t[Math.max(0, locales.indexOf(locale))]!;
const fill = (text: string, vars?: Record<string, string | number>) => {
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v));
  return text;
};

const ui = {
  title: ["Program the CPU", "Programe a CPU", "Programmer le CPU", "CPU प्रोग्राम करें", "編寫 CPU 程式", "编写 CPU 程序"],
  intro: [
    "Short programs for the Mini-Beta, the 8-bit CPU from the course. Read with IN, write with OUT.",
    "Programas curtos para o Mini-Beta, a CPU de 8 bits do curso. Leia com IN, escreva com OUT.",
    "De petits programmes pour le Mini-Beta, le CPU 8 bits du cours. Lis avec IN, écris avec OUT.",
    "Mini-Beta के लिए छोटे प्रोग्राम, कोर्स का 8-बिट CPU। IN से पढ़ो, OUT से लिखो।",
    "為 Mini-Beta 寫短程式，它是課程裡的 8 位元 CPU。用 IN 讀入，用 OUT 寫出。",
    "为 Mini-Beta 写短程序，它是课程里的 8 位 CPU。用 IN 读入，用 OUT 写出。",
  ],
  instructions: ["Instructions", "Instruções", "Instructions", "निर्देश", "指令表", "指令表"],
  instructionsTitle: ["What the CPU understands", "O que a CPU entende", "Ce que le CPU comprend", "CPU क्या समझता है", "CPU 看得懂的指令", "CPU 看得懂的指令"],
  puzzles: ["Programs", "Programas", "Programmes", "प्रोग्राम", "程式", "程序"],
  solvedOf: ["{done} of {total} solved", "{done} de {total} resolvidos", "{done} sur {total} résolus", "{total} में से {done} हल", "已解出 {done}/{total}", "已解出 {done}/{total}"],
  idea: ["The idea", "A ideia", "L’idée", "विचार", "重點", "要点"],
  ownCpu: ["Runs on your own CPU", "Roda na sua própria CPU", "Tourne sur ton propre CPU", "तुम्हारे अपने CPU पर चलता है", "在你自己的 CPU 上執行", "在你自己的 CPU 上运行"],
  lockedTitle: ["Not open yet", "Ainda fechado", "Pas encore ouvert", "अभी बंद है", "尚未開放", "尚未开放"],
  lockedBody: [
    "This program opens on the Puzzle map after you finish:",
    "Este programa abre no mapa de desafios depois que você terminar:",
    "Ce programme s’ouvre sur la carte des défis quand tu auras fini :",
    "यह प्रोग्राम पहेली मानचित्र पर खुलेगा जब तुम ये पूरा कर लोगे:",
    "完成以下項目後，這個程式會在關卡地圖上開放：",
    "完成以下项目后，这个程序会在关卡地图上开放：",
  ],
  opensAfter: ["Opens after: {list}", "Abre depois de: {list}", "S’ouvre après : {list}", "इसके बाद खुलेगा: {list}", "完成後開放：{list}", "完成后开放：{list}"],
  goThere: ["Go to {title}", "Ir para {title}", "Aller à {title}", "{title} पर जाओ", "前往 {title}", "前往 {title}"],
  next: ["Next: {title}", "Próximo: {title}", "Suivant : {title}", "अगला: {title}", "下一個：{title}", "下一个：{title}"],
  nextLocked: ["The next program opens after: {list}", "O próximo programa abre depois de: {list}", "Le programme suivant s’ouvre après : {list}", "अगला प्रोग्राम इसके बाद खुलेगा: {list}", "下一個程式在完成這些後開放：{list}", "下一个程序在完成这些后开放：{list}"],
  step: ["Step", "Passo", "Pas", "एक कदम", "單步", "单步"],
  run: ["Run", "Rodar", "Lancer", "चलाओ", "執行", "运行"],
  reset: ["Reset", "Reiniciar", "Réinitialiser", "रीसेट", "重設", "重置"],
  check: ["Check all tests", "Verificar todos os testes", "Vérifier tous les tests", "सारे टेस्ट जाँचो", "檢查全部測試", "检查全部测试"],
  runMine: ["Run on your CPU", "Rodar na sua CPU", "Lancer sur ton CPU", "अपने CPU पर चलाओ", "在你的 CPU 上執行", "在你的 CPU 上运行"],
  runMineHint: [
    "Run this program on the Mini-Beta you built in Your own CPU",
    "Rode este programa no Mini-Beta que você construiu em Sua própria CPU",
    "Lance ce programme sur le Mini-Beta que tu as construit dans Ton propre processeur",
    "यह प्रोग्राम उस Mini-Beta पर चलाओ जो तुमने 'तुम्हारा अपना CPU' में बनाया",
    "在你於「你自己的 CPU」章節做出的 Mini-Beta 上執行這個程式",
    "在你于“你自己的 CPU”章节做出的 Mini-Beta 上运行这个程序",
  ],
  runMineLocked: [
    "Build the Mini-Beta in the Your own CPU chapter, then run your programs on it",
    "Construa o Mini-Beta no capítulo Sua própria CPU e depois rode seus programas nele",
    "Construis le Mini-Beta dans le chapitre Ton propre processeur, puis lances-y tes programmes",
    "'तुम्हारा अपना CPU' अध्याय में Mini-Beta बनाओ, फिर उस पर अपने प्रोग्राम चलाओ",
    "先在「你自己的 CPU」章節做出 Mini-Beta，再把程式放上去執行",
    "先在“你自己的 CPU”章节做出 Mini-Beta，再把程序放上去运行",
  ],
  machine: ["CPU state", "Estado da CPU", "État du CPU", "CPU की स्थिति", "CPU 狀態", "CPU 状态"],
  ready: ["ready", "pronta", "prêt", "तैयार", "就緒", "就绪"],
  halted: ["stopped", "parou", "arrêté", "रुका", "已停止", "已停止"],
  steps: ["{n} steps", "{n} passos", "{n} pas", "{n} कदम", "{n} 步", "{n} 步"],
  nextInstr: ["Next instruction", "Próxima instrução", "Instruction suivante", "अगला निर्देश", "下一個指令", "下一条指令"],
  always0: ["always 0", "sempre 0", "toujours 0", "हमेशा 0", "永遠是 0", "总是 0"],
  test: ["Test {n}", "Teste {n}", "Test {n}", "टेस्ट {n}", "測試 {n}", "测试 {n}"],
  input: ["In", "Entra", "Entrée", "इनपुट", "輸入", "输入"],
  want: ["Want", "Esperado", "Attendu", "चाहिए", "預期", "预期"],
  got: ["Got", "Saiu", "Obtenu", "मिला", "得到", "得到"],
  line: ["Line {n}", "Linha {n}", "Ligne {n}", "पंक्ति {n}", "第 {n} 行", "第 {n} 行"],
  code: ["Your program", "Seu programa", "Ton programme", "तुम्हारा प्रोग्राम", "你的程式", "你的程序"],
  onCpu: ["On the CPU you built", "Na CPU que você construiu", "Sur le CPU que tu as construit", "तुम्हारे बनाए CPU पर", "在你做出的 CPU 上", "在你做出的 CPU 上"],
  gatesFromNand: ["{n} gates, from NAND up", "{n} portas, a partir de NAND", "{n} portes, à partir de NAND", "{n} गेट, NAND से शुरू", "{n} 個邏輯閘，從 NAND 開始", "{n} 个逻辑门，从 NAND 开始"],
  onCpuLead: ["Your program, on the computer you built from NAND gates.", "Seu programa, no computador que você construiu com portas NAND.", "Ton programme, sur l’ordinateur que tu as construit avec des portes NAND.", "तुम्हारा प्रोग्राम, NAND गेट से बने तुम्हारे कंप्यूटर पर।", "你的程式，跑在你用 NAND 閘做出的電腦上。", "你的程序，跑在你用 NAND 门做出的电脑上。"],
  wrote: ["wrote {list}", "escreveu {list}", "a écrit {list}", "लिखा {list}", "寫出 {list}", "写出 {list}"],
  nothing: ["nothing", "nada", "rien", "कुछ नहीं", "沒有東西", "没有东西"],
  wantList: ["want {list}", "esperado {list}", "attendu {list}", "चाहिए {list}", "預期 {list}", "预期 {list}"],
  disagree: ["Your CPU and the reference disagree.", "Sua CPU e a referência discordam.", "Ton CPU et la référence ne sont pas d’accord.", "तुम्हारा CPU और संदर्भ अलग नतीजे देते हैं।", "你的 CPU 和參考答案不一致。", "你的 CPU 和参考答案不一致。"],
  programNeedsFix: [
    "Your CPU ran it exactly like the reference Mini-Beta, so it’s the program that needs fixing, not the hardware.",
    "Sua CPU rodou exatamente como o Mini-Beta de referência, então é o programa que precisa de ajuste, não o hardware.",
    "Ton CPU l’a exécuté exactement comme le Mini-Beta de référence : c’est le programme qu’il faut corriger, pas le matériel.",
    "तुम्हारे CPU ने इसे संदर्भ Mini-Beta जैसा ही चलाया, इसलिए सुधार प्रोग्राम में चाहिए, हार्डवेयर में नहीं।",
    "你的 CPU 跑得和參考 Mini-Beta 一模一樣，所以要修的是程式，不是硬體。",
    "你的 CPU 跑得和参考 Mini-Beta 一模一样，所以要改的是程序，不是硬件。",
  ],
  onYourMiniBeta: ["Test {n} on your Mini-Beta", "Teste {n} no seu Mini-Beta", "Test {n} sur ton Mini-Beta", "तुम्हारे Mini-Beta पर टेस्ट {n}", "在你的 Mini-Beta 上測試 {n}", "在你的 Mini-Beta 上测试 {n}"],
  cycle: ["cycle {n}", "ciclo {n}", "cycle {n}", "चक्र {n}", "第 {n} 週期", "第 {n} 周期"],
  ldi: ["Rc = v", "Rc = v", "Rc = v", "Rc = v", "Rc = v", "Rc = v"],
  io: ["read an input · write an output", "ler uma entrada · escrever uma saída", "lire une entrée · écrire une sortie", "इनपुट पढ़ो · आउटपुट लिखो", "讀入一個輸入 · 寫出一個輸出", "读入一个输入 · 写出一个输出"],
  br: ["always jump · HALT() stops", "sempre pula · HALT() para", "saute toujours · HALT() arrête", "हमेशा कूदो · HALT() रोकता है", "一定跳躍 · HALT() 停止", "一定跳转 · HALT() 停止"],
  whyStarved: ["It asked for more inputs than there are.", "Pediu mais entradas do que existem.", "Il a demandé plus d’entrées qu’il n’y en a.", "इसने जितने इनपुट हैं उससे ज़्यादा माँगे।", "它要的輸入比實際的多。", "它要的输入比实际的多。"],
  whyNoHalt: ["It never reached HALT(). Is a loop missing its exit?", "Nunca chegou ao HALT(). Falta uma saída no laço?", "Il n’a jamais atteint HALT(). Une boucle n’a-t-elle pas de sortie ?", "यह कभी HALT() तक नहीं पहुँचा। क्या किसी लूप से निकलने का रास्ता नहीं है?", "它一直沒有走到 HALT()。是不是有迴圈少了出口？", "它一直没有走到 HALT()。是不是有循环少了出口？"],
  whyShort: ["It stopped before writing every output.", "Parou antes de escrever todas as saídas.", "Il s’est arrêté avant d’écrire toutes les sorties.", "सारे आउटपुट लिखने से पहले ही रुक गया।", "還沒寫完所有輸出就停了。", "还没写完所有输出就停了。"],
  whyLong: ["It wrote more outputs than expected.", "Escreveu mais saídas do que o esperado.", "Il a écrit plus de sorties que prévu.", "उम्मीद से ज़्यादा आउटपुट लिखे।", "寫出的輸出比預期的多。", "写出的输出比预期的多。"],
  whyWrong: ["Some outputs have the wrong value.", "Algumas saídas têm o valor errado.", "Certaines sorties ont une mauvaise valeur.", "कुछ आउटपुट का मान गलत है।", "有些輸出的值不對。", "有些输出的值不对。"],
} satisfies Record<string, Translations>;

export type ProgramUiKey = keyof typeof ui;
export function programUi(locale: Locale, key: ProgramUiKey, vars?: Record<string, string | number>) {
  return fill(at(ui[key], locale), vars);
}

/** The grader explains failures in English; show the same sentence in the learner's language. */
const WHY: Record<string, ProgramUiKey> = {
  "It asked for more inputs than there are.": "whyStarved",
  "It never reached HALT() — is a loop missing its exit?": "whyNoHalt",
  "It stopped before writing every output.": "whyShort",
  "It wrote more outputs than expected.": "whyLong",
  "Some outputs have the wrong value.": "whyWrong",
};
export function programWhy(locale: Locale, why: string | undefined) {
  if (!why) return "";
  const key = WHY[why];
  return key ? programUi(locale, key) : why;
}

type PuzzleCopy = { title: Translations; story: Translations; idea: Translations };
const puzzles: Record<string, PuzzleCopy> = {
  echo: {
    title: ["Echo", "Eco", "Écho", "गूँज", "回聲", "回声"],
    story: [
      "Read one number and write it straight back out. Your first program!",
      "Leia um número e escreva ele de volta. Seu primeiro programa!",
      "Lis un nombre et réécris-le tel quel. Ton premier programme !",
      "एक संख्या पढ़ो और उसे वैसे ही वापस लिखो। तुम्हारा पहला प्रोग्राम!",
      "讀入一個數字，然後原封不動寫出來。你的第一個程式！",
      "读入一个数字，然后原样写出来。你的第一个程序！",
    ],
    idea: [
      "A program is a list of instructions the CPU runs top to bottom.",
      "Um programa é uma lista de instruções que a CPU executa de cima para baixo.",
      "Un programme est une liste d’instructions que le CPU exécute de haut en bas.",
      "प्रोग्राम निर्देशों की सूची है जिसे CPU ऊपर से नीचे चलाता है।",
      "程式就是一串指令，CPU 由上而下一條條執行。",
      "程序就是一串指令，CPU 从上到下一条条执行。",
    ],
  },
  add2: {
    title: ["Add two numbers", "Some dois números", "Additionne deux nombres", "दो संख्याएँ जोड़ो", "兩數相加", "两数相加"],
    story: [
      "Read two numbers and write their sum.",
      "Leia dois números e escreva a soma.",
      "Lis deux nombres et écris leur somme.",
      "दो संख्याएँ पढ़ो और उनका जोड़ लिखो।",
      "讀入兩個數字，寫出它們的和。",
      "读入两个数字，写出它们的和。",
    ],
    idea: [
      "Registers hold values while the CPU works on them.",
      "Registradores guardam valores enquanto a CPU trabalha com eles.",
      "Les registres gardent les valeurs pendant que le CPU travaille dessus.",
      "रजिस्टर मान रखते हैं जब तक CPU उन पर काम करता है।",
      "暫存器在 CPU 運算時保存數值。",
      "寄存器在 CPU 运算时保存数值。",
    ],
  },
  countdown: {
    title: ["Countdown", "Contagem regressiva", "Compte à rebours", "उलटी गिनती", "倒數", "倒数"],
    story: [
      "Read N, then write N, N−1, … down to 1.",
      "Leia N e escreva N, N−1, … até 1.",
      "Lis N, puis écris N, N−1, … jusqu’à 1.",
      "N पढ़ो, फिर N, N−1, … 1 तक लिखो।",
      "讀入 N，然後寫出 N、N−1……一直到 1。",
      "读入 N，然后写出 N、N−1……一直到 1。",
    ],
    idea: [
      "A loop is a branch that jumps back up.",
      "Um laço é um desvio que pula de volta para cima.",
      "Une boucle est un saut qui remonte.",
      "लूप एक ब्रांच है जो वापस ऊपर कूदती है।",
      "迴圈就是跳回上面的分支。",
      "循环就是跳回上面的分支。",
    ],
  },
  sum: {
    title: ["Running total", "Total acumulado", "Total cumulé", "चालू जोड़", "累加總和", "累加总和"],
    story: [
      "Numbers keep arriving until a 0. Write their total.",
      "Números chegam até vir um 0. Escreva o total.",
      "Des nombres arrivent jusqu’à un 0. Écris leur total.",
      "संख्याएँ आती रहती हैं जब तक 0 न आए। उनका कुल लिखो।",
      "數字一直進來，直到出現 0。寫出它們的總和。",
      "数字一直进来，直到出现 0。写出它们的总和。",
    ],
    idea: [
      "BEQ makes a decision: keep going, or leave the loop.",
      "BEQ toma uma decisão: continuar ou sair do laço.",
      "BEQ prend une décision : continuer ou sortir de la boucle.",
      "BEQ फ़ैसला करता है: आगे बढ़ो या लूप से निकलो।",
      "BEQ 負責做決定：繼續，還是離開迴圈。",
      "BEQ 负责做决定：继续，还是离开循环。",
    ],
  },
  mul: {
    title: ["Multiply with adding", "Multiplique somando", "Multiplier en additionnant", "जोड़कर गुणा करो", "用加法做乘法", "用加法做乘法"],
    story: [
      "Our CPU has no multiply. Read A and B, write A × B anyway.",
      "Nossa CPU não sabe multiplicar. Leia A e B e escreva A × B mesmo assim.",
      "Notre CPU ne sait pas multiplier. Lis A et B, et écris quand même A × B.",
      "हमारे CPU में गुणा नहीं है। फिर भी A और B पढ़कर A × B लिखो।",
      "我們的 CPU 沒有乘法。讀入 A 和 B，還是要寫出 A × B。",
      "我们的 CPU 没有乘法。读入 A 和 B，还是要写出 A × B。",
    ],
    idea: [
      "Hardware can be simple when software repeats a simple step.",
      "O hardware pode ser simples quando o software repete um passo simples.",
      "Le matériel peut rester simple quand le logiciel répète une étape simple.",
      "जब सॉफ़्टवेयर एक आसान कदम दोहराता है, तो हार्डवेयर सरल रह सकता है।",
      "軟體重複簡單的步驟，硬體就能保持簡單。",
      "软件重复简单的步骤，硬件就能保持简单。",
    ],
  },
  max: {
    title: ["The biggest one", "O maior", "Le plus grand", "सबसे बड़ा", "最大的那個", "最大的那个"],
    story: [
      "Numbers arrive until a 0. Write the biggest.",
      "Números chegam até vir um 0. Escreva o maior.",
      "Des nombres arrivent jusqu’à un 0. Écris le plus grand.",
      "संख्याएँ आती हैं जब तक 0 न आए। सबसे बड़ी लिखो।",
      "數字一直進來，直到出現 0。寫出最大的那個。",
      "数字一直进来，直到出现 0。写出最大的那个。",
    ],
    idea: [
      "CMPLT turns a question into a 0 or 1 you can branch on.",
      "CMPLT transforma uma pergunta em 0 ou 1 para você decidir o desvio.",
      "CMPLT transforme une question en 0 ou 1 sur lequel tu peux sauter.",
      "CMPLT एक सवाल को 0 या 1 में बदलता है, जिस पर तुम ब्रांच कर सकते हो।",
      "CMPLT 把問題變成 0 或 1，讓你決定要不要跳。",
      "CMPLT 把问题变成 0 或 1，让你决定要不要跳。",
    ],
  },
  reverse: {
    title: ["Backwards", "De trás para frente", "À l’envers", "उलटा", "倒過來", "倒过来"],
    story: [
      "Read 4 numbers. Write them in reverse order.",
      "Leia 4 números. Escreva-os na ordem inversa.",
      "Lis 4 nombres. Écris-les dans l’ordre inverse.",
      "4 संख्याएँ पढ़ो। उन्हें उलटे क्रम में लिखो।",
      "讀入 4 個數字，倒過來寫出。",
      "读入 4 个数字，倒过来写出。",
    ],
    idea: [
      "Memory remembers more than registers can hold; ST and LD move data in and out.",
      "A memória guarda mais do que os registradores; ST e LD levam e trazem dados.",
      "La mémoire retient plus que les registres ; ST et LD y font entrer et sortir les données.",
      "मेमोरी रजिस्टर से ज़्यादा याद रखती है; ST और LD डेटा अंदर-बाहर ले जाते हैं।",
      "記憶體能存的比暫存器多；ST 和 LD 負責把資料存進去、讀出來。",
      "内存能存的比寄存器多；ST 和 LD 负责把数据存进去、读出来。",
    ],
  },
  fib: {
    title: ["Fibonacci", "Fibonacci", "Fibonacci", "फ़िबोनाची", "費氏數列", "斐波那契"],
    story: [
      "Read N and write the first N Fibonacci numbers: 1, 1, 2, 3, 5…",
      "Leia N e escreva os N primeiros números de Fibonacci: 1, 1, 2, 3, 5…",
      "Lis N et écris les N premiers nombres de Fibonacci : 1, 1, 2, 3, 5…",
      "N पढ़ो और पहली N फ़िबोनाची संख्याएँ लिखो: 1, 1, 2, 3, 5…",
      "讀入 N，寫出前 N 個費氏數：1、1、2、3、5……",
      "读入 N，写出前 N 个斐波那契数：1、1、2、3、5……",
    ],
    idea: [
      "Each step builds on the last two. Keep them in registers and shuffle.",
      "Cada passo usa os dois anteriores. Guarde-os em registradores e troque.",
      "Chaque étape s’appuie sur les deux précédentes. Garde-les dans des registres et fais-les tourner.",
      "हर कदम पिछले दो पर टिका है। उन्हें रजिस्टर में रखो और अदला-बदली करो।",
      "每一步都靠前兩個數。把它們放在暫存器裡輪流更新。",
      "每一步都靠前两个数。把它们放在寄存器里轮流更新。",
    ],
  },
  "double-call": {
    title: ["Call a helper", "Chame um ajudante", "Appelle une aide", "मददगार को बुलाओ", "呼叫小幫手", "调用小帮手"],
    story: [
      "Read numbers until a 0. Write each one doubled, using a helper you call with BR(label, R2) and return from with JMP(R2).",
      "Leia números até vir um 0. Escreva cada um dobrado, usando um ajudante chamado com BR(label, R2) e que volta com JMP(R2).",
      "Lis des nombres jusqu’à un 0. Écris chacun doublé, avec une aide appelée par BR(label, R2) et dont on revient par JMP(R2).",
      "0 आने तक संख्याएँ पढ़ो। हर एक को दोगुना लिखो, एक मददगार से जिसे BR(label, R2) से बुलाते हो और JMP(R2) से लौटते हो।",
      "一直讀數字直到 0。把每個數乘以 2 寫出，用 BR(label, R2) 呼叫小幫手，再用 JMP(R2) 返回。",
      "一直读数字直到 0。把每个数乘以 2 写出，用 BR(label, R2) 调用小帮手，再用 JMP(R2) 返回。",
    ],
    idea: [
      "A procedure call remembers where to come back to (the Beta keeps it in a register too).",
      "Uma chamada de procedimento lembra para onde voltar (o Beta também guarda isso num registrador).",
      "Un appel de procédure retient où revenir (le Beta le garde aussi dans un registre).",
      "प्रोसीजर कॉल याद रखती है कि कहाँ लौटना है (Beta भी इसे एक रजिस्टर में रखता है)।",
      "呼叫程序時會記住要回到哪裡（Beta 也是把它放在暫存器裡）。",
      "调用过程时会记住要回到哪里（Beta 也是把它放在寄存器里）。",
    ],
  },
};

/** A puzzle's title, story or idea in the learner's language ("" when the puzzle is unknown). */
export function programText(locale: Locale, id: string, field: keyof PuzzleCopy) {
  const p = puzzles[id];
  return p ? at(p[field], locale) : "";
}

const OPS: Record<string, Translations> = {
  "Rc = Ra AND Rb (bit by bit)": ["Rc = Ra AND Rb (bit by bit)", "Rc = Ra AND Rb (bit a bit)", "Rc = Ra AND Rb (bit à bit)", "Rc = Ra AND Rb (बिट-दर-बिट)", "Rc = Ra AND Rb（逐位元）", "Rc = Ra AND Rb（逐位）"],
  "Rc = Ra OR Rb (bit by bit)": ["Rc = Ra OR Rb (bit by bit)", "Rc = Ra OR Rb (bit a bit)", "Rc = Ra OR Rb (bit à bit)", "Rc = Ra OR Rb (बिट-दर-बिट)", "Rc = Ra OR Rb（逐位元）", "Rc = Ra OR Rb（逐位）"],
  "Rc = Ra XOR Rb (bit by bit)": ["Rc = Ra XOR Rb (bit by bit)", "Rc = Ra XOR Rb (bit a bit)", "Rc = Ra XOR Rb (bit à bit)", "Rc = Ra XOR Rb (बिट-दर-बिट)", "Rc = Ra XOR Rb（逐位元）", "Rc = Ra XOR Rb（逐位）"],
  "Rc = 1 if Ra = Rb, else 0": ["Rc = 1 if Ra = Rb, else 0", "Rc = 1 se Ra = Rb, senão 0", "Rc = 1 si Ra = Rb, sinon 0", "Ra = Rb हो तो Rc = 1, नहीं तो 0", "若 Ra = Rb 則 Rc = 1，否則 0", "若 Ra = Rb 则 Rc = 1，否则 0"],
  "Rc = 1 if Ra < Rb, else 0": ["Rc = 1 if Ra < Rb, else 0", "Rc = 1 se Ra < Rb, senão 0", "Rc = 1 si Ra < Rb, sinon 0", "Ra < Rb हो तो Rc = 1, नहीं तो 0", "若 Ra < Rb 則 Rc = 1，否則 0", "若 Ra < Rb 则 Rc = 1，否则 0"],
  "Rc = Ra shifted left by Rb": ["Rc = Ra shifted left by Rb", "Rc = Ra deslocado Rb à esquerda", "Rc = Ra décalé de Rb à gauche", "Rc = Ra को Rb बार बाएँ खिसकाओ", "Rc = Ra 左移 Rb 位", "Rc = Ra 左移 Rb 位"],
  "Rc = Ra shifted right by Rb": ["Rc = Ra shifted right by Rb", "Rc = Ra deslocado Rb à direita", "Rc = Ra décalé de Rb à droite", "Rc = Ra को Rb बार दाएँ खिसकाओ", "Rc = Ra 右移 Rb 位", "Rc = Ra 右移 Rb 位"],
  "Rc = Ra + literal": ["Rc = Ra + literal", "Rc = Ra + constante", "Rc = Ra + constante", "Rc = Ra + स्थिरांक", "Rc = Ra + 常數", "Rc = Ra + 常数"],
  "Rc = Ra AND literal": ["Rc = Ra AND literal", "Rc = Ra AND constante", "Rc = Ra AND constante", "Rc = Ra AND स्थिरांक", "Rc = Ra AND 常數", "Rc = Ra AND 常数"],
  "Rc = memory[Ra + literal]": ["Rc = memory[Ra + literal]", "Rc = memória[Ra + constante]", "Rc = mémoire[Ra + constante]", "Rc = मेमोरी[Ra + स्थिरांक]", "Rc = 記憶體[Ra + 常數]", "Rc = 内存[Ra + 常数]"],
  "memory[Ra + literal] = Rc": ["memory[Ra + literal] = Rc", "memória[Ra + constante] = Rc", "mémoire[Ra + constante] = Rc", "मेमोरी[Ra + स्थिरांक] = Rc", "記憶體[Ra + 常數] = Rc", "内存[Ra + 常数] = Rc"],
  "Rc = PC + 1; if Ra = 0, jump to literal": ["Rc = PC + 1; if Ra = 0, jump to literal", "Rc = PC + 1; se Ra = 0, pula para a constante", "Rc = PC + 1 ; si Ra = 0, saute à la constante", "Rc = PC + 1; Ra = 0 हो तो स्थिरांक पर कूदो", "Rc = PC + 1；若 Ra = 0 就跳到常數位置", "Rc = PC + 1；若 Ra = 0 就跳到常数位置"],
  "Rc = PC + 1; if Ra ≠ 0, jump to literal": ["Rc = PC + 1; if Ra ≠ 0, jump to literal", "Rc = PC + 1; se Ra ≠ 0, pula para a constante", "Rc = PC + 1 ; si Ra ≠ 0, saute à la constante", "Rc = PC + 1; Ra ≠ 0 हो तो स्थिरांक पर कूदो", "Rc = PC + 1；若 Ra ≠ 0 就跳到常數位置", "Rc = PC + 1；若 Ra ≠ 0 就跳到常数位置"],
  "Rc = PC + 1; jump to the address in Ra": ["Rc = PC + 1; jump to the address in Ra", "Rc = PC + 1; pula para o endereço em Ra", "Rc = PC + 1 ; saute à l’adresse dans Ra", "Rc = PC + 1; Ra में लिखे पते पर कूदो", "Rc = PC + 1；跳到 Ra 裡的位址", "Rc = PC + 1；跳到 Ra 里的地址"],
};
/** One line per instruction for the sheet; plain formulas stay as they are. */
export function opText(locale: Locale, does: string) {
  const t = OPS[does];
  return t ? at(t, locale) : does;
}
