import type { Locale, Text } from "../i18n";

export interface LevelIO {
  label: string;
  bits?: number;
}

export interface SeqStep {
  set?: Record<string, number>;
  expect?: Record<string, number>;
}

export interface Level {
  id: string;
  title: Text;
  story: Text;
  hint: Text;
  inputs: LevelIO[];
  outputs: LevelIO[];
  /** Primitive part kinds the player may use. */
  allowed: string[];
  /** Earlier levels whose solutions are available as chips. */
  chips: string[];
  /** Combinational spec: maps input values (in order) to output values. */
  fn?: (ins: number[]) => number[];
  /** Sequential spec: a script of input changes and expectations. */
  steps?: SeqStep[];
  par: number;
  /** Name given to the chip this level unlocks. */
  unlock?: { name: string; glyph: string; color: string };
  /** Visual chapter grouping. */
  chapter: number;
}

const b = (x: boolean) => (x ? 1 : 0);

export const CHAPTERS: { en: string[] } & Partial<Record<Locale, string[]>> = {
  en: ["First light", "Logic from NAND", "Arithmetic", "Memory", "Toward a GPU"],
  pt: ["Primeira luz", "Lógica a partir de NAND", "Aritmética", "Memória", "Rumo à GPU"],
  hi: ["पहली रोशनी", "NAND से लॉजिक", "अंकगणित", "मेमोरी", "GPU की ओर"],
  "zh-TW": ["第一道光", "從 NAND 建立邏輯", "算術", "記憶體", "邁向 GPU"],
};

