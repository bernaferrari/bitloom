import { levelStory, levelTitle } from "./levelTranslations";
import type { Locale, Text } from "../i18n";
import { CAMPAIGN_LEVELS } from "./campaignLevels";
import { ARC_LEVELS } from "./blueprintArc";
import type { CpuSpec } from "../cpu8/harness";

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
  /** Rows to test for a combinational spec too wide to test every row (instead of a random spread). */
  cases?: number[][];
  /** CPU spec: the circuit runs these programs through the CPU harness (src/cpu8/harness.ts). */
  cpu?: CpuSpec;
  /** Start from your solution to this earlier level, if there is one (the datapath grows level by level). */
  carry?: string;
  /**
   * Par, in the level's score unit: gates (the default), delay (the critical path, in gate delays:
   * the clock period for pipelined circuits) or gates × delay.
   */
  par: number;
  /** What the level is scored on. Levels about speed score the critical path; the rest count gates. */
  score?: Score;
  /** Frame spec: the circuit drives a locked 16×16 Screen; after `cycles` clock ticks its pixels must match `image`. */
  frame?: FrameSpec;
  /** Shader levels (X, Y → colour): draw the expected and actual image with this palette. */
  picture?: { palette: string[]; out?: string };
  /** Name given to the chip this level unlocks. */
  unlock?: { name: string; glyph: string; color: string };
  /** Visual chapter grouping. */
  chapter: number;
}

export type Score = "gates" | "delay" | "area×delay";

/** The locked Screen a frame level draws on. */
export const SCREEN_ID = "io_SCREEN";

export interface FrameSpec {
  /** Rising clock edges to run before the frame is compared. */
  cycles: number;
  /** Screen side in pixels (a power of two) and colour bits per pixel. */
  size: number;
  bits: number;
  /** The target image, row by row: colour of pixel (x, y) at y·size + x. */
  image: number[];
  palette: string[];
}

const b = (x: boolean) => (x ? 1 : 0);

export const CHAPTERS: { en: string[] } & Partial<Record<Locale, string[]>> = {
  en: ["First light", "Logic from NAND", "Arithmetic", "Memory", "State machines", "Your own CPU", "Making it fast", "Toward a GPU"],
  pt: ["Primeira luz", "Lógica a partir de NAND", "Aritmética", "Memória", "Máquinas de estados", "Sua própria CPU", "Making it fast", "Rumo à GPU"],
  fr: ["Première lumière", "La logique à partir de NAND", "Arithmétique", "Mémoire", "Machines à états", "Ton propre processeur", "Making it fast", "Vers le GPU"],
  hi: ["पहली रोशनी", "NAND से लॉजिक", "अंकगणित", "मेमोरी", "स्टेट मशीनें", "तुम्हारा अपना CPU", "Making it fast", "GPU की ओर"],
  "zh-TW": ["第一道光", "從 NAND 建立邏輯", "算術", "記憶體", "狀態機", "你自己的 CPU", "Making it fast", "邁向 GPU"],
  "zh-CN": ["第一束光", "从 NAND 构建逻辑", "算术", "存储器", "状态机", "你自己的 CPU", "Making it fast", "迈向 GPU"],
};

