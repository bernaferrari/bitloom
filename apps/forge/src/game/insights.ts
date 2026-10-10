import type { Text } from "../i18n";
import { createStore } from "../state/store";

/**
 * Insights: the "you just learned something" moments. They never block play — a small card
 * names the concept the player has already used with their hands, with an optional link to
 * the course topic for those who want the theory.
 */

export interface Insight {
  text: Text;
  topic?: string;
}

export const INSIGHTS: Record<string, Insight> = {
  "order:copy": { topic: "digital", text: { en: "A wire carries information without changing it. Every computer starts here.", pt: "Um fio carrega informação sem mudá-la. Todo computador começa aqui.", hi: "तार सूचना को बिना बदले आगे ले जाता है। हर कंप्यूटर यहीं से शुरू होता है।", "zh-TW": "導線傳遞資訊，卻不改變它。每台電腦都從這裡開始。", "zh-CN": "导线传递信息，但不改变它。每台计算机都从这里开始。" } },
  "order:invert": { topic: "cmos", text: { en: "You made NOT out of NAND. NAND is universal: every chip on Earth could be built from it alone.", pt: "Você fez NOT com NAND. NAND é universal: todo chip do mundo poderia ser feito só com ela.", hi: "तुमने NAND से NOT बनाया। NAND यूनिवर्सल है: दुनिया की हर चिप सिर्फ़ इसी से बन सकती है।", "zh-TW": "你用 NAND 做出了 NOT。NAND 是萬用的：地球上每顆晶片都能只用它來打造。", "zh-CN": "你用 NAND 做出了 NOT。NAND 是万能的：地球上的每块芯片都可以只用它来搭建。" } },
  "order:and": { topic: "cmos", text: { en: "AND is just NAND plus NOT. In real transistors the inverting gate is the cheap one.", pt: "AND é só NAND mais NOT. Em transistores de verdade, a porta inversora é a barata.", hi: "AND बस NAND और NOT है। असली ट्रांजिस्टरों में उलटने वाला गेट ही सस्ता होता है।", "zh-TW": "AND 就是 NAND 加上 NOT。在真正的電晶體裡，反相的閘才是便宜的那個。", "zh-CN": "AND 就是 NAND 加上 NOT。在真实的晶体管里，反相的门反而更便宜。" } },
  "order:or": { topic: "comb", text: { en: "That's De Morgan's law: A OR B = NOT(NOT A AND NOT B). You've been doing algebra with wires.", pt: "Essa é a lei de De Morgan: A OU B = NÃO(NÃO A E NÃO B). Você fez álgebra com fios.", hi: "यही De Morgan का नियम है: A OR B = NOT(NOT A AND NOT B)। तुम तारों से बीजगणित कर रहे थे।", "zh-TW": "這就是笛摩根定律：A OR B = NOT(NOT A AND NOT B)。你一直在用導線做代數。", "zh-CN": "这就是德摩根定律：A OR B = NOT(NOT A AND NOT B)。你一直在用导线做代数。" } },
  "order:xor": { topic: "comb", text: { en: "XOR answers 'are these different?'. It's half of addition — and the heart of parity checks and encryption.", pt: "XOR responde 'são diferentes?'. É metade da soma — e o coração de paridade e criptografia.", hi: "XOR पूछता है 'क्या ये अलग हैं?'। यह जोड़ का आधा हिस्सा है — और पैरिटी चेक व एन्क्रिप्शन का दिल।", "zh-TW": "XOR 回答「這兩個不同嗎？」。它是加法的一半，也是同位檢查和加密的核心。", "zh-CN": "XOR 回答的是“它们不同吗？”。它是加法的一半——也是奇偶校验和加密的核心。" } },
  "order:mux": { topic: "comb", text: { en: "A multiplexer picks one input. Feed it a truth table and it becomes any function — that's how FPGAs work.", pt: "Um multiplexador escolhe uma entrada. Dê a ele uma tabela verdade e ele vira qualquer função — é assim que FPGAs funcionam.", hi: "मल्टीप्लेक्सर एक इनपुट चुनता है। उसे ट्रुथ टेबल दो और वह कोई भी फ़ंक्शन बन जाता है — FPGA ऐसे ही काम करते हैं।", "zh-TW": "多工器會挑出一個輸入。餵它一張真值表，它就能變成任何函數——FPGA 就是這樣運作的。", "zh-CN": "多路选择器从多个输入中选出一个。给它一张真值表，它就能变成任何函数——FPGA 就是这样工作的。" } },
  "order:half": { topic: "comb", text: { en: "Sum = XOR, carry = AND. You just started building arithmetic out of logic.", pt: "Soma = XOR, vai-um = AND. Você começou a construir aritmética a partir de lógica.", hi: "Sum = XOR, carry = AND। तुमने अभी लॉजिक से अंकगणित बनाना शुरू किया।", "zh-TW": "和 = XOR，進位 = AND。你剛開始用邏輯打造算術了。", "zh-CN": "和 = XOR，进位 = AND。你刚刚开始用逻辑搭建算术。" } },
  "order:full": { topic: "comb", text: { en: "A full adder adds three bits. Chain them and you can add numbers of any size.", pt: "Um somador completo soma três bits. Encadeie-os e você soma números de qualquer tamanho.", hi: "फुल ऐडर तीन बिट जोड़ता है। इन्हें जोड़ते जाओ और किसी भी साइज़ की संख्याएँ जोड़ सकते हो।", "zh-TW": "全加器把三個位元相加。把它們串起來，就能加任何大小的數。", "zh-CN": "全加器把三个位相加。把它们串起来，就能加任意位数的数。" } },
  "order:add4": { topic: "perf", text: { en: "Adders in a row form a ripple-carry adder: the carry crawls from bit to bit. That crawl is your critical path.", pt: "Somadores em fila formam um somador ripple-carry: o vai-um anda de bit em bit. Essa caminhada é seu caminho crítico.", hi: "लाइन में लगे ऐडर एक रिपल-कैरी ऐडर बनाते हैं: कैरी बिट से बिट तक रेंगता है। यही रेंगना तुम्हारा क्रिटिकल पाथ है।", "zh-TW": "一排加法器組成漣波進位加法器：進位一個位元一個位元地爬過去。這段爬行就是你的關鍵路徑。", "zh-CN": "一排加法器构成行波进位加法器：进位从一位慢慢爬到下一位。这段爬行就是你的关键路径。" } },
  "order:max": { topic: "comb", text: { en: "Compare, then choose. That pair is the building block of every sorting network.", pt: "Comparar e escolher. Essa dupla é a base de toda rede de ordenação.", hi: "तुलना करो, फिर चुनो। यही जोड़ी हर सॉर्टिंग नेटवर्क की ईंट है।", "zh-TW": "先比較，再選擇。這一對就是所有排序網路的基本積木。", "zh-CN": "先比较，再选择。这一对就是所有排序网络的基本单元。" } },
  "order:blend": { topic: "info", text: { en: "Dividing by two cost you nothing — you just shifted the wires. Hardware loves powers of two.", pt: "Dividir por dois não custou nada — você só deslocou os fios. Hardware adora potências de dois.", hi: "दो से भाग देने में कुछ खर्च नहीं हुआ — तुमने बस तार खिसका दिए। हार्डवेयर को 2 की घातें बहुत पसंद हैं।", "zh-TW": "除以二完全不花成本——你只是把導線移了一位。硬體最愛 2 的次方。", "zh-CN": "除以二没花你任何代价——你只是把导线移了一位。硬件最爱 2 的幂。" } },
  "order:acc": { topic: "seq", text: { en: "A register that keeps adding to itself is an accumulator — the beating heart of every loop a CPU runs.", pt: "Um registrador que soma a si mesmo é um acumulador — o coração de todo laço que uma CPU roda.", hi: "जो रजिस्टर ख़ुद में जोड़ता रहे, वह एक्यूमुलेटर है — CPU के हर लूप का धड़कता दिल।", "zh-TW": "不斷把值加回自己的暫存器就是累加器——CPU 執行的每個迴圈的心臟。", "zh-CN": "不断给自己累加的寄存器叫累加器——CPU 运行的每个循环都靠它跳动。" } },
  "order:detect": { topic: "fsm", text: { en: "Memory plus logic that reacts to history is a finite-state machine. Network cards, keyboards and CPUs are full of them.", pt: "Memória mais lógica que reage ao histórico é uma máquina de estados finitos. Placas de rede, teclados e CPUs estão cheios delas.", hi: "मेमोरी और इतिहास पर प्रतिक्रिया करने वाला लॉजिक मिलकर फ़ाइनाइट-स्टेट मशीन बनाते हैं। नेटवर्क कार्ड, कीबोर्ड और CPU इनसे भरे हैं।", "zh-TW": "記憶體加上會依過去狀態反應的邏輯，就是有限狀態機。網路卡、鍵盤和 CPU 裡到處都是。", "zh-CN": "存储器加上能根据历史做出反应的逻辑，就是有限状态机。网卡、键盘和 CPU 里到处都是。" } },
  "order:seg": { topic: "memory", text: { en: "A ROM is a lookup table: any function, stored as data. Logic and memory are two views of the same idea.", pt: "Uma ROM é uma tabela de consulta: qualquer função, guardada como dados. Lógica e memória são duas visões da mesma ideia.", hi: "ROM एक लुकअप टेबल है: कोई भी फ़ंक्शन, डेटा के रूप में रखा हुआ। लॉजिक और मेमोरी एक ही विचार के दो रूप हैं।", "zh-TW": "ROM 是一張查找表：任何函數都能存成資料。邏輯和記憶體是同一個想法的兩種面貌。", "zh-CN": "ROM 就是一张查找表：任何函数，都可以存成数据。逻辑和存储是同一个想法的两面。" } },
  "order:alu": { topic: "isa", text: { en: "Compute every answer, then let a mux choose: that's an ALU, the core of a CPU. An instruction is just the select lines.", pt: "Calcule todas as respostas e deixe um mux escolher: isso é uma ULA, o núcleo de uma CPU. Uma instrução são só as linhas de seleção.", hi: "हर जवाब निकालो, फिर mux को चुनने दो: यही ALU है, CPU का दिल। इंस्ट्रक्शन बस सेलेक्ट लाइनें हैं।", "zh-TW": "把每個答案都算出來，再讓 mux 挑一個：這就是 ALU，CPU 的核心。指令只不過是選擇線。", "zh-CN": "把每个答案都算出来，再让多路选择器挑一个：这就是 ALU，CPU 的核心。一条指令不过就是选择线。" } },
  "order:pc": { topic: "beta", text: { en: "A register that counts up, unless told to jump: that's the program counter. It's how a computer knows which instruction comes next.", pt: "Um registrador que conta, a não ser que mandem pular: esse é o contador de programa. É assim que o computador sabe qual instrução vem depois.", fr: "Un registre qui compte, sauf si on lui dit de sauter : c’est le compteur de programme. C’est ainsi que l’ordinateur sait quelle instruction vient ensuite.", hi: "एक रजिस्टर जो गिनता रहे, जब तक उसे जंप करने को न कहा जाए: यही प्रोग्राम काउंटर है। इसी से कंप्यूटर जानता है कि अगला इंस्ट्रक्शन कौन-सा है।", "zh-TW": "一個會往上數的暫存器，除非叫它跳躍：這就是程式計數器。電腦就是靠它知道下一個指令是哪個。", "zh-CN": "一个不断加一、除非被告知跳转的寄存器：这就是程序计数器。计算机就是靠它知道下一条指令是哪条。" } },
  "order:cpu": { topic: "beta", text: { en: "Fetch, decode, execute — forever. You built a real CPU: the hub is its memory, and every tick it runs one instruction of a program it has never seen.", pt: "Buscar, decodificar, executar — para sempre. Você construiu uma CPU de verdade: o hub é a memória, e a cada tique ela roda uma instrução de um programa que nunca viu.", fr: "Chercher, décoder, exécuter — sans fin. Tu as construit un vrai processeur : le hub est sa mémoire, et à chaque tic il exécute une instruction d’un programme qu’il n’a jamais vu.", hi: "Fetch, decode, execute — हमेशा के लिए। तुमने एक असली CPU बनाया: हब उसकी मेमोरी है, और हर टिक पर वह एक ऐसे प्रोग्राम का एक इंस्ट्रक्शन चलाता है जो उसने कभी नहीं देखा।", "zh-TW": "擷取、解碼、執行——永不停止。你打造了一顆真正的 CPU：樞紐是它的記憶體，每個節拍它都執行一道從沒見過的程式指令。", "zh-CN": "取指、译码、执行——永不停歇。你造出了一台真正的 CPU：枢纽是它的内存，每个节拍它都运行一条它从未见过的程序中的指令。" } },
  "order:frame": { topic: "parallel", text: { en: "The same tiny program on every pixel, many lanes at once. That is exactly how a GPU works — and you built one.", pt: "O mesmo programinha em cada pixel, várias pistas ao mesmo tempo. É exatamente assim que uma GPU funciona — e você construiu uma.", hi: "हर पिक्सेल पर वही छोटा प्रोग्राम, एक साथ कई लेन में। GPU ठीक ऐसे ही काम करता है — और तुमने एक बना लिया।", "zh-TW": "每個像素跑同一個小程式，很多條通道同時進行。GPU 正是這樣運作的——而你做出了一個。", "zh-CN": "同一个小程序跑在每个像素上，许多通道同时进行。GPU 正是这样工作的——而你亲手造了一个。" } },
  "mech:replicate": { topic: "parallel", text: { en: "One design, copied into many lanes: that's parallelism. It's the whole reason GPUs are fast.", pt: "Um projeto, copiado em várias pistas: isso é paralelismo. É o motivo de GPUs serem rápidas.", hi: "एक डिज़ाइन, कई लेन में कॉपी: यही पैरेललिज़्म है। GPU इसी वजह से तेज़ होते हैं।", "zh-TW": "一個設計，複製到很多條通道：這就是平行化。GPU 之所以快，全靠它。", "zh-CN": "一个设计，复制到许多通道：这就是并行。GPU 之所以快，全靠它。" } },
  "mech:pipeline": { topic: "perf", text: { en: "Registers in the middle let a new item start before the last one finishes. That's pipelining — every modern processor does it.", pt: "Registradores no meio deixam um item novo começar antes do anterior terminar. Isso é pipeline — todo processador moderno faz isso.", hi: "बीच में रजिस्टर रखने से नया आइटम पिछले के ख़त्म होने से पहले शुरू हो जाता है। यही पाइपलाइनिंग है — हर आधुनिक प्रोसेसर ऐसा करता है।", "zh-TW": "中間放暫存器，新的項目就能在上一個完成前開始。這就是管線化——每顆現代處理器都這麼做。", "zh-CN": "中间的寄存器让新数据在上一个完成之前就能开始。这就是流水线——每个现代处理器都在用。" } },
  "mech:package": { topic: "beta", text: { en: "You wrapped parts into a chip and reused it. That's abstraction: real chips are layers upon layers of exactly this.", pt: "Você embrulhou peças num chip e o reutilizou. Isso é abstração: chips reais são camadas e camadas exatamente disso.", hi: "तुमने पार्ट्स को एक चिप में लपेटा और दोबारा इस्तेमाल किया। यही एब्स्ट्रैक्शन है: असली चिप्स इसी की परत-दर-परत होती हैं।", "zh-TW": "你把零件包成一顆晶片並重複使用。這就是抽象化：真正的晶片就是一層又一層這樣疊起來的。", "zh-CN": "你把部件封装成芯片并重复使用。这就是抽象：真实的芯片正是一层又一层这样叠起来的。" } },
  "mech:lines": { topic: "perf", text: { en: "A finished order becomes a production line that keeps working while you build the next thing. Spend what it makes on upgrades in 🏭 Factory.", pt: "Um pedido pronto vira uma linha de produção que continua trabalhando enquanto você constrói a próxima coisa. Gaste o que ela produz em melhorias na 🏭 Fábrica.", fr: "Une commande finie devient une ligne de production qui continue de tourner pendant que tu construis la suite. Dépense ce qu’elle produit en améliorations dans 🏭 Usine.", hi: "पूरा हुआ ऑर्डर एक प्रोडक्शन लाइन बन जाता है जो तुम्हारे अगली चीज़ बनाते समय भी काम करती रहती है। उसकी कमाई 🏭 फ़ैक्टरी में अपग्रेड पर खर्च करो।", "zh-TW": "完成的訂單會變成一條產線，在你做下一個東西時繼續運轉。把它的產出花在 🏭 工廠的升級上吧。", "zh-CN": "完成的订单会变成一条产线，在你搭建下一个东西时持续工作。把它赚到的用在 🏭 工厂 里的升级上。" } },
  "mech:rush": { topic: "perf", text: { en: "Latency is how long one item takes; throughput is how many per second. More lanes or a shorter critical path raise throughput.", pt: "Latência é quanto um item demora; vazão é quantos por segundo. Mais pistas ou um caminho crítico menor aumentam a vazão.", hi: "लेटेंसी यानी एक आइटम में कितना समय लगता है; थ्रूपुट यानी हर सेकंड कितने। ज़्यादा लेन या छोटा क्रिटिकल पाथ थ्रूपुट बढ़ाते हैं।", "zh-TW": "延遲是一個項目要花多久；吞吐量是每秒能做幾個。更多通道或更短的關鍵路徑都能提高吞吐量。", "zh-CN": "延迟是一件物品要花多长时间；吞吐量是每秒能完成多少件。更多通道或更短的关键路径都能提高吞吐量。" } },
};

const KEY = "forge:insights";
// in-memory fallback so insights stay one-time even when storage is unavailable (private mode)
const memory = new Set<string>();
const seen = (): string[] => {
  try {
    return [...new Set([...JSON.parse(localStorage.getItem(KEY) ?? "[]"), ...memory])];
  } catch {
    return [...memory];
  }
};

export const insightStore = createStore<{ current: string | null }>({ current: null });

/** Show an insight the first time it's earned. */
export function reveal(key: string) {
  if (!INSIGHTS[key]) return;
  const s = seen();
  if (s.includes(key)) return;
  memory.add(key);
  try {
    localStorage.setItem(KEY, JSON.stringify([...s, key]));
  } catch {
    /* ignore */
  }
  insightStore.set({ current: key });
}

export const dismissInsight = () => insightStore.set({ current: null });