export const LEVELS: Level[] = [
  {
    id: "wire",
    chapter: 0,
    title: { en: "Make the light turn on", pt: "Acenda a luz", hi: "बत्ती जलाओ", "zh-TW": "讓燈亮起來" },
    story: {
      en: "Every computer starts with a wire. Connect switch A to light Y, then flip A.",
      pt: "Todo computador começa com um fio. Ligue a chave A à luz Y e depois alterne A.",
      hi: "हर कंप्यूटर एक तार से शुरू होता है। स्विच A को लाइट Y से जोड़ो, फिर A को पलटो।",
      "zh-TW": "每台電腦都從一條導線開始。把開關 A 接到燈 Y，然後切換 A。",
    },
    hint: { en: "Drag from the dot on A's right side to the dot on Y.", pt: "Arraste do ponto à direita de A até o ponto de Y.", hi: "A के दाईं ओर वाले बिंदु से Y के बिंदु तक खींचो।", "zh-TW": "從 A 右側的圓點拖曳到 Y 的圓點。" },
    inputs: [{ label: "A" }],
    outputs: [{ label: "Y" }],
    allowed: [],
    chips: [],
    fn: ([a]) => [a!],
    par: 0,
  },
  {
    id: "not",
    chapter: 1,
    title: { en: "NOT from NAND", pt: "NOT a partir de NAND", hi: "NAND से NOT", "zh-TW": "用 NAND 做出 NOT" },
    story: {
      en: "You get one kind of gate: NAND. It's 0 only when both inputs are 1. Build an inverter: Y should be the opposite of A.",
      pt: "Você só tem um tipo de porta: NAND. Ela é 0 só quando as duas entradas são 1. Construa um inversor: Y deve ser o oposto de A.",
      hi: "तुम्हारे पास सिर्फ़ एक तरह का गेट है: NAND। यह 0 तभी देता है जब दोनों इनपुट 1 हों। एक इन्वर्टर बनाओ: Y हमेशा A का उल्टा होना चाहिए।",
      "zh-TW": "你只有一種閘：NAND 閘。只有兩個輸入都是 1 時，它才輸出 0。做一個反相器：Y 要和 A 相反。",
    },
    hint: { en: "What does NAND do when both of its inputs are the same?", pt: "O que a NAND faz quando as duas entradas são iguais?", hi: "जब NAND के दोनों इनपुट एक जैसे हों, तब वह क्या करता है?", "zh-TW": "當 NAND 閘的兩個輸入相同時，它會輸出什麼？" },
    inputs: [{ label: "A" }],
    outputs: [{ label: "Y" }],
    allowed: ["nand"],
    chips: [],
    fn: ([a]) => [b(!a)],
    par: 1,
    unlock: { name: "NOT", glyph: "NOT", color: "#60a5fa" },
  },
  {
    id: "and",
    chapter: 1,
    title: { en: "AND", pt: "AND", hi: "AND गेट", "zh-TW": "AND 閘" },
    story: { en: "Y is 1 only when A and B are both 1.", pt: "Y é 1 só quando A e B são ambos 1.", hi: "Y तभी 1 होगा जब A और B दोनों 1 हों।", "zh-TW": "只有 A 和 B 都是 1 時，Y 才是 1。" },
    hint: { en: "AND is just NAND, inverted. Your NOT chip is in the parts panel.", pt: "AND é só NAND invertida. Seu chip NOT está no painel de peças.", hi: "AND बस उल्टा किया हुआ NAND है। तुम्हारी NOT चिप पार्ट्स पैनल में है।", "zh-TW": "AND 閘就是反相後的 NAND 閘。你的 NOT 晶片在零件面板裡。" },
    inputs: [{ label: "A" }, { label: "B" }],
    outputs: [{ label: "Y" }],
    allowed: ["nand"],
    chips: ["not"],
    fn: ([a, c]) => [b(!!a && !!c)],
    par: 2,
    unlock: { name: "AND", glyph: "AND", color: "#34d399" },
  },
  {
    id: "or",
    chapter: 1,
    title: { en: "OR", pt: "OR", hi: "OR गेट", "zh-TW": "OR 閘" },
    story: { en: "Y is 1 when A or B (or both) is 1.", pt: "Y é 1 quando A ou B (ou ambos) é 1.", hi: "जब A या B (या दोनों) 1 हों, तब Y 1 होता है।", "zh-TW": "A 或 B（或兩者）是 1 時，Y 就是 1。" },
    hint: {
      en: "De Morgan: A OR B = NOT( NOT A AND NOT B ). And NAND is already NOT-AND…",
      pt: "De Morgan: A OU B = NÃO( NÃO A E NÃO B ). E NAND já é NÃO-E…",
      hi: "डी मॉर्गन: A OR B = NOT( NOT A AND NOT B )। और NAND तो पहले से ही NOT-AND है…",
      "zh-TW": "笛摩根定律：A OR B = NOT( NOT A AND NOT B )。而 NAND 本來就是 NOT-AND……",
    },
    inputs: [{ label: "A" }, { label: "B" }],
    outputs: [{ label: "Y" }],
    allowed: ["nand"],
    chips: ["not", "and"],
    fn: ([a, c]) => [b(!!a || !!c)],
    par: 3,
    unlock: { name: "OR", glyph: "OR", color: "#f472b6" },
  },
  {
    id: "xor",
    chapter: 1,
    title: { en: "XOR", pt: "XOR", hi: "XOR गेट", "zh-TW": "XOR 閘" },
    story: {
      en: "Exclusive OR: Y is 1 when A and B are different. It's the heart of addition.",
      pt: "OU exclusivo: Y é 1 quando A e B são diferentes. É o coração da soma.",
      hi: "एक्सक्लूसिव OR: जब A और B अलग-अलग हों, तब Y 1 होता है। यही जोड़ का दिल है।",
      "zh-TW": "互斥或：A 和 B 不同時，Y 就是 1。它是加法的核心。",
    },
    hint: { en: "Try (A OR B) AND NOT (A AND B). Can you do it in 4 NANDs?", pt: "Tente (A OU B) E NÃO (A E B). Consegue com 4 NANDs?", hi: "(A OR B) AND NOT (A AND B) आज़माओ। क्या तुम इसे 4 NAND से बना सकते हो?", "zh-TW": "試試 (A OR B) AND NOT (A AND B)。你能只用 4 個 NAND 閘做到嗎？" },
    inputs: [{ label: "A" }, { label: "B" }],
    outputs: [{ label: "Y" }],
    allowed: ["nand"],
    chips: ["not", "and", "or"],
    fn: ([a, c]) => [b(a !== c)],
    par: 4,
    unlock: { name: "XOR", glyph: "XOR", color: "#fbbf24" },
  },
  {
    id: "mux",
    chapter: 1,
    title: { en: "The chooser", pt: "O seletor", hi: "चुनने वाला", "zh-TW": "選擇器" },
    story: {
      en: "A multiplexer passes A when S is 0 and B when S is 1. CPUs are made of thousands of these.",
      pt: "Um multiplexador passa A quando S é 0 e B quando S é 1. CPUs são feitas de milhares deles.",
      hi: "मल्टीप्लेक्सर S के 0 होने पर A को और 1 होने पर B को आगे भेजता है। CPU ऐसे हज़ारों मल्टीप्लेक्सर से बने होते हैं।",
      "zh-TW": "多工器在 S 為 0 時送出 A，S 為 1 時送出 B。CPU 裡有成千上萬個多工器。",
    },
    hint: { en: "(A AND NOT S) OR (B AND S)", pt: "(A E NÃO S) OU (B E S)", hi: "(A AND NOT S) OR (B AND S)", "zh-TW": "(A AND NOT S) OR (B AND S)" },
    inputs: [{ label: "A" }, { label: "B" }, { label: "S" }],
    outputs: [{ label: "Y" }],
    allowed: ["nand"],
    chips: ["not", "and", "or", "xor"],
    fn: ([a, c, s]) => [s ? c! : a!],
    par: 4,
    unlock: { name: "MUX", glyph: "MUX", color: "#a78bfa" },
  },
  {
    id: "half",
    chapter: 2,
    title: { en: "Half adder", pt: "Meio somador", hi: "हाफ ऐडर", "zh-TW": "半加法器" },
    story: {
      en: "Add two bits. S is the sum bit, C is the carry: 1 + 1 = 10 in binary.",
      pt: "Some dois bits. S é o bit de soma, C é o vai-um: 1 + 1 = 10 em binário.",
      hi: "दो बिट जोड़ो। S योग (sum) बिट है, C कैरी है: बाइनरी में 1 + 1 = 10।",
      "zh-TW": "把兩個位元相加。S 是和的位元，C 是進位：二進位中 1 + 1 = 10。",
    },
    hint: { en: "Look at the truth table: S is XOR, C is AND.", pt: "Olhe a tabela verdade: S é XOR, C é AND.", hi: "ट्रुथ टेबल देखो: S, XOR है और C, AND है।", "zh-TW": "看看真值表：S 是 XOR，C 是 AND。" },
    inputs: [{ label: "A" }, { label: "B" }],
    outputs: [{ label: "S" }, { label: "C" }],
    allowed: ["nand"],
    chips: ["not", "and", "or", "xor"],
    fn: ([a, c]) => [(a! + c!) & 1, (a! + c!) >> 1],
    par: 5,
    unlock: { name: "Half Adder", glyph: "HA", color: "#2dd4bf" },
  },
  {
    id: "full",
    chapter: 2,
    title: { en: "Full adder", pt: "Somador completo", hi: "फ़ुल ऐडर", "zh-TW": "全加法器" },
    story: {
      en: "Add three bits: A, B, and a carry coming in from the column to the right.",
      pt: "Some três bits: A, B e o vai-um que vem da coluna à direita.",
      hi: "तीन बिट जोड़ो: A, B, और दाईं ओर वाले कॉलम से आने वाला कैरी।",
      "zh-TW": "把三個位元相加：A、B，以及從右邊那一欄傳來的進位。",
    },
    hint: { en: "Two half adders and an OR.", pt: "Dois meio somadores e um OR.", hi: "दो हाफ ऐडर और एक OR।", "zh-TW": "兩個半加法器加一個 OR 閘。" },
    inputs: [{ label: "A" }, { label: "B" }, { label: "Cin" }],
    outputs: [{ label: "S" }, { label: "Cout" }],
    allowed: ["nand"],
    chips: ["not", "and", "or", "xor", "half"],
    fn: ([a, c, d]) => [(a! + c! + d!) & 1, (a! + c! + d!) >> 1],
    par: 9,
    unlock: { name: "Full Adder", glyph: "FA", color: "#f59e0b" },
  },
  {
    id: "adder4",
    chapter: 2,
    title: { en: "4-bit adder", pt: "Somador de 4 bits", hi: "4-बिट ऐडर", "zh-TW": "4 位元加法器" },
    story: {
      en: "Chain four full adders so the carry ripples from bit 0 to bit 3. Use splitters to break the numbers into bits and a merger to put the sum back together.",
      pt: "Encadeie quatro somadores completos para o vai-um propagar do bit 0 ao bit 3. Use divisores para separar os números em bits e uma junção para remontar a soma.",
      hi: "चार फ़ुल ऐडर को एक कड़ी में जोड़ो ताकि कैरी बिट 0 से बिट 3 तक लहर की तरह आगे बढ़े। संख्याओं को बिट में तोड़ने के लिए स्प्लिटर और योग को वापस जोड़ने के लिए मर्जर का इस्तेमाल करो।",
      "zh-TW": "把四個全加法器串起來，讓進位從位元 0 一路漣波到位元 3。用分線器把數字拆成位元，再用合併器把和組回來。",
    },
    hint: { en: "Bit 0's carry-in can be a constant 0.", pt: "O vai-um de entrada do bit 0 pode ser uma constante 0.", hi: "बिट 0 का कैरी-इन एक स्थिर 0 (कॉन्स्टेंट) हो सकता है।", "zh-TW": "位元 0 的進位輸入可以接常數 0。" },
    inputs: [
      { label: "A", bits: 4 },
      { label: "B", bits: 4 },
    ],
    outputs: [
      { label: "S", bits: 4 },
      { label: "C" },
    ],
    allowed: ["nand", "split", "merge", "const"],
    chips: ["not", "and", "or", "xor", "half", "full"],
    fn: ([a, c]) => [(a! + c!) & 15, (a! + c!) >> 4],
    par: 36,
    unlock: { name: "Adder 4", glyph: "ADD4", color: "#fb923c" },
  },
  {
    id: "latch",
    chapter: 3,
    title: { en: "Remember", pt: "Lembre", hi: "याद रखो", "zh-TW": "記住" },
    story: {
      en: "Build a set/reset latch. S=1 turns Q on, R=1 turns it off, and when both are 0, Q remembers. This is how a computer holds a bit: a loop that feeds itself.",
      pt: "Construa um latch set/reset. S=1 liga Q, R=1 desliga, e quando ambos são 0, Q lembra. É assim que um computador guarda um bit: um laço que se realimenta.",
      hi: "एक सेट/रीसेट लैच बनाओ। S=1 से Q चालू होता है, R=1 से बंद, और जब दोनों 0 हों तो Q याद रखता है। कंप्यूटर ऐसे ही एक बिट संभालकर रखता है: एक लूप जो खुद को ही वापस खिलाता है।",
      "zh-TW": "做一個 SR 閂鎖器。S=1 讓 Q 變成 1，R=1 讓它變成 0，兩者都是 0 時，Q 會記住原本的值。電腦就是這樣保存一個位元：一個自己回饋給自己的迴路。",
    },
    hint: { en: "Two NANDs, each feeding the other. Invert S and R first.", pt: "Duas NANDs, uma alimentando a outra. Inverta S e R antes.", hi: "दो NAND, जो एक-दूसरे को खिलाते हैं। पहले S और R को उल्टा करो।", "zh-TW": "兩個 NAND 閘互相回饋。先把 S 和 R 反相。" },
    inputs: [{ label: "S" }, { label: "R" }],
    outputs: [{ label: "Q" }],
    allowed: ["nand"],
    chips: ["not", "and", "or"],
    steps: [
      { set: { S: 1, R: 0 }, expect: { Q: 1 } },
      { set: { S: 0, R: 0 }, expect: { Q: 1 } },
      { set: { S: 0, R: 1 }, expect: { Q: 0 } },
      { set: { S: 0, R: 0 }, expect: { Q: 0 } },
      { set: { S: 1, R: 0 }, expect: { Q: 1 } },
      { set: { S: 0, R: 0 }, expect: { Q: 1 } },
    ],
    par: 4,
    unlock: { name: "SR Latch", glyph: "SR", color: "#60a5fa" },
  },
  {
    id: "dlatch",
    chapter: 3,
    title: { en: "Data latch", pt: "Latch de dados", hi: "डेटा लैच", "zh-TW": "資料閂鎖器" },
    story: {
      en: "While E (enable) is 1, Q follows D. When E drops to 0, Q freezes on the last value.",
      pt: "Enquanto E (habilita) é 1, Q segue D. Quando E cai para 0, Q congela no último valor.",
      hi: "जब तक E (enable) 1 है, Q, D के पीछे चलता है। जब E गिरकर 0 हो जाता है, Q आख़िरी मान पर जम जाता है।",
      "zh-TW": "E（致能）為 1 時，Q 會跟著 D 變。E 降到 0 時，Q 就凍結在最後的值。",
    },
    hint: { en: "Feed your SR latch with S = D AND E, R = NOT D AND E.", pt: "Alimente seu latch SR com S = D E E, R = NÃO D E E.", hi: "अपने SR लैच को S = D AND E, R = NOT D AND E दो।", "zh-TW": "把 S = D AND E、R = NOT D AND E 接到你的 SR 閂鎖器。" },
    inputs: [{ label: "D" }, { label: "E" }],
    outputs: [{ label: "Q" }],
    allowed: ["nand"],
    chips: ["not", "and", "or", "latch"],
    steps: [
      { set: { D: 1, E: 1 }, expect: { Q: 1 } },
      { set: { D: 0, E: 1 }, expect: { Q: 0 } },
      { set: { D: 1, E: 1 }, expect: { Q: 1 } },
      { set: { D: 1, E: 0 }, expect: { Q: 1 } },
      { set: { D: 0, E: 0 }, expect: { Q: 1 } },
      { set: { D: 0, E: 1 }, expect: { Q: 0 } },
      { set: { D: 1, E: 0 }, expect: { Q: 0 } },
    ],
    par: 4,
    unlock: { name: "D Latch", glyph: "DL", color: "#818cf8" },
  },
  {
    id: "flipflop",
    chapter: 3,
    title: { en: "Flip-flop", pt: "Flip-flop", hi: "फ्लिप-फ्लॉप", "zh-TW": "正反器" },
    story: {
      en: "Q should only change at the instant CLK goes from 0 to 1. Two latches, back to back: a master and a slave.",
      pt: "Q só deve mudar no instante em que CLK vai de 0 para 1. Dois latches em sequência: um mestre e um escravo.",
      hi: "Q सिर्फ़ उसी पल बदलना चाहिए जब CLK 0 से 1 होता है। दो लैच, एक के पीछे एक: एक मास्टर और एक स्लेव।",
      "zh-TW": "Q 只能在 CLK 從 0 變成 1 的那一瞬間改變。兩個閂鎖器前後串接：一個主級、一個從級。",
    },
    hint: { en: "Master latch enabled by NOT CLK, slave latch enabled by CLK.", pt: "Latch mestre habilitado por NÃO CLK, escravo habilitado por CLK.", hi: "मास्टर लैच NOT CLK से चालू होता है, स्लेव लैच CLK से।", "zh-TW": "主閂鎖器由 NOT CLK 致能，從閂鎖器由 CLK 致能。" },
    inputs: [{ label: "D" }, { label: "CLK" }],
    outputs: [{ label: "Q" }],
    allowed: ["nand"],
    chips: ["not", "and", "or", "dlatch"],
    steps: [
      { set: { D: 0, CLK: 0 } },
      { set: { CLK: 1 }, expect: { Q: 0 } },
      { set: { D: 1 }, expect: { Q: 0 } },
      { set: { CLK: 0 }, expect: { Q: 0 } },
      { set: { CLK: 1 }, expect: { Q: 1 } },
      { set: { D: 0 }, expect: { Q: 1 } },
      { set: { CLK: 0 }, expect: { Q: 1 } },
      { set: { D: 1 } , expect: { Q: 1 } },
      { set: { D: 0 } },
      { set: { CLK: 1 }, expect: { Q: 0 } },
    ],
    par: 9,
    unlock: { name: "Flip-Flop", glyph: "DFF", color: "#38bdf8" },
  },
  {
    id: "counter",
    chapter: 3,
    title: { en: "Count to three", pt: "Conte até três", hi: "तीन तक गिनो", "zh-TW": "數到三" },
    story: {
      en: "Your first state machine: a 2-bit counter. Every rising edge of CLK adds one: 00 → 01 → 10 → 11 → 00.",
      pt: "Sua primeira máquina de estados: um contador de 2 bits. Cada borda de subida de CLK soma um: 00 → 01 → 10 → 11 → 00.",
      hi: "तुम्हारी पहली स्टेट मशीन: एक 2-बिट काउंटर। CLK के हर राइज़िंग एज पर एक जुड़ता है: 00 → 01 → 10 → 11 → 00।",
      "zh-TW": "你的第一個狀態機：2 位元計數器。CLK 的每個上升緣都加一：00 → 01 → 10 → 11 → 00。",
    },
    hint: {
      en: "Q0 flips every clock (D0 = NOT Q0). Q1 flips when Q0 is 1 (D1 = Q1 XOR Q0). Use R to reset with AND gates.",
      pt: "Q0 inverte a cada clock (D0 = NÃO Q0). Q1 inverte quando Q0 é 1 (D1 = Q1 XOR Q0). Use R para zerar com portas AND.",
      hi: "Q0 हर क्लॉक पर पलटता है (D0 = NOT Q0)। Q1 तब पलटता है जब Q0 1 हो (D1 = Q1 XOR Q0)। AND गेट के साथ R का इस्तेमाल करके रीसेट करो।",
      "zh-TW": "Q0 每個時脈翻轉一次（D0 = NOT Q0）。Q0 為 1 時 Q1 翻轉（D1 = Q1 XOR Q0）。用 AND 閘搭配 R 來重設。",
    },
    inputs: [{ label: "CLK" }, { label: "R" }],
    outputs: [{ label: "Q1" }, { label: "Q0" }],
    allowed: ["nand"],
    chips: ["not", "and", "or", "xor", "flipflop"],
    steps: [
      { set: { CLK: 0, R: 1 } },
      { set: { CLK: 1 } },
      { set: { CLK: 0, R: 0 }, expect: { Q1: 0, Q0: 0 } },
      { set: { CLK: 1 }, expect: { Q1: 0, Q0: 1 } },
      { set: { CLK: 0 }, expect: { Q1: 0, Q0: 1 } },
      { set: { CLK: 1 }, expect: { Q1: 1, Q0: 0 } },
      { set: { CLK: 0 } },
      { set: { CLK: 1 }, expect: { Q1: 1, Q0: 1 } },
      { set: { CLK: 0 } },
      { set: { CLK: 1 }, expect: { Q1: 0, Q0: 0 } },
    ],
    par: 30,
    unlock: { name: "Counter 2", glyph: "CNT", color: "#22d3ee" },
  },
  {
    id: "checker",
    chapter: 4,
    title: { en: "Your first shader", pt: "Seu primeiro shader", hi: "तुम्हारा पहला शेडर", "zh-TW": "你的第一個著色器" },
    story: {
      en: "A GPU runs a tiny program — a shader — for every pixel. Given a pixel's X and Y, output C=1 for the white squares of a checkerboard with 4×4-pixel squares.",
      pt: "Uma GPU roda um pequeno programa — um shader — para cada pixel. Dado X e Y de um pixel, saia C=1 nos quadrados brancos de um tabuleiro com quadrados de 4×4 pixels.",
      hi: "GPU हर पिक्सेल के लिए एक छोटा प्रोग्राम चलाता है — जिसे शेडर कहते हैं। पिक्सेल का X और Y दिया है; 4×4-पिक्सेल खानों वाले चेकरबोर्ड के सफ़ेद खानों पर C=1 दो।",
      "zh-TW": "GPU 會替每個像素執行一個小程式——著色器。給定像素的 X 和 Y，在 4×4 像素方格的棋盤白格上輸出 C=1。",
    },
    hint: { en: "Bit 2 of X tells you which column of squares you're in. Same for Y.", pt: "O bit 2 de X diz em qual coluna de quadrados você está. O mesmo para Y.", hi: "X का बिट 2 बताता है कि तुम खानों के किस कॉलम में हो। Y के लिए भी यही।", "zh-TW": "X 的位元 2 告訴你在第幾欄方格。Y 也一樣。" },
    inputs: [
      { label: "X", bits: 4 },
      { label: "Y", bits: 4 },
    ],
    outputs: [{ label: "C" }],
    allowed: ["split", "and", "or", "xor", "not", "nand"],
    chips: [],
    fn: ([x, y]) => [((x! >> 2) ^ (y! >> 2)) & 1],
    par: 1,
    unlock: { name: "Checker", glyph: "CHK", color: "#e879f9" },
  },
  {
    id: "blend",
    chapter: 4,
    title: { en: "Blend", pt: "Mistura", hi: "रंग मिलाओ", "zh-TW": "混色" },
    story: {
      en: "Shaders mix colours all the time. Output the average of A and B: (A + B) ÷ 2. Dividing by two in hardware costs nothing — it's just wiring every bit one place to the right.",
      pt: "Shaders misturam cores o tempo todo. Saia a média de A e B: (A + B) ÷ 2. Dividir por dois em hardware é de graça — é só ligar cada bit uma posição à direita.",
      hi: "शेडर हर समय रंग मिलाते रहते हैं। A और B का औसत दो: (A + B) ÷ 2। हार्डवेयर में दो से भाग देना मुफ़्त है — बस हर बिट को एक जगह दाईं ओर जोड़ दो।",
      "zh-TW": "著色器隨時都在混合顏色。輸出 A 和 B 的平均：(A + B) ÷ 2。在硬體裡除以二完全不用成本——只要把每個位元往右錯開一位接線。",
    },
    hint: {
      en: "Add with an Adder, split the 4-bit sum, then merge bits 1–3 plus the carry into the result.",
      pt: "Some com um Somador, divida a soma de 4 bits e junte os bits 1–3 mais o vai-um no resultado.",
      hi: "ऐडर से जोड़ो, 4-बिट योग को स्प्लिट करो, फिर बिट 1–3 और कैरी को मर्ज करके नतीजा बनाओ।",
      "zh-TW": "用加法器相加，把 4 位元的和拆開，再把位元 1–3 和進位合併成結果。",
    },
    inputs: [
      { label: "A", bits: 4 },
      { label: "B", bits: 4 },
    ],
    outputs: [{ label: "M", bits: 4 }],
    allowed: ["add", "split", "merge", "const"],
    chips: [],
    fn: ([a, c]) => [(a! + c!) >> 1],
    par: 0,
  },
  {
    id: "alu",
    chapter: 4,
    title: { en: "The ALU", pt: "A ULA", hi: "ALU", "zh-TW": "ALU" },
    story: {
      en: "Every core in a GPU has an Arithmetic Logic Unit. OP picks the operation: 0 = A+B, 1 = A AND B, 2 = A OR B, 3 = A XOR B.",
      pt: "Cada núcleo de uma GPU tem uma Unidade Lógica e Aritmética. OP escolhe a operação: 0 = A+B, 1 = A E B, 2 = A OU B, 3 = A XOU B.",
      hi: "GPU के हर कोर में एक ALU (Arithmetic Logic Unit) होती है। OP ऑपरेशन चुनता है: 0 = A+B, 1 = A AND B, 2 = A OR B, 3 = A XOR B।",
      "zh-TW": "GPU 的每個核心都有一個算術邏輯單元（ALU）。OP 選擇運算：0 = A+B，1 = A AND B，2 = A OR B，3 = A XOR B。",
    },
    hint: {
      en: "Compute all four answers in parallel (set the gates to 4 bits), then let a 4-input multiplexer pick one.",
      pt: "Calcule as quatro respostas em paralelo (portas com 4 bits) e deixe um multiplexador de 4 entradas escolher.",
      hi: "चारों जवाब एक साथ निकालो (गेट्स को 4 बिट पर सेट करो), फिर एक 4-इनपुट मल्टीप्लेक्सर से एक चुनो।",
      "zh-TW": "同時算出四個答案（把邏輯閘設成 4 位元），再讓一個 4 輸入多工器選出其中一個。",
    },
    inputs: [
      { label: "A", bits: 4 },
      { label: "B", bits: 4 },
      { label: "OP", bits: 2 },
    ],
    outputs: [{ label: "Y", bits: 4 }],
    allowed: ["add", "and", "or", "xor", "mux", "split", "merge", "const"],
    chips: [],
    fn: ([a, c, op]) => [op === 0 ? (a! + c!) & 15 : op === 1 ? a! & c! : op === 2 ? a! | c! : a! ^ c!],
    par: 3,
    unlock: { name: "ALU", glyph: "ALU", color: "#f43f5e" },
  },
];

export const levelById = (id: string | undefined) => LEVELS.find((l) => l.id === id);
