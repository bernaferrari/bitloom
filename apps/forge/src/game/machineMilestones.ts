import type { Locale } from "../i18n";

type Milestone = {
  id: string;
  first: string;
} & Record<Locale, [title: string, goal: string]>;

// Split at named milestones so the level order and all puzzle numbers stay
// identical to the map, even when a new prerequisite gets added.
export const milestones: Milestone[] = [
  {
    id: "light",
    first: "wire",
    en: ["First light", "Connect the switch and turn on the light."],
    pt: ["Primeira luz", "Ligue a chave à lâmpada e acenda a luz."],
    fr: ["Première lumière", "Relie l’interrupteur à la lampe et allume-la."],
    hi: ["पहली रोशनी", "स्विच को लाइट से जोड़कर उसे जलाओ।"],
    "zh-TW": ["第一道光", "接上開關，點亮小燈。"],
    "zh-CN": ["第一束光", "接上开关，点亮小灯。"],
  },
  {
    id: "logic",
    first: "not",
    en: ["Logic gates", "Build gates that tell when two switches match."],
    pt: ["Portas lógicas", "Monte portas que detectam se duas chaves estão na mesma posição."],
    fr: [
      "Portes logiques",
      "Construis des portes qui détectent si deux interrupteurs sont dans la même position.",
    ],
    hi: ["लॉजिक गेट", "ऐसे गेट बनाओ जो बताएँ कि दोनों स्विच की स्थिति एक जैसी है या नहीं।"],
    "zh-TW": ["邏輯閘", "用邏輯閘判斷兩個開關的狀態是否相同。"],
    "zh-CN": ["逻辑门", "用逻辑门判断两个开关的状态是否相同。"],
  },
  {
    id: "routing",
    first: "parity",
    en: ["Signal routing", "Choose which of two 4-bit numbers reaches the output."],
    pt: ["Caminho do sinal", "Escolha qual dos dois números de 4 bits chega à saída."],
    fr: ["Aiguillage", "Choisis lequel des deux nombres de 4 bits arrive à la sortie."],
    hi: ["सिग्नल का रास्ता", "चुनो कि दो 4-बिट संख्याओं में से कौन सी आउटपुट तक पहुँचेगी।"],
    "zh-TW": ["訊號選擇", "從兩個 4 位元數字中選一個送到輸出端。"],
    "zh-CN": ["信号选择", "从两个 4 位数值中选一个送到输出端。"],
  },
  {
    id: "arithmetic",
    first: "half",
    en: ["The calculator", "Turn an adder into a chip. Chain four copies to add larger numbers."],
    pt: [
      "A calculadora",
      "Transforme um somador em chip. Conecte quatro cópias para somar números maiores.",
    ],
    fr: [
      "La calculatrice",
      "Transforme un additionneur en puce. Relie quatre copies pour additionner de plus grands nombres.",
    ],
    hi: ["कैलकुलेटर", "जोड़ने वाले सर्किट की एक चिप बनाओ। बड़ी संख्याएँ जोड़ने के लिए चार चिप लगाओ।"],
    "zh-TW": ["計算機", "把加法器封裝成晶片，再串接四份來加更大的數。"],
    "zh-CN": ["计算器", "把加法器封装成芯片，再串联四份来加更大的数。"],
  },
  {
    id: "numbers",
    first: "inc4",
    en: ["Beyond addition", "Subtract, shift and compare numbers, including negative ones."],
    pt: ["Além da soma", "Subtraia, desloque bits e compare números, inclusive os negativos."],
    fr: [
      "Au-delà de l’addition",
      "Soustrais, décale les bits et compare des nombres, même négatifs.",
    ],
    hi: ["जोड़ से आगे", "घटाओ, बिट खिसकाओ और ऋणात्मक संख्याओं की भी तुलना करो।"],
    "zh-TW": ["加法之外", "做減法、移位，還要比較帶有負號的數。"],
    "zh-CN": ["加法之外", "做减法、移位，还要比较带有负号的数。"],
  },
  {
    id: "memory",
    first: "norlatch",
    en: ["A heartbeat", "Store one bit, then count the ticks of a clock."],
    pt: ["O pulso do relógio", "Guarde um bit e conte os pulsos do relógio."],
    fr: ["Le rythme de l’horloge", "Mémorise un bit puis compte les impulsions de l’horloge."],
    hi: ["घड़ी की धड़कन", "एक बिट याद रखो, फिर घड़ी की टिक गिनो।"],
    "zh-TW": ["時脈的心跳", "先記住一個位元，再計算時脈跳動的次數。"],
    "zh-CN": ["时钟的心跳", "先记住一个比特，再计算时钟跳动的次数。"],
  },
  {
    id: "storage",
    first: "dff2",
    en: ["Memory bank", "Build a four-word RAM and read back what you wrote."],
    pt: ["Banco de memória", "Monte uma RAM de quatro palavras e leia o que gravou."],
    fr: ["Banque de mémoire", "Construis une RAM de quatre mots et relis ce que tu y as écrit."],
    hi: ["मेमोरी बैंक", "चार वर्ड की RAM बनाओ और उसमें लिखा डेटा पढ़ो।"],
    "zh-TW": ["記憶體", "製作能存四個字組的 RAM，讀回寫入的內容。"],
    "zh-CN": ["存储器", "制作能存四个字的 RAM，读回写入的内容。"],
  },
  {
    id: "controls",
    first: "edge",
    en: ["Button sequences", "Count each press once and open a combination lock."],
    pt: ["Sequências de botões", "Conte cada toque uma vez e abra uma fechadura com senha."],
    fr: ["Suites de touches", "Compte chaque appui une seule fois et ouvre une serrure à code."],
    hi: ["बटन का क्रम", "हर दबाव को एक बार गिनो और सही क्रम से ताला खोलो।"],
    "zh-TW": ["按鍵順序", "讓每次按鍵只算一次，再用正確的順序開鎖。"],
    "zh-CN": ["按键顺序", "让每次按键只算一次，再用正确的顺序开锁。"],
  },
  {
    id: "cpu",
    first: "decode",
    en: ["Build a CPU", "Decode instructions, build an 8-bit ALU and choose the next instruction."],
    pt: [
      "Monte uma CPU",
      "Decodifique instruções, construa uma ULA de 8 bits e escolha a próxima instrução.",
    ],
    fr: [
      "Construis un processeur",
      "Décode les instructions, crée une UAL de 8 bits et choisis l’instruction suivante.",
    ],
    hi: ["CPU बनाओ", "निर्देश समझो, 8-बिट ALU बनाओ और अगला निर्देश चुनो।"],
    "zh-TW": ["打造 CPU", "解碼指令、製作 8 位元 ALU，再選擇下一條指令。"],
    "zh-CN": ["打造 CPU", "解码指令、制作 8 位 ALU，再选择下一条指令。"],
  },
  {
    id: "assembly",
    first: "breath",
    en: ["Wire the CPU", "Connect the control unit, ALU and registers. Add jumps, memory and input."],
    pt: [
      "Conecte a CPU",
      "Conecte o controle, a ULA e os registradores. Adicione saltos, memória e entrada.",
    ],
    fr: [
      "Câble ton processeur",
      "Exécute de l’assembleur sur ton processeur. Ajoute les branchements, les boucles et l’accès mémoire.",
    ],
    hi: ["CPU जोड़ो", "अपने CPU पर असेंबली चलाओ। ब्रांच, लूप और मेमोरी का इस्तेमाल जोड़ो।"],
    "zh-TW": ["連接 CPU", "在 CPU 上執行組合語言程式，加入分支、迴圈和記憶體存取。"],
    "zh-CN": ["连接 CPU", "在 CPU 上运行汇编程序，加入分支、循环和内存访问。"],
  },
  {
    id: "speed",
    first: "carry4",
    en: ["Faster circuits", "Shorten the slowest path and split the work across clock cycles."],
    pt: [
      "Circuitos mais rápidos",
      "Encurte o caminho mais lento e divida o trabalho entre ciclos de relógio.",
    ],
    fr: [
      "Circuits plus rapides",
      "Raccourcis le chemin le plus lent et répartis le travail sur plusieurs cycles.",
    ],
    hi: ["तेज़ सर्किट", "सबसे धीमा रास्ता छोटा करो और काम को कई क्लॉक चक्रों में बाँटो।"],
    "zh-TW": ["加速電路", "縮短最慢的路徑，把工作分到不同的時脈週期。"],
    "zh-CN": ["加速电路", "缩短最慢的路径，把工作分到不同的时钟周期。"],
  },
  {
    id: "display",
    first: "checker",
    en: ["First pixels", "Paint a checkerboard and blend colours with a circuit."],
    pt: ["Primeiros pixels", "Desenhe um tabuleiro e misture cores com um circuito."],
    fr: ["Premiers pixels", "Dessine un damier et mélange les couleurs avec un circuit."],
    hi: ["पहले पिक्सेल", "सर्किट से शतरंज की बिसात बनाओ और रंग मिलाओ।"],
    "zh-TW": ["第一批像素", "用電路畫出棋盤格，再混合顏色。"],
    "zh-CN": ["第一批像素", "用电路画出棋盘格，再混合颜色。"],
  },
  {
    id: "graphics",
    first: "fold",
    en: ["Your own GPU", "Draw a pyramid in front of the sun, one pixel per tick."],
    pt: ["Sua própria GPU", "Desenhe uma pirâmide na frente do sol, um pixel por pulso."],
    fr: ["Ton propre GPU", "Dessine une pyramide devant le soleil, un pixel à chaque impulsion."],
    hi: ["अपना GPU", "हर टिक पर एक पिक्सेल बनाकर सूरज के सामने पिरामिड बनाओ।"],
    "zh-TW": ["你的 GPU", "每次時脈畫一個像素，在太陽前畫出金字塔。"],
    "zh-CN": ["你的 GPU", "每个时钟周期画一个像素，在太阳前画出金字塔。"],
  },
];