const BASE: Level[] = [
  {
    id: "wire",
    chapter: 0,
    title: { en: "Make the light turn on", pt: "Acenda a luz", fr: "Allume la lumière", hi: "बत्ती जलाओ", "zh-TW": "讓燈亮起來", "zh-CN": "让灯亮起来" },
    story: {
      en: "Every computer starts with a wire. Connect switch A to light Y, then flip A.",
      pt: "Todo computador começa com um fio. Ligue a chave A à luz Y e depois alterne A.",
      fr: "Tout ordinateur commence par un fil. Relie l’interrupteur A à la lumière Y, puis bascule A.",
      hi: "हर कंप्यूटर एक तार से शुरू होता है। स्विच A को लाइट Y से जोड़ो, फिर A को पलटो।",
      "zh-TW": "每台電腦都從一條導線開始。把開關 A 接到燈 Y，然後切換 A。",
      "zh-CN": "每台计算机都从一根导线开始。把开关 A 连到灯 Y，然后拨动 A。",
    },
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
    title: { en: "NOT from NAND", pt: "NOT a partir de NAND", fr: "NOT avec NAND", hi: "NAND से NOT", "zh-TW": "用 NAND 做出 NOT", "zh-CN": "用 NAND 做出 NOT" },
    story: {
      en: "You get one kind of gate: NAND. It's 0 only when both inputs are 1. Build an inverter: Y should be the opposite of A.",
      pt: "Você só tem um tipo de porta: NAND. Ela é 0 só quando as duas entradas são 1. Construa um inversor: Y deve ser o oposto de A.",
      fr: "Tu n’as qu’un seul type de porte : NAND. Elle vaut 0 seulement quand ses deux entrées valent 1. Construis un inverseur : Y doit être l’inverse de A.",
      hi: "तुम्हारे पास सिर्फ़ एक तरह का गेट है: NAND। यह 0 तभी देता है जब दोनों इनपुट 1 हों। एक इन्वर्टर बनाओ: Y हमेशा A का उल्टा होना चाहिए।",
      "zh-TW": "你只有一種閘：NAND 閘。只有兩個輸入都是 1 時，它才輸出 0。做一個反相器：Y 要和 A 相反。",
      "zh-CN": "你只有一种门：与非门（NAND）。只有当两个输入都是 1 时，它才输出 0。做一个反相器：Y 要和 A 相反。",
    },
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
    title: { en: "AND", pt: "AND", fr: "AND", hi: "AND गेट", "zh-TW": "AND 閘", "zh-CN": "AND 门" },
    story: { en: "Y is 1 only when A and B are both 1.", pt: "Y é 1 só quando A e B são ambos 1.", fr: "Y vaut 1 seulement quand A et B valent 1 tous les deux.", hi: "Y तभी 1 होगा जब A और B दोनों 1 हों।", "zh-TW": "只有 A 和 B 都是 1 時，Y 才是 1。", "zh-CN": "只有 A 和 B 都是 1 时，Y 才是 1。" },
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
    title: { en: "OR", pt: "OR", fr: "OR", hi: "OR गेट", "zh-TW": "OR 閘", "zh-CN": "OR 门" },
    story: { en: "Y is 1 when A or B (or both) is 1.", pt: "Y é 1 quando A ou B (ou ambos) é 1.", fr: "Y vaut 1 quand A ou B (ou les deux) vaut 1.", hi: "जब A या B (या दोनों) 1 हों, तब Y 1 होता है।", "zh-TW": "A 或 B（或兩者）是 1 時，Y 就是 1。", "zh-CN": "A 或 B（或两者）是 1 时，Y 就是 1。" },
    inputs: [{ label: "A" }, { label: "B" }],
    outputs: [{ label: "Y" }],
    allowed: ["nand"],
    chips: ["not", "and"],
    fn: ([a, c]) => [b(!!a || !!c)],
    par: 3,
    unlock: { name: "OR", glyph: "OR", color: "#f472b6" },
  },
  {
    id: "anotb",
    chapter: 1,
    title: { en: "Only A", pt: "Só A", fr: "Seulement A", hi: "सिर्फ़ A", "zh-TW": "只有 A", "zh-CN": "只有 A" },
    story: {
      en: "A warm-up for XOR. Y is 1 only when A is on and B is off: 'A and not B'.",
      pt: "Um aquecimento para o XOR. Y é 1 só quando A está ligado e B desligado: 'A e não B'.",
      fr: "Un échauffement avant XOR. Y vaut 1 seulement quand A est allumé et B éteint : « A et pas B ».",
      hi: "XOR से पहले की तैयारी। Y तभी 1 है जब A चालू हो और B बंद: 'A और B नहीं'।",
      "zh-TW": "XOR 的暖身關。只有 A 開著而且 B 關著時，Y 才是 1：「A 而且不是 B」。",
      "zh-CN": "XOR 的热身关。只有 A 开着而且 B 关着时，Y 才是 1：“A 而且不是 B”。",
    },
    inputs: [{ label: "A" }, { label: "B" }],
    outputs: [{ label: "Y" }],
    allowed: ["nand"],
    chips: ["not", "and", "or"],
    fn: ([a, c]) => [b(!!a && !c)],
    par: 3,
    unlock: { name: "A and not B", glyph: "A¬B", color: "#fb7185" },
  },
  {
    id: "xor",
    chapter: 1,
    title: { en: "XOR", pt: "XOR", fr: "XOR", hi: "XOR गेट", "zh-TW": "XOR 閘", "zh-CN": "XOR 门" },
    story: {
      en: "Exclusive OR: Y is 1 when A and B are different. It's the heart of addition.",
      pt: "OU exclusivo: Y é 1 quando A e B são diferentes. É o coração da soma.",
      fr: "OU exclusif : Y vaut 1 quand A et B sont différents. C’est le cœur de l’addition.",
      hi: "एक्सक्लूसिव OR: जब A और B अलग-अलग हों, तब Y 1 होता है। यही जोड़ का दिल है।",
      "zh-TW": "互斥或：A 和 B 不同時，Y 就是 1。它是加法的核心。",
      "zh-CN": "异或：A 和 B 不同时，Y 就是 1。它是加法的核心。",
    },
    inputs: [{ label: "A" }, { label: "B" }],
    outputs: [{ label: "Y" }],
    allowed: ["nand"],
    chips: ["not", "and", "or", "anotb"],
    fn: ([a, c]) => [b(a !== c)],
    par: 4,
    unlock: { name: "XOR", glyph: "XOR", color: "#fbbf24" },
  },
  {
    id: "gate",
    chapter: 1,
    title: { en: "Open the gate", pt: "Abra a passagem", fr: "Ouvre le passage", hi: "रास्ता खोलो", "zh-TW": "打開閘門", "zh-CN": "打开闸门" },
    story: {
      en: "A warm-up for the chooser. S decides whether A gets through: when S is 1, Y copies A; when S is 0, Y stays off.",
      pt: "Um aquecimento para o seletor. S decide se A passa: quando S é 1, Y copia A; quando S é 0, Y fica apagado.",
      fr: "Un échauffement avant le sélecteur. S décide si A passe : quand S vaut 1, Y recopie A ; quand S vaut 0, Y reste éteint.",
      hi: "चुनने वाले से पहले की तैयारी। S तय करता है कि A आगे जाए या नहीं: S = 1 पर Y, A की नकल करता है; S = 0 पर Y बंद रहता है।",
      "zh-TW": "選擇器的暖身關。S 決定 A 能不能通過：S 是 1 時 Y 複製 A；S 是 0 時 Y 保持熄滅。",
      "zh-CN": "选择器的热身关。S 决定 A 能不能通过：S 是 1 时 Y 复制 A；S 是 0 时 Y 保持熄灭。",
    },
    inputs: [{ label: "A" }, { label: "S" }],
    outputs: [{ label: "Y" }],
    allowed: ["nand"],
    chips: ["not", "and", "or", "xor"],
    fn: ([a, s]) => [b(!!a && !!s)],
    par: 2,
  },
  {
    id: "mux",
    chapter: 1,
    title: { en: "The chooser", pt: "O seletor", fr: "Le sélecteur", hi: "चुनने वाला", "zh-TW": "選擇器", "zh-CN": "选择器" },
    story: {
      en: "A multiplexer passes A when S is 0 and B when S is 1. CPUs are made of thousands of these.",
      pt: "Um multiplexador passa A quando S é 0 e B quando S é 1. CPUs são feitas de milhares deles.",
      fr: "Un multiplexeur laisse passer A quand S vaut 0 et B quand S vaut 1. Les processeurs en contiennent des milliers.",
      hi: "मल्टीप्लेक्सर S के 0 होने पर A को और 1 होने पर B को आगे भेजता है। CPU ऐसे हज़ारों मल्टीप्लेक्सर से बने होते हैं।",
      "zh-TW": "多工器在 S 為 0 時送出 A，S 為 1 時送出 B。CPU 裡有成千上萬個多工器。",
      "zh-CN": "多路选择器在 S 为 0 时送出 A，S 为 1 时送出 B。CPU 里有成千上万个多路选择器。",
    },
    inputs: [{ label: "A" }, { label: "B" }, { label: "S" }],
    outputs: [{ label: "Y" }],
    allowed: ["nand"],
    chips: ["not", "and", "or", "xor"],
    fn: ([a, c, s]) => [s ? c! : a!],
    par: 4,
    unlock: { name: "MUX", glyph: "MUX", color: "#a78bfa" },
  },
  {
    id: "dec1",
    chapter: 1,
    title: { en: "Point at one", pt: "Aponte para um", fr: "Désigne-en un", hi: "एक की ओर इशारा", "zh-TW": "指向一個", "zh-CN": "指向一个" },
    story: {
      en: "A decoder lights exactly one output: the one whose number is the input. With one bit A, light Y0 when A is 0 and Y1 when A is 1.",
      pt: "Um decodificador acende exatamente uma saída: a do número da entrada. Com um bit A, acenda Y0 quando A for 0 e Y1 quando A for 1.",
      fr: "Un décodeur allume exactement une sortie : celle dont le numéro est l’entrée. Avec un bit A, allume Y0 quand A vaut 0 et Y1 quand A vaut 1.",
      hi: "डिकोडर ठीक एक आउटपुट जलाता है: वही जिसका नंबर इनपुट है। एक बिट A के साथ, A = 0 पर Y0 और A = 1 पर Y1 जलाओ।",
      "zh-TW": "解碼器只會點亮一個輸出：編號等於輸入的那個。只有一個位元 A 時，A 是 0 就點亮 Y0，A 是 1 就點亮 Y1。",
      "zh-CN": "译码器只会点亮一个输出：编号等于输入的那个。只有一个位 A 时，A 是 0 就点亮 Y0，A 是 1 就点亮 Y1。",
    },
    inputs: [{ label: "A" }],
    outputs: [{ label: "Y0" }, { label: "Y1" }],
    allowed: ["nand"],
    chips: ["not", "and"],
    fn: ([a]) => [b(!a), b(!!a)],
    par: 1,
    unlock: { name: "Decoder 1→2", glyph: "DEC1", color: "#c4b5fd" },
  },
  {
    id: "dec2",
    chapter: 1,
    title: { en: "Decoder", pt: "Decodificador", fr: "Décodeur", hi: "डिकोडर", "zh-TW": "解碼器", "zh-CN": "译码器" },
    story: {
      en: "Now two bits, A1 and A0, make a number from 0 to 3. Light only the output with that number. CPUs use this to pick which register to use.",
      pt: "Agora dois bits, A1 e A0, formam um número de 0 a 3. Acenda só a saída com esse número. CPUs usam isso para escolher qual registrador usar.",
      fr: "Maintenant deux bits, A1 et A0, forment un nombre de 0 à 3. N’allume que la sortie qui porte ce numéro. Les processeurs s’en servent pour choisir un registre.",
      hi: "अब दो बिट, A1 और A0, 0 से 3 तक की संख्या बनाते हैं। सिर्फ़ उसी नंबर वाला आउटपुट जलाओ। CPU इसी से चुनते हैं कि कौन-सा रजिस्टर इस्तेमाल हो।",
      "zh-TW": "現在兩個位元 A1 和 A0 組成 0 到 3 的數字。只點亮那個編號的輸出。CPU 就是用它來挑選要用哪個暫存器。",
      "zh-CN": "现在两个位 A1 和 A0 组成 0 到 3 的数字。只点亮那个编号的输出。CPU 就是用它来挑选要用哪个寄存器。",
    },
    inputs: [{ label: "A1" }, { label: "A0" }],
    outputs: [{ label: "Y0" }, { label: "Y1" }, { label: "Y2" }, { label: "Y3" }],
    allowed: ["nand"],
    chips: ["not", "and", "dec1"],
    fn: ([a1, a0]) => [0, 1, 2, 3].map((i) => b(i === a1! * 2 + a0!)),
    par: 10,
    unlock: { name: "Decoder", glyph: "DEC", color: "#c084fc" },
  },
  {
    id: "half",
    chapter: 2,
    title: { en: "Half adder", pt: "Meio somador", fr: "Demi-additionneur", hi: "हाफ ऐडर", "zh-TW": "半加法器", "zh-CN": "半加器" },
    story: {
      en: "Add two bits. S is the sum bit, C is the carry: 1 + 1 = 10 in binary.",
      pt: "Some dois bits. S é o bit de soma, C é o vai-um: 1 + 1 = 10 em binário.",
      fr: "Additionne deux bits. S est le bit de somme, C la retenue : 1 + 1 = 10 en binaire.",
      hi: "दो बिट जोड़ो। S योग (sum) बिट है, C कैरी है: बाइनरी में 1 + 1 = 10।",
      "zh-TW": "把兩個位元相加。S 是和的位元，C 是進位：二進位中 1 + 1 = 10。",
      "zh-CN": "把两个位相加。S 是和位，C 是进位：二进制中 1 + 1 = 10。",
    },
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
    title: { en: "Full adder", pt: "Somador completo", fr: "Additionneur complet", hi: "फ़ुल ऐडर", "zh-TW": "全加法器", "zh-CN": "全加器" },
    story: {
      en: "Add three bits: A, B, and a carry coming in from the column to the right.",
      pt: "Some três bits: A, B e o vai-um que vem da coluna à direita.",
      fr: "Additionne trois bits : A, B et la retenue qui vient de la colonne de droite.",
      hi: "तीन बिट जोड़ो: A, B, और दाईं ओर वाले कॉलम से आने वाला कैरी।",
      "zh-TW": "把三個位元相加：A、B，以及從右邊那一欄傳來的進位。",
      "zh-CN": "把三个位相加：A、B，以及从右边那一列传来的进位。",
    },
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
    title: { en: "4-bit adder", pt: "Somador de 4 bits", fr: "Additionneur 4 bits", hi: "4-बिट ऐडर", "zh-TW": "4 位元加法器", "zh-CN": "4 位加法器" },
    story: {
      en: "Chain four full adders so the carry ripples from bit 0 to bit 3. Use splitters to break the numbers into bits and a merger to put the sum back together.",
      pt: "Encadeie quatro somadores completos para o vai-um propagar do bit 0 ao bit 3. Use divisores para separar os números em bits e uma junção para remontar a soma.",
      fr: "Enchaîne quatre additionneurs complets pour que la retenue se propage du bit 0 au bit 3. Utilise des séparateurs pour découper les nombres en bits et une fusion pour reconstituer la somme.",
      hi: "चार फ़ुल ऐडर को एक कड़ी में जोड़ो ताकि कैरी बिट 0 से बिट 3 तक लहर की तरह आगे बढ़े। संख्याओं को बिट में तोड़ने के लिए स्प्लिटर और योग को वापस जोड़ने के लिए मर्जर का इस्तेमाल करो।",
      "zh-TW": "把四個全加法器串起來，讓進位從位元 0 一路漣波到位元 3。用分線器把數字拆成位元，再用合併器把和組回來。",
      "zh-CN": "把四个全加器串起来，让进位从第 0 位一路行波传到第 3 位。用分线器把数字拆成位，再用合并器把和拼回来。",
    },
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
    id: "norlatch",
    chapter: 3,
    title: { en: "Hold on", pt: "Segure firme", fr: "Tiens bon", hi: "थामे रहो", "zh-TW": "抓住它", "zh-CN": "抓住它" },
    story: {
      en: "Memory, step one. Wire two NOR gates into a loop so Q remembers: S=1 turns it on, R=1 turns it off, and when both are 0, Q stays put.",
      pt: "Memória, passo um. Ligue duas portas NOR num laço para Q lembrar: S=1 liga, R=1 desliga e, quando os dois são 0, Q fica como está.",
      fr: "Mémoire, première étape. Branche deux portes NOR en boucle pour que Q se souvienne : S=1 l’allume, R=1 l’éteint, et quand les deux valent 0, Q ne bouge pas.",
      hi: "याददाश्त, पहला क़दम। दो NOR गेट को लूप में जोड़ो ताकि Q याद रखे: S=1 चालू करता है, R=1 बंद, और जब दोनों 0 हों तो Q वैसा ही रहता है।",
      "zh-TW": "記憶的第一步。把兩個 NOR 閘接成迴路，讓 Q 記得住：S=1 打開，R=1 關掉，兩個都是 0 時 Q 保持不變。",
      "zh-CN": "记忆的第一步。把两个 NOR 门接成回路，让 Q 记得住：S=1 打开，R=1 关掉，两个都是 0 时 Q 保持不变。",
    },
    inputs: [{ label: "S" }, { label: "R" }],
    outputs: [{ label: "Q" }],
    allowed: ["nor"],
    chips: [],
    steps: [
      { set: { S: 1, R: 0 }, expect: { Q: 1 } },
      { set: { S: 0, R: 0 }, expect: { Q: 1 } },
      { set: { S: 0, R: 1 }, expect: { Q: 0 } },
      { set: { S: 0, R: 0 }, expect: { Q: 0 } },
      { set: { S: 1, R: 0 }, expect: { Q: 1 } },
      { set: { S: 0, R: 0 }, expect: { Q: 1 } },
    ],
    par: 2,
  },
  {
    id: "latch",
    chapter: 3,
    title: { en: "Remember", pt: "Lembre", fr: "Mémoriser", hi: "याद रखो", "zh-TW": "記住", "zh-CN": "记住" },
    story: {
      en: "Build a set/reset latch. S=1 turns Q on, R=1 turns it off, and when both are 0, Q remembers. This is how a computer holds a bit: a loop that feeds itself.",
      pt: "Construa um latch set/reset. S=1 liga Q, R=1 desliga, e quando ambos são 0, Q lembra. É assim que um computador guarda um bit: um laço que se realimenta.",
      fr: "Construis un verrou set/reset. S=1 allume Q, R=1 l’éteint, et quand les deux valent 0, Q se souvient. C’est ainsi qu’un ordinateur garde un bit : une boucle qui se nourrit elle-même.",
      hi: "एक सेट/रीसेट लैच बनाओ। S=1 से Q चालू होता है, R=1 से बंद, और जब दोनों 0 हों तो Q याद रखता है। कंप्यूटर ऐसे ही एक बिट संभालकर रखता है: एक लूप जो खुद को ही वापस खिलाता है।",
      "zh-TW": "做一個 SR 閂鎖器。S=1 讓 Q 變成 1，R=1 讓它變成 0，兩者都是 0 時，Q 會記住原本的值。電腦就是這樣保存一個位元：一個自己回饋給自己的迴路。",
      "zh-CN": "做一个 SR 锁存器。S=1 让 Q 变成 1，R=1 让它变成 0，两者都是 0 时，Q 会记住原来的值。计算机就是这样保存一个位的：一个自己反馈给自己的回路。",
    },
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
    title: { en: "Data latch", pt: "Latch de dados", fr: "Verrou D", hi: "डेटा लैच", "zh-TW": "資料閂鎖器", "zh-CN": "数据锁存器" },
    story: {
      en: "While E (enable) is 1, Q follows D. When E drops to 0, Q freezes on the last value.",
      pt: "Enquanto E (habilita) é 1, Q segue D. Quando E cai para 0, Q congela no último valor.",
      fr: "Tant que E (activation) vaut 1, Q suit D. Quand E retombe à 0, Q se fige sur la dernière valeur.",
      hi: "जब तक E (enable) 1 है, Q, D के पीछे चलता है। जब E गिरकर 0 हो जाता है, Q आख़िरी मान पर जम जाता है।",
      "zh-TW": "E（致能）為 1 時，Q 會跟著 D 變。E 降到 0 時，Q 就凍結在最後的值。",
      "zh-CN": "E（使能）为 1 时，Q 跟着 D 变。E 降到 0 时，Q 就冻结在最后的值上。",
    },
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
      { set: { E: 0, D: 1 }, expect: { Q: 0 } },
    ],
    par: 4,
    unlock: { name: "D Latch", glyph: "DL", color: "#818cf8" },
  },
  {
    id: "flipflop",
    chapter: 3,
    title: { en: "Flip-flop", pt: "Flip-flop", fr: "Bascule", hi: "फ्लिप-फ्लॉप", "zh-TW": "正反器", "zh-CN": "D 触发器" },
    story: {
      en: "Q should only change at the instant CLK goes from 0 to 1. Two latches, back to back: a master and a slave.",
      pt: "Q só deve mudar no instante em que CLK vai de 0 para 1. Dois latches em sequência: um mestre e um escravo.",
      fr: "Q ne doit changer qu’à l’instant où CLK passe de 0 à 1. Deux verrous à la suite : un maître et un esclave.",
      hi: "Q सिर्फ़ उसी पल बदलना चाहिए जब CLK 0 से 1 होता है। दो लैच, एक के पीछे एक: एक मास्टर और एक स्लेव।",
      "zh-TW": "Q 只能在 CLK 從 0 變成 1 的那一瞬間改變。兩個閂鎖器前後串接：一個主級、一個從級。",
      "zh-CN": "Q 只能在 CLK 从 0 变成 1 的那一瞬间改变。两个锁存器前后串接：一个主锁存器、一个从锁存器。",
    },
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
    id: "reg1",
    chapter: 3,
    title: { en: "Remember on command", pt: "Lembre quando mandar", fr: "Mémorise sur commande", hi: "हुक्म पर याद रखो", "zh-TW": "聽令記住", "zh-CN": "听令记住" },
    story: {
      en: "One bit of a register. At each rising edge of CLK, Q takes D, but only if LD (load) is 1. Otherwise it keeps what it had.",
      pt: "Um bit de um registrador. A cada borda de subida de CLK, Q pega D, mas só se LD (carregar) for 1. Senão, guarda o que tinha.",
      fr: "Un bit de registre. À chaque front montant de CLK, Q prend D, mais seulement si LD (charger) vaut 1. Sinon, il garde ce qu’il avait.",
      hi: "रजिस्टर का एक बिट। CLK के हर राइज़िंग एज पर Q, D ले लेता है, पर तभी जब LD (लोड) 1 हो। वरना जो था वही रखता है।",
      "zh-TW": "暫存器的一個位元。CLK 每個上升緣時，Q 會取 D 的值，但只有 LD（載入）是 1 才會。否則保留原本的值。",
      "zh-CN": "寄存器的一个位。CLK 每个上升沿时，Q 会取 D 的值，但只有 LD（载入）是 1 才会。否则保留原来的值。",
    },
    inputs: [{ label: "D" }, { label: "LD" }, { label: "CLK" }],
    outputs: [{ label: "Q" }],
    allowed: ["nand"],
    chips: ["not", "and", "or", "mux", "flipflop"],
    steps: [
      { set: { D: 1, LD: 1, CLK: 0 } },
      { set: { CLK: 1 }, expect: { Q: 1 } },
      { set: { CLK: 0, D: 0 }, expect: { Q: 1 } },
      { set: { LD: 0 }, expect: { Q: 1 } },
      { set: { CLK: 1 }, expect: { Q: 1 } },
      { set: { CLK: 0, LD: 1 }, expect: { Q: 1 } },
      { set: { CLK: 1 }, expect: { Q: 0 } },
      { set: { CLK: 0, D: 1, LD: 0 }, expect: { Q: 0 } },
      { set: { CLK: 1 }, expect: { Q: 0 } },
      { set: { CLK: 0, LD: 1 } },
      { set: { CLK: 1 }, expect: { Q: 1 } },
    ],
    par: 13,
    unlock: { name: "Register bit", glyph: "REG1", color: "#0ea5e9" },
  },
  {
    id: "toggle",
    chapter: 3,
    title: { en: "Flip on every tick", pt: "Vire a cada tique", fr: "Bascule à chaque tic", hi: "हर टिक पर पलटो", "zh-TW": "每拍翻一次", "zh-CN": "每拍翻一次" },
    story: {
      en: "A warm-up for counting. Each rising edge of CLK flips Q: 0, 1, 0, 1… R=1 resets Q to 0 on the next edge.",
      pt: "Um aquecimento para contar. Cada borda de subida de CLK inverte Q: 0, 1, 0, 1… R=1 zera Q na próxima borda.",
      fr: "Un échauffement avant de compter. Chaque front montant de CLK fait basculer Q : 0, 1, 0, 1… R=1 remet Q à 0 au front suivant.",
      hi: "गिनती से पहले की तैयारी। CLK का हर राइज़िंग एज Q को पलटता है: 0, 1, 0, 1… R=1 अगले एज पर Q को 0 कर देता है।",
      "zh-TW": "計數的暖身關。CLK 每個上升緣都讓 Q 翻轉：0、1、0、1……R=1 會在下一個上升緣把 Q 重設為 0。",
      "zh-CN": "计数的热身关。CLK 每个上升沿都让 Q 翻转：0、1、0、1……R=1 会在下一个上升沿把 Q 复位为 0。",
    },
    inputs: [{ label: "CLK" }, { label: "R" }],
    outputs: [{ label: "Q" }],
    allowed: ["nand"],
    chips: ["not", "and", "or", "xor", "flipflop"],
    steps: [
      { set: { CLK: 0, R: 1 } },
      { set: { CLK: 1 } },
      { set: { CLK: 0, R: 0 }, expect: { Q: 0 } },
      { set: { CLK: 1 }, expect: { Q: 1 } },
      { set: { CLK: 0 }, expect: { Q: 1 } },
      { set: { CLK: 1 }, expect: { Q: 0 } },
      { set: { CLK: 0 } },
      { set: { CLK: 1 }, expect: { Q: 1 } },
      { set: { CLK: 0, R: 1 } },
      { set: { CLK: 1 }, expect: { Q: 0 } },
    ],
    par: 13,
    unlock: { name: "Toggle", glyph: "TFF", color: "#2dd4bf" },
  },
  {
    id: "counter",
    chapter: 3,
    title: { en: "Count to three", pt: "Conte até três", fr: "Compter jusqu’à trois", hi: "तीन तक गिनो", "zh-TW": "數到三", "zh-CN": "数到三" },
    story: {
      en: "Your first state machine: a 2-bit counter. Every rising edge of CLK adds one: 00 → 01 → 10 → 11 → 00.",
      pt: "Sua primeira máquina de estados: um contador de 2 bits. Cada borda de subida de CLK soma um: 00 → 01 → 10 → 11 → 00.",
      fr: "Ta première machine à états : un compteur 2 bits. Chaque front montant de CLK ajoute un : 00 → 01 → 10 → 11 → 00.",
      hi: "तुम्हारी पहली स्टेट मशीन: एक 2-बिट काउंटर। CLK के हर राइज़िंग एज पर एक जुड़ता है: 00 → 01 → 10 → 11 → 00।",
      "zh-TW": "你的第一個狀態機：2 位元計數器。CLK 的每個上升緣都加一：00 → 01 → 10 → 11 → 00。",
      "zh-CN": "你的第一个状态机：2 位计数器。CLK 的每个上升沿都加一：00 → 01 → 10 → 11 → 00。",
    },
    inputs: [{ label: "CLK" }, { label: "R" }],
    outputs: [{ label: "Q1" }, { label: "Q0" }],
    allowed: ["nand"],
    chips: ["not", "and", "or", "xor", "flipflop", "toggle"],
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
    chapter: 7,
    title: { en: "Your first shader", pt: "Seu primeiro shader", fr: "Ton premier shader", hi: "तुम्हारा पहला शेडर", "zh-TW": "你的第一個著色器", "zh-CN": "你的第一个着色器" },
    story: {
      en: "A GPU runs a tiny program — a shader — for every pixel. Given a pixel's X and Y, output C=1 for the lit squares of a checkerboard with 4×4-pixel squares.",
      pt: "Uma GPU roda um pequeno programa — um shader — para cada pixel. Dado X e Y de um pixel, produza C=1 nos quadrados acesos de um tabuleiro com quadrados de 4×4 pixels.",
      fr: "Un GPU exécute un petit programme, un shader, pour chaque pixel. À partir du X et du Y d’un pixel, sors C=1 sur les cases éclairées d’un damier aux cases de 4×4 pixels.",
      hi: "GPU हर पिक्सेल के लिए एक छोटा प्रोग्राम चलाता है — जिसे शेडर कहते हैं। पिक्सेल का X और Y दिया है; 4×4-पिक्सेल खानों वाले चेकरबोर्ड के जलते खानों पर C=1 दो।",
      "zh-TW": "GPU 會替每個像素執行一個小程式——著色器。給定像素的 X 和 Y，在 4×4 像素方格的棋盤亮格上輸出 C=1。",
      "zh-CN": "GPU 会为每个像素运行一个小程序——着色器。给定像素的 X 和 Y，在 4×4 像素方格组成的棋盘的亮格上输出 C=1。",
    },
    inputs: [
      { label: "X", bits: 4 },
      { label: "Y", bits: 4 },
    ],
    outputs: [{ label: "C" }],
    allowed: ["split", "and", "or", "xor", "not", "nand"],
    chips: [],
    fn: ([x, y]) => [((x! >> 2) ^ (y! >> 2)) & 1],
    picture: { palette: ["#05060a", "#e879f9"] },
    par: 1,
    unlock: { name: "Checker", glyph: "CHK", color: "#e879f9" },
  },
  {
    id: "blend",
    chapter: 7,
    title: { en: "Blend", pt: "Mistura", fr: "Mélange", hi: "रंग मिलाओ", "zh-TW": "混色", "zh-CN": "混色" },
    story: {
      en: "Shaders mix colours all the time. Output the average of A and B: (A + B) ÷ 2. Dividing by two in hardware costs nothing — it's just wiring every bit one place to the right.",
      pt: "Shaders misturam cores o tempo todo. Saia a média de A e B: (A + B) ÷ 2. Dividir por dois em hardware é de graça — é só ligar cada bit uma posição à direita.",
      fr: "Les shaders mélangent sans cesse des couleurs. Sors la moyenne de A et B : (A + B) ÷ 2. Diviser par deux en matériel ne coûte rien : il suffit de câbler chaque bit un rang plus à droite.",
      hi: "शेडर हर समय रंग मिलाते रहते हैं। A और B का औसत दो: (A + B) ÷ 2। हार्डवेयर में दो से भाग देना मुफ़्त है — बस हर बिट को एक जगह दाईं ओर जोड़ दो।",
      "zh-TW": "著色器隨時都在混合顏色。輸出 A 和 B 的平均：(A + B) ÷ 2。在硬體裡除以二完全不用成本——只要把每個位元往右錯開一位接線。",
      "zh-CN": "着色器总是在混合颜色。输出 A 和 B 的平均值：(A + B) ÷ 2。在硬件里除以二不花任何代价——只要把每一位往右错开一位连线。",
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
    chapter: 7,
    title: { en: "The ALU", pt: "A ULA", fr: "L’UAL", hi: "ALU", "zh-TW": "ALU", "zh-CN": "ALU" },
    story: {
      en: "Every core in a GPU has an Arithmetic Logic Unit. OP picks the operation: 0 = A+B, 1 = A AND B, 2 = A OR B, 3 = A XOR B.",
      pt: "Cada núcleo de uma GPU tem uma Unidade Lógica e Aritmética. OP escolhe a operação: 0 = A+B, 1 = A E B, 2 = A OU B, 3 = A XOU B.",
      fr: "Chaque cœur d’un GPU a une unité arithmétique et logique. OP choisit l’opération : 0 = A+B, 1 = A ET B, 2 = A OU B, 3 = A XOU B.",
      hi: "GPU के हर कोर में एक ALU (Arithmetic Logic Unit) होती है। OP ऑपरेशन चुनता है: 0 = A+B, 1 = A AND B, 2 = A OR B, 3 = A XOR B।",
      "zh-TW": "GPU 的每個核心都有一個算術邏輯單元（ALU）。OP 選擇運算：0 = A+B，1 = A AND B，2 = A OR B，3 = A XOR B。",
      "zh-CN": "GPU 的每个核心都有一个算术逻辑单元（ALU）。OP 选择运算：0 = A+B，1 = A AND B，2 = A OR B，3 = A XOR B。",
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

/** Play order. One new idea per level; bridges sit right before the steps they soften. */
const ORDER = [
  "wire",
  // Logic from NAND
  "not", "and", "and3", "or", "nor", "mirror", "anotb", "xor", "xnor", "parity", "majority", "sop", "gate", "mux", "mux4", "demux", "dec1", "dec2", "encoder",
  // Arithmetic
  "half", "full", "adder4",
  // The blueprint arc: make a chip, repeat it, upgrade every copy (blueprintArc.ts)
  "chipit", "repeat4", "upgrade",
  "inc4", "addc4", "adder8", "negate", "sub4", "eq4", "lt4", "shift1", "barrel", "mul2", "flags", "lts4",
  // Memory
  "norlatch", "latch", "dlatch", "flipflop", "reg1", "toggle", "counter", "dff2", "shift4", "reg4", "counter4", "pick4", "ram4", "regfile", "rom",
  // State machines
  "edge", "detect", "debounce", "traffic", "vending", "lock",
  // Your own CPU
  "decode", "alu8", "regfile8", "pc8", "breath", "loops", "memio", "minibeta",
  // Making it fast
  "carry4", "cla4", "pipe", "pipe2", "cache", "predict",
  // Toward a GPU
  "checker", "gradient", "blend", "alu", "simd", "fold", "mul4", "circle", "halfplane", "triangle", "render",
];

const ALL: Record<string, Level> = {
  ...Object.fromEntries(BASE.map((l) => [l.id, l])),
  ...Object.fromEntries(Object.entries(CAMPAIGN_LEVELS).map(([id, l]) => [id, { id, ...l }])),
  ...Object.fromEntries(Object.entries(ARC_LEVELS).map(([id, l]) => [id, { id, ...l }])),
};

export const LEVELS: Level[] = ORDER.map((id) => {
  const l = ALL[id];
  if (!l) throw new Error(`level ${id} is missing`);
  return { ...l, title: levelTitle(id, l.title), story: levelStory(id, l.story) };
});
if (LEVELS.length !== Object.keys(ALL).length) throw new Error("a level is defined but not in ORDER");

export const levelById = (id: string | undefined) => LEVELS.find((l) => l.id === id);
