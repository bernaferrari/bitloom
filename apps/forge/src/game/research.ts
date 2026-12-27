import { levelTitle } from "./levelTranslations";
import type { Text } from "../i18n";
import { getProgress } from "../state/storage";
import { readDone, markDone } from "../course/progress";
import { readHub } from "./hub";
import { createStore, useStore } from "../state/store";
import { readProgramStars } from "../cpu8/progress";

/** Bumped whenever research may have changed, so palettes and objectives re-render. */
export const researchBus = createStore({ v: 0 });
export const useResearchVersion = () => useStore(researchBus, (s) => s.v);

/**
 * The research tree: one connected graph through the whole of Computation Structures.
 * Every node is something you DO — build a chip, master a course topic, or hit a milestone
 * in your own workshop — and finishing it unlocks the next nodes and new parts.
 */

export type NodeKind = "level" | "topic" | "milestone" | "order" | "program";

export interface ResearchNode {
  id: string;
  kind: NodeKind;
  /** level id, course topic id, milestone id, hub order id, or programming puzzle id */
  ref: string;
  title: Text;
  icon: string;
  tier: number;
  deps: string[];
  /** Primitive part kinds unlocked for the workshop. */
  unlocks?: string[];
  /** For milestones: what to build, in one line. */
  goal?: Text;
}

const L = (ref: string, tier: number, deps: string[], icon: string, title: Text, unlocks?: string[]): ResearchNode => ({ id: `lv-${ref}`, kind: "level", ref, tier, deps, icon, title: levelTitle(ref, title), unlocks });
const C = (ref: string, tier: number, deps: string[], icon: string, title: Text, unlocks?: string[]): ResearchNode => ({ id: `tp-${ref}`, kind: "topic", ref, tier, deps, icon, title, unlocks });
const O = (ref: string, deps: string[], icon: string, title: Text): ResearchNode => ({ id: `o-${ref}`, kind: "order", ref, tier: 0, deps, icon, title });
const P = (ref: string, deps: string[], icon: string, title: Text): ResearchNode => ({ id: `pg-${ref}`, kind: "program", ref, tier: 0, deps, icon, title });
const M = (ref: string, tier: number, deps: string[], icon: string, title: Text, goal: Text, unlocks?: string[]): ResearchNode => ({ id: `ms-${ref}`, kind: "milestone", ref, tier, deps, icon, title, goal, unlocks });

export const NODES: ResearchNode[] = [
  // Tier 0 — first light
  L("wire", 0, [], "💡", { en: "Make the light turn on", pt: "Acenda a luz", fr: "Allume la lumière", hi: "बत्ती जलाओ", "zh-TW": "讓燈亮起來", "zh-CN": "让灯亮起来" }, ["switch", "led", "nand"]),
  // Tier 1
  M("light", 1, ["lv-wire"], "🔆", { en: "Light it up", pt: "Acenda", fr: "Allume", hi: "रोशनी जलाओ", "zh-TW": "點亮它", "zh-CN": "点亮它" }, { en: "In your workshop, make a light glow.", pt: "No seu ateliê, faça uma luz acender.", fr: "Dans ton atelier, fais briller une lumière.", hi: "अपनी वर्कशॉप में एक लाइट जलाओ।", "zh-TW": "在你的工作坊裡，讓一盞燈亮起來。", "zh-CN": "在你的工作坊里，让一盏灯亮起来。" }, ["const", "button"]),
  C("info", 1, ["lv-wire"], "🎲", { en: "Information", pt: "Informação", fr: "Information", hi: "सूचना", "zh-TW": "資訊", "zh-CN": "信息" }, ["number", "probe"]),
  L("not", 1, ["lv-wire"], "🔄", { en: "NOT from NAND", pt: "NOT com NAND", fr: "NOT avec NAND", hi: "NAND से NOT", "zh-TW": "用 NAND 做 NOT", "zh-CN": "用 NAND 做 NOT" }),
  // Tier 2
  C("digital", 2, ["tp-info"], "〰️", { en: "Digital abstraction", pt: "Abstração digital", fr: "Abstraction numérique", hi: "डिजिटल एब्स्ट्रैक्शन", "zh-TW": "數位抽象化", "zh-CN": "数字抽象" }, ["buf"]),
  L("and", 2, ["lv-not"], "∧", { en: "AND", pt: "AND", fr: "AND", hi: "AND", "zh-TW": "AND", "zh-CN": "AND" }),
  L("or", 2, ["lv-and"], "∨", { en: "OR", pt: "OR", fr: "OR", hi: "OR", "zh-TW": "OR", "zh-CN": "OR" }),
  L("anotb", 2, ["lv-or"], "¬", { en: "Only A", pt: "Só A", fr: "Seulement A", hi: "सिर्फ़ A", "zh-TW": "只有 A", "zh-CN": "只有 A" }),
  L("gate", 2, ["lv-and"], "🚰", { en: "Open the gate", pt: "Abra a passagem", fr: "Ouvre le passage", hi: "रास्ता खोलो", "zh-TW": "打開閘門", "zh-CN": "打开闸门" }),
  L("dec1", 2, ["lv-and"], "👉", { en: "Point at one", pt: "Aponte para um", fr: "Désigne-en un", hi: "एक की ओर इशारा", "zh-TW": "指向一個", "zh-CN": "指向一个" }),
  C("cmos", 2, ["lv-not", "tp-digital"], "🔬", { en: "CMOS transistors", pt: "Transistores CMOS", fr: "Transistors CMOS", hi: "CMOS ट्रांजिस्टर", "zh-TW": "CMOS 電晶體", "zh-CN": "CMOS 晶体管" }, ["and", "or", "not", "nor"]),
  // Tier 3
  L("xor", 3, ["lv-anotb"], "⊕", { en: "XOR", pt: "XOR", fr: "XOR", hi: "XOR", "zh-TW": "XOR", "zh-CN": "XOR" }, ["xor", "xnor"]),
  L("mux", 3, ["lv-xor", "lv-gate"], "🔀", { en: "The chooser", pt: "O seletor", fr: "Le sélecteur", hi: "चुनने वाला", "zh-TW": "選擇器", "zh-CN": "选择器" }, ["mux"]),
  L("dec2", 3, ["lv-dec1"], "🎯", { en: "Decoder", pt: "Decodificador", fr: "Décodeur", hi: "डिकोडर", "zh-TW": "解碼器", "zh-CN": "译码器" }, ["decoder"]),
  C("comb", 3, ["lv-or", "tp-cmos"], "🧮", { en: "Combinational logic", pt: "Lógica combinacional", fr: "Logique combinatoire", hi: "कॉम्बिनेशनल लॉजिक", "zh-TW": "組合邏輯", "zh-CN": "组合逻辑" }, ["decoder", "seg7", "split", "merge"]),
  M("digit", 3, ["tp-comb"], "7️⃣", { en: "Show a digit", pt: "Mostre um dígito", fr: "Affiche un chiffre", hi: "एक अंक दिखाओ", "zh-TW": "顯示一個數字", "zh-CN": "显示一个数字" }, { en: "Light segments of a 7-segment display so it shows the digit 7.", pt: "Acenda segmentos de um display de 7 segmentos para mostrar o dígito 7.", fr: "Allume les segments d’un afficheur 7 segments pour montrer le chiffre 7.", hi: "7-सेगमेंट डिस्प्ले के सेगमेंट जलाओ ताकि वह अंक 7 दिखाए।", "zh-TW": "點亮七段顯示器的筆畫，讓它顯示數字 7。", "zh-CN": "点亮七段数码管的几段，让它显示数字 7。" }, ["hex"]),
  // Tier 4 — arithmetic
  L("half", 4, ["lv-xor"], "➕", { en: "Half adder", pt: "Meio somador", fr: "Demi-additionneur", hi: "हाफ ऐडर", "zh-TW": "半加器", "zh-CN": "半加器" }),
  L("full", 4, ["lv-half"], "➕", { en: "Full adder", pt: "Somador completo", fr: "Additionneur complet", hi: "फुल ऐडर", "zh-TW": "全加器", "zh-CN": "全加器" }),
  L("adder4", 4, ["lv-full"], "🔢", { en: "4-bit adder", pt: "Somador de 4 bits", fr: "Additionneur 4 bits", hi: "4-बिट ऐडर", "zh-TW": "4 位元加法器", "zh-CN": "4 位加法器" }, ["add"]),
  // The blueprint arc: the reusable-block loop, learned by doing it (blueprintArc.ts)
  L("chipit", 4, ["lv-adder4"], "📦", { en: "Make it a chip", pt: "Vire um chip", fr: "Make it a chip", hi: "Make it a chip", "zh-TW": "Make it a chip", "zh-CN": "Make it a chip" }),
  L("repeat4", 4, ["lv-chipit"], "🧱", { en: "Repeat ×4", pt: "Repita ×4", fr: "Repeat ×4", hi: "Repeat ×4", "zh-TW": "Repeat ×4", "zh-CN": "Repeat ×4" }),
  L("upgrade", 4, ["lv-repeat4"], "⚡", { en: "Upgrade every copy", pt: "Melhore todas as cópias", fr: "Upgrade every copy", hi: "Upgrade every copy", "zh-TW": "Upgrade every copy", "zh-CN": "Upgrade every copy" }),
  M("sum", 4, ["lv-adder4"], "🧾", { en: "A calculator", pt: "Uma calculadora", fr: "Une calculatrice", hi: "एक कैलकुलेटर", "zh-TW": "一台計算機", "zh-CN": "一台计算器" }, { en: "Make a Display show 12 by adding two numbers with an adder.", pt: "Faça um Display mostrar 12 somando dois números com um somador.", fr: "Fais afficher 12 en additionnant deux nombres avec un additionneur.", hi: "ऐडर से दो संख्याएँ जोड़कर Display पर 12 दिखाओ।", "zh-TW": "用加法器把兩個數相加，讓 Display 顯示 12。", "zh-CN": "用加法器把两个数相加，让显示器显示 12。" }),
  // Tier 5 — memory
  C("seq", 5, ["tp-comb"], "🔁", { en: "Sequential logic", pt: "Lógica sequencial", fr: "Logique séquentielle", hi: "सीक्वेंशियल लॉजिक", "zh-TW": "循序邏輯", "zh-CN": "时序逻辑" }),
  L("norlatch", 5, ["lv-or", "tp-seq"], "🤝", { en: "Hold on", pt: "Segure firme", fr: "Tiens bon", hi: "थामे रहो", "zh-TW": "抓住它", "zh-CN": "抓住它" }, ["nor"]),
  L("latch", 5, ["lv-norlatch"], "📌", { en: "Remember", pt: "Lembre", fr: "Mémoriser", hi: "याद रखो", "zh-TW": "記住", "zh-CN": "记住" }),
  L("dlatch", 5, ["lv-latch"], "📸", { en: "Data latch", pt: "Latch de dados", fr: "Verrou D", hi: "डेटा लैच", "zh-TW": "資料閂鎖器", "zh-CN": "数据锁存器" }),
  L("flipflop", 5, ["lv-dlatch"], "⏱️", { en: "Flip-flop", pt: "Flip-flop", fr: "Bascule", hi: "फ्लिप-फ्लॉप", "zh-TW": "正反器", "zh-CN": "触发器" }, ["clock", "dff"]),
  L("reg1", 6, ["lv-flipflop", "lv-mux"], "🗂️", { en: "Remember on command", pt: "Lembre quando mandar", fr: "Mémorise sur commande", hi: "हुक्म पर याद रखो", "zh-TW": "聽令記住", "zh-CN": "听令记住" }, ["reg"]),
  L("toggle", 6, ["lv-flipflop"], "💫", { en: "Flip on every tick", pt: "Vire a cada tique", fr: "Bascule à chaque tic", hi: "हर टिक पर पलटो", "zh-TW": "每拍翻一次", "zh-CN": "每拍翻一次" }),
  M("blink", 5, ["lv-flipflop"], "✨", { en: "Heartbeat", pt: "Batimento", fr: "Battement", hi: "धड़कन", "zh-TW": "心跳", "zh-CN": "心跳" }, { en: "Make a light blink on its own (use a clock).", pt: "Faça uma luz piscar sozinha (use um clock).", fr: "Fais clignoter une lumière toute seule (avec une horloge).", hi: "एक लाइट को अपने आप टिमटिमाओ (क्लॉक का इस्तेमाल करो)।", "zh-TW": "讓一盞燈自己閃爍（用時脈）。", "zh-CN": "让一盏灯自己闪烁（用时钟）。" }),
  // Tier 6 — machines
  C("fsm", 6, ["lv-flipflop"], "🔐", { en: "State machines", pt: "Máquinas de estados", fr: "Machines à états", hi: "स्टेट मशीनें", "zh-TW": "狀態機", "zh-CN": "状态机" }),
  L("counter", 6, ["lv-toggle", "lv-xor"], "🔢", { en: "Count to three", pt: "Conte até três", fr: "Compter jusqu’à trois", hi: "तीन तक गिनो", "zh-TW": "數到三", "zh-CN": "数到三" }, ["counter", "reg"]),
  M("count", 6, ["lv-counter", "ms-digit"], "⏲️", { en: "Hex counter", pt: "Contador hex", fr: "Compteur hex", hi: "हेक्स काउंटर", "zh-TW": "十六進位計數器", "zh-CN": "十六进制计数器" }, { en: "Show every digit 0 → F on a hex display, counting by itself.", pt: "Mostre todos os dígitos 0 → F num display hex, contando sozinho.", fr: "Affiche chaque chiffre 0 → F sur un afficheur hex, tout seul.", hi: "हेक्स डिस्प्ले पर 0 → F तक हर अंक दिखाओ, अपने आप गिनते हुए।", "zh-TW": "在十六進位顯示器上自動數出 0 → F 的每個數字。", "zh-CN": "让十六进制显示器自己从 0 数到 F，显示每一个数字。" }),
  C("perf", 6, ["tp-fsm", "lv-adder4"], "⚡", { en: "Performance", pt: "Desempenho", fr: "Performance", hi: "परफ़ॉर्मेंस", "zh-TW": "效能", "zh-CN": "性能" }),
  C("tradeoffs", 6, ["tp-perf"], "⚖️", { en: "Design tradeoffs", pt: "Compromissos", fr: "Compromis", hi: "डिज़ाइन ट्रेड-ऑफ़", "zh-TW": "設計取捨", "zh-CN": "设计权衡" }),
  // Tier 7 — the programmable machine
  C("isa", 7, ["tp-fsm", "lv-adder4"], "📜", { en: "Instruction sets", pt: "Conjuntos de instruções", fr: "Jeux d’instructions", hi: "इंस्ट्रक्शन सेट", "zh-TW": "指令集", "zh-CN": "指令集" }),
  C("asm", 7, ["tp-isa"], "⌨️", { en: "Assembly", pt: "Assembly", fr: "Assembleur", hi: "असेंबली", "zh-TW": "組合語言", "zh-CN": "汇编" }),
  L("alu", 7, ["lv-mux", "lv-adder4"], "🧠", { en: "The ALU", pt: "A ULA", fr: "L’UAL", hi: "ALU", "zh-TW": "ALU", "zh-CN": "ALU" }),
  C("models", 7, ["tp-asm"], "🎞️", { en: "Models of computation", pt: "Modelos de computação", fr: "Modèles de calcul", hi: "कंप्यूटेशन के मॉडल", "zh-TW": "計算模型", "zh-CN": "计算模型" }),
  C("compilers", 8, ["tp-asm"], "🛠️", { en: "Compilers", pt: "Compiladores", fr: "Compilateurs", hi: "कंपाइलर", "zh-TW": "編譯器", "zh-CN": "编译器" }),
  C("stacks", 8, ["tp-asm"], "📚", { en: "Procedures & stacks", pt: "Procedimentos e pilhas", fr: "Procédures et piles", hi: "प्रोसीजर और स्टैक", "zh-TW": "程序與堆疊", "zh-CN": "过程与栈" }),
  C("beta", 8, ["tp-isa", "lv-alu"], "🏛️", { en: "Build the Beta", pt: "Construa o Beta", fr: "Construis le Beta", hi: "Beta बनाओ", "zh-TW": "打造 Beta", "zh-CN": "搭建 Beta" }),
  C("memory", 8, ["tp-beta"], "🗄️", { en: "Memory hierarchy", pt: "Hierarquia de memória", fr: "Hiérarchie mémoire", hi: "मेमोरी हायरार्की", "zh-TW": "記憶體階層", "zh-CN": "存储层次" }, ["ram", "rom"]),
  M("ram", 8, ["tp-memory"], "💾", { en: "Remember three things", pt: "Lembre três coisas", fr: "Mémorise trois choses", hi: "तीन चीज़ें याद रखो", "zh-TW": "記住三件事", "zh-CN": "记住三件事" }, { en: "Write 3 different non-zero values into a RAM.", pt: "Escreva 3 valores diferentes (não zero) numa RAM.", fr: "Écris 3 valeurs différentes non nulles dans une RAM.", hi: "RAM में 3 अलग-अलग नॉन-ज़ीरो मान लिखो।", "zh-TW": "把 3 個不同的非零值寫進 RAM。", "zh-CN": "往 RAM 里写入 3 个不同的非零值。" }),
  C("pipebeta", 9, ["tp-beta", "tp-perf"], "🚰", { en: "Pipelining", pt: "Pipeline", fr: "Pipeline", hi: "पाइपलाइनिंग", "zh-TW": "管線化", "zh-CN": "流水线" }),
  C("vm", 9, ["tp-memory"], "🗺️", { en: "Virtual memory", pt: "Memória virtual", fr: "Mémoire virtuelle", hi: "वर्चुअल मेमोरी", "zh-TW": "虛擬記憶體", "zh-CN": "虚拟内存" }),
  C("os", 9, ["tp-vm", "tp-stacks"], "🖥️", { en: "Operating systems", pt: "Sistemas operacionais", fr: "Systèmes d’exploitation", hi: "ऑपरेटिंग सिस्टम", "zh-TW": "作業系統", "zh-CN": "操作系统" }),
  C("io", 9, ["tp-os"], "⌨️", { en: "Devices & interrupts", pt: "Dispositivos e interrupções", fr: "Périphériques et interruptions", hi: "डिवाइस और इंटरप्ट", "zh-TW": "裝置與中斷", "zh-CN": "设备与中断" }),
  C("sync", 10, ["tp-os"], "🔒", { en: "Concurrency", pt: "Concorrência", fr: "Concurrence", hi: "कॉन्करेंसी", "zh-TW": "並行", "zh-CN": "并发" }),
  C("comm", 10, ["tp-io"], "🛰️", { en: "Communication", pt: "Comunicação", fr: "Communication", hi: "कम्युनिकेशन", "zh-TW": "通訊", "zh-CN": "通信" }),
  // Tier 11 — the GPU
  L("checker", 10, ["lv-xor", "tp-comb"], "🏁", { en: "Your first shader", pt: "Seu primeiro shader", fr: "Ton premier shader", hi: "तुम्हारा पहला शेडर", "zh-TW": "你的第一個著色器", "zh-CN": "你的第一个着色器" }),
  L("blend", 10, ["lv-adder4"], "🎨", { en: "Blend", pt: "Mistura", fr: "Mélange", hi: "मिलाओ", "zh-TW": "混色", "zh-CN": "混合" }),
  C("parallel", 11, ["tp-sync", "tp-pipebeta", "lv-checker"], "🚀", { en: "Parallel processing", pt: "Processamento paralelo", fr: "Traitement parallèle", hi: "पैरेलल प्रोसेसिंग", "zh-TW": "平行處理", "zh-CN": "并行处理" }, ["screen"]),
  M("pixels", 11, ["tp-parallel"], "🖼️", { en: "First pixels", pt: "Primeiros pixels", fr: "Premiers pixels", hi: "पहले पिक्सेल", "zh-TW": "第一批像素", "zh-CN": "第一批像素" }, { en: "Paint at least 16 pixels on a Screen.", pt: "Pinte pelo menos 16 pixels numa Tela.", fr: "Peins au moins 16 pixels sur un Écran.", hi: "Screen पर कम से कम 16 पिक्सेल रंगो।", "zh-TW": "在 Screen 上畫出至少 16 個像素。", "zh-CN": "在屏幕上画出至少 16 个像素。" }),
  M("gpu", 12, ["ms-pixels", "lv-blend", "ms-count", "o-frame", "lv-render"], "🏆", { en: "A complete colour frame", pt: "Um quadro completo em cores", fr: "Une image couleur complète", hi: "एक पूरा रंगीन फ़्रेम", "zh-TW": "完整彩色畫面", "zh-CN": "完整彩色画面" }, { en: "Write every address of a 16×16 or larger screen with known pixels in 3+ colours. Black counts too.", pt: "Escreva em todos os endereços de uma tela 16×16 ou maior, com pixels conhecidos de 3+ cores. Preto também conta.", fr: "Écris chaque adresse d’un écran 16×16 ou plus avec des pixels connus de 3 couleurs ou plus. Le noir compte aussi.", hi: "16×16 या बड़ी स्क्रीन के हर पते पर 3+ रंगों के ज्ञात पिक्सेल लिखो। काला भी गिना जाता है।", "zh-TW": "以 3 種以上顏色的確定像素寫入 16×16 或更大螢幕的每個位址。黑色也算。", "zh-CN": "以 3 种以上颜色的确定像素写入 16×16 或更大屏幕的每个地址。黑色也算。" }),
  // Chapters 2–5, added later: one new idea per node.
  L("and3", 2, ["lv-and"], "🔑", { en: "Three keys", pt: "Três chaves" }),
  L("nor", 2, ["lv-or"], "⊽", { en: "NOR", pt: "NOR" }),
  L("mirror", 2, ["lv-nor"], "🪞", { en: "Mirror world", pt: "Mundo espelhado" }, ["nor"]),
  L("xnor", 3, ["lv-xor"], "⊙", { en: "Same?", pt: "Iguais?" }),
  L("parity", 3, ["lv-xnor"], "🧮", { en: "Odd one out", pt: "Ímpar ou par" }, ["split"]),
  L("majority", 3, ["lv-and3", "lv-or"], "🗳️", { en: "Majority vote", pt: "Voto da maioria" }),
  L("sop", 3, ["lv-majority"], "📋", { en: "Any table at all", pt: "Qualquer tabela" }),
  L("mux4", 3, ["lv-mux", "lv-parity"], "🛣️", { en: "Wide chooser", pt: "Seletor largo" }, ["merge"]),
  L("demux", 3, ["lv-mux"], "🚦", { en: "Send it one way", pt: "Mande para um lado" }, ["demux"]),
  L("encoder", 3, ["lv-dec2"], "🛗", { en: "Highest floor", pt: "Andar mais alto" }),
  L("inc4", 4, ["lv-adder4"], "➕", { en: "Plus one", pt: "Mais um" }),
  L("addc4", 4, ["lv-adder4"], "🚃", { en: "Carry in", pt: "Vai-um de entrada" }),
  L("adder8", 4, ["lv-addc4"], "🔢", { en: "Eight bits", pt: "Oito bits" }),
  L("negate", 4, ["lv-inc4"], "➖", { en: "Flip the sign", pt: "Troque o sinal" }),
  L("sub4", 4, ["lv-negate", "lv-addc4"], "➖", { en: "Subtract", pt: "Subtração" }),
  L("eq4", 4, ["lv-xnor", "lv-adder4"], "🟰", { en: "Equal numbers", pt: "Números iguais" }),
  L("lt4", 4, ["lv-sub4"], "⚖️", { en: "Less than", pt: "Menor que" }, ["cmp"]),
  L("shift1", 4, ["lv-mux4", "lv-adder4"], "↔️", { en: "Slide the bits", pt: "Deslize os bits" }),
  L("barrel", 4, ["lv-shift1"], "🛢️", { en: "Barrel shifter", pt: "Deslocador em barril" }),
  L("mul2", 4, ["lv-adder4"], "✖️", { en: "Times table", pt: "Tabuada" }),
  L("flags", 4, ["lv-sub4", "lv-eq4"], "🚩", { en: "Telltale flags", pt: "Bandeiras" }),
  L("lts4", 4, ["lv-lt4", "lv-flags"], "⚖️", { en: "Signed less than", pt: "Menor com sinal" }),
  L("dff2", 6, ["lv-counter"], "📦", { en: "The flip-flop, packaged", pt: "O flip-flop, empacotado" }),
  L("shift4", 6, ["lv-dff2"], "🚂", { en: "Serial to parallel", pt: "Serial para paralelo" }),
  L("reg4", 6, ["lv-dff2", "lv-mux4"], "🗃️", { en: "A 4-bit register", pt: "Um registrador de 4 bits" }, ["reg"]),
  L("counter4", 6, ["lv-reg4", "lv-inc4"], "⏭️", { en: "Counter with a load", pt: "Contador com carga" }, ["counter"]),
  L("pick4", 6, ["lv-mux4", "lv-reg4"], "🏆", { en: "Read port", pt: "Porta de leitura" }),
  L("ram4", 6, ["lv-pick4", "lv-dec2"], "💾", { en: "Four words of memory", pt: "Quatro palavras de memória" }, ["ram"]),
  L("regfile", 6, ["lv-ram4"], "🗄️", { en: "Register file", pt: "Banco de registradores" }),
  L("rom", 6, ["lv-ram4"], "📖", { en: "Lookup table", pt: "Tabela de consulta" }, ["rom"]),
  L("edge", 6, ["lv-dff2"], "⚡", { en: "One press, one pulse", pt: "Um toque, um pulso" }, ["button"]),
  L("detect", 6, ["lv-edge", "lv-and3"], "🔎", { en: "Pattern spotter", pt: "Detector de padrão" }),
  L("debounce", 6, ["lv-detect", "lv-majority"], "🖐️", { en: "Steady hands", pt: "Mãos firmes" }),
  L("traffic", 6, ["lv-debounce"], "🚥", { en: "Traffic light", pt: "Semáforo" }),
  L("vending", 6, ["lv-traffic", "lv-sop"], "🥤", { en: "Vending machine", pt: "Máquina de venda" }),
  L("lock", 6, ["lv-vending", "lv-xnor"], "🔐", { en: "Combination lock", pt: "Cadeado de código" }),
  // Chapter 6 — your own CPU. Programming is woven in: write a little code, build a little CPU, then run it on what you built.
  P("echo", ["tp-isa"], "⌨️", { en: "Echo" }),
  P("add2", ["pg-echo"], "⌨️", { en: "Add two numbers" }),
  L("decode", 7, ["pg-add2", "lv-lock"], "📜", { en: "Read the instruction" }),
  L("alu8", 7, ["lv-decode", "lv-sub4", "lv-barrel", "lv-lt4"], "🧮", { en: "8-bit ALU" }),
  P("countdown", ["lv-alu8"], "⌨️", { en: "Countdown" }),
  L("regfile8", 7, ["lv-alu8", "lv-regfile"], "🗄️", { en: "Registers R0–R3" }),
  L("pc8", 7, ["lv-regfile8", "lv-counter4"], "👉", { en: "Where next?" }),
  L("breath", 7, ["lv-pc8", "pg-countdown"], "🫁", { en: "First breath" }),
  L("loops", 7, ["lv-breath"], "🔁", { en: "Loops" }),
  P("sum", ["lv-loops"], "⌨️", { en: "Running total" }),
  P("mul", ["pg-sum"], "⌨️", { en: "Multiply with adding" }),
  L("memio", 7, ["lv-loops", "pg-sum"], "💾", { en: "Memory and input" }),
  P("reverse", ["lv-memio"], "⌨️", { en: "Backwards" }),
  P("max", ["pg-mul"], "⌨️", { en: "The biggest one" }),
  P("fib", ["pg-mul"], "⌨️", { en: "Fibonacci" }),
  L("minibeta", 7, ["lv-memio", "pg-reverse", "pg-max"], "🖥️", { en: "The Mini-Beta" }),
  P("double-call", ["lv-minibeta"], "⌨️", { en: "Call a helper" }),
  // Chapter 8 — making it fast: the same circuits, scored on speed
  L("carry4", 7, ["lv-minibeta", "tp-perf"], "🏎️", { en: "Skip the line" }),
  L("cla4", 7, ["lv-carry4"], "⚡", { en: "Carry lookahead" }),
  L("pipe", 7, ["lv-cla4", "tp-pipebeta"], "🚰", { en: "Cut the path" }),
  L("pipe2", 7, ["lv-pipe"], "🏭", { en: "A deeper pipeline" }),
  L("cache", 7, ["lv-pipe2", "tp-memory"], "🗃️", { en: "A tiny cache" }),
  L("predict", 7, ["lv-cache"], "🔮", { en: "Guess the branch" }),
  // Chapter 9 — toward a GPU: a shader core, one idea at a time, then the frame
  L("gradient", 7, ["lv-predict", "lv-checker"], "🌅", { en: "Gradient" }),
  L("simd", 7, ["lv-gradient", "lv-alu"], "🛤️", { en: "Four lanes" }),
  L("fold", 7, ["lv-simd"], "📐", { en: "Fold the screen" }),
  L("mul4", 7, ["lv-fold", "lv-mul2"], "✖️", { en: "The multiplier" }),
  L("circle", 7, ["lv-mul4"], "🟡", { en: "Draw a circle" }),
  L("halfplane", 7, ["lv-circle"], "📏", { en: "Which side of the line?" }),
  L("triangle", 7, ["lv-halfplane", "lv-and3"], "🔺", { en: "Rasterise a triangle" }),
  L("render", 7, ["lv-triangle", "tp-parallel"], "🖥️", { en: "Your GPU renders a frame", pt: "Sua GPU desenha um quadro", fr: "Ton GPU dessine une image", hi: "तुम्हारा GPU एक फ़्रेम बनाता है", "zh-TW": "你的 GPU 畫出一幀", "zh-CN": "你的 GPU 画出一帧" }),
  // Hub orders — the factory loop. Each one wants many deliveries of a function you've learned to build.
  O("copy", ["lv-wire"], "📦", { en: "Pass it on", pt: "Passe adiante", fr: "Fais passer", hi: "आगे बढ़ाओ", "zh-TW": "傳下去", "zh-CN": "传下去" }),
  O("invert", ["lv-not", "o-copy"], "📦", { en: "Opposites", pt: "Opostos", fr: "Contraires", hi: "उलटे", "zh-TW": "相反", "zh-CN": "相反" }),
  O("and", ["lv-and", "o-invert"], "📦", { en: "Both", pt: "Ambos", fr: "Les deux", hi: "दोनों", "zh-TW": "兩個都要", "zh-CN": "都是" }),
  O("or", ["lv-or", "o-and"], "📦", { en: "Either", pt: "Qualquer um", fr: "L’un ou l’autre", hi: "कोई एक", "zh-TW": "任一個", "zh-CN": "任一" }),
  O("xor", ["lv-xor", "o-or"], "📦", { en: "Different", pt: "Diferentes", fr: "Différents", hi: "अलग", "zh-TW": "不同", "zh-CN": "不同" }),
  O("mux", ["lv-mux", "o-xor"], "📦", { en: "Switchboard", pt: "Central", fr: "Standard", hi: "स्विचबोर्ड", "zh-TW": "總機", "zh-CN": "交换台" }),
  O("half", ["lv-half", "o-xor"], "📦", { en: "Two-bit sums", pt: "Somas de 2 bits", fr: "Sommes 2 bits", hi: "दो-बिट जोड़", "zh-TW": "兩位元相加", "zh-CN": "两位求和" }),
  O("full", ["lv-full", "o-half"], "📦", { en: "Carry on", pt: "Vai um", fr: "Avec retenue", hi: "कैरी आगे", "zh-TW": "進位", "zh-CN": "进位" }),
  O("add4", ["lv-adder4", "o-full"], "📦", { en: "Nibble adder", pt: "Somador de nibble", fr: "Additionneur 4 bits", hi: "निबल ऐडर", "zh-TW": "半位元組加法器", "zh-CN": "四位加法器" }),
  O("max", ["o-add4", "lv-mux"], "📦", { en: "The bigger one", pt: "O maior", fr: "Le plus grand", hi: "बड़ा वाला", "zh-TW": "比較大的", "zh-CN": "较大的那个" }),
  O("blend", ["lv-blend", "o-add4"], "📦", { en: "Colour mixer", pt: "Misturador", fr: "Mélangeur", hi: "रंग मिक्सर", "zh-TW": "混色器", "zh-CN": "调色器" }),
  O("acc", ["lv-counter", "o-add4"], "📦", { en: "Running total", pt: "Total acumulado", fr: "Total cumulé", hi: "चालू जोड़", "zh-TW": "累加總和", "zh-CN": "累加" }),
  O("detect", ["tp-fsm", "o-acc"], "📦", { en: "Pattern spotter", pt: "Detector de padrão", fr: "Détecteur de motif", hi: "पैटर्न पहचानो", "zh-TW": "圖樣偵測器", "zh-CN": "找规律" }),
  O("seg", ["tp-memory", "o-max"], "📦", { en: "Display driver", pt: "Driver de display", fr: "Pilote d’afficheur", hi: "डिस्प्ले ड्राइवर", "zh-TW": "顯示器驅動", "zh-CN": "显示驱动" }),
  O("alu", ["lv-alu", "o-add4"], "📦", { en: "Calculator core", pt: "Núcleo da calculadora", fr: "Cœur de calculatrice", hi: "कैलकुलेटर का दिल", "zh-TW": "計算機核心", "zh-CN": "计算器核心" }),
  O("pc", ["o-acc", "lv-mux"], "👉", { en: "Program counter", pt: "Contador de programa", fr: "Compteur de programme", hi: "प्रोग्राम काउंटर", "zh-TW": "程式計數器", "zh-CN": "程序计数器" }),
  O("cpu", ["o-pc", "o-alu"], "🧠", { en: "Run a program", pt: "Rode um programa", fr: "Exécute un programme", hi: "प्रोग्राम चलाओ", "zh-TW": "執行程式", "zh-CN": "运行程序" }),
  O("frame", ["lv-checker", "o-alu", "o-cpu"], "🖼️", { en: "Render a frame", pt: "Renderize um quadro", fr: "Rends une image", hi: "एक फ़्रेम रेंडर करो", "zh-TW": "算繪一幀畫面", "zh-CN": "渲染一帧" }),
];

// Columns are derived from the dependency graph: each node sits one step right of its deepest prerequisite.
{
  const depth = new Map<string, number>();
  const visit = (n: ResearchNode): number => {
    const known = depth.get(n.id);
    if (known !== undefined) return known;
    const d = n.deps.length ? 1 + Math.max(...n.deps.map((id) => visit(NODES.find((x) => x.id === id)!))) : 0;
    depth.set(n.id, d);
    return d;
  };
  for (const n of NODES) n.tier = visit(n);
}

export const nodeById = (id: string) => NODES.find((n) => n.id === id);

/* ---------- State ---------- */

const MS_KEY = (id: string) => `milestone:${id}`;
const TOPIC_KEY = (id: string) => `topic:${id}`;

export function markMilestone(id: string) {
  markDone(MS_KEY(id));
}

export function markTopicComplete(id: string) {
  markDone(TOPIC_KEY(id));
}

export function isDone(n: ResearchNode, done = readDone(), progress = getProgress()): boolean {
  if (n.kind === "level") return !!progress[n.ref];
  if (n.kind === "topic") return !!done[TOPIC_KEY(n.ref)];
  if (n.kind === "order") return readHub().completed.includes(n.ref);
  if (n.kind === "program") return !!readProgramStars()[n.ref];
  return !!done[MS_KEY(n.ref)];
}

export type NodeState = "done" | "available" | "locked";

export function researchState() {
  const done = readDone();
  const progress = getProgress();
  const map = new Map<string, NodeState>();
  for (const n of NODES) {
    if (isDone(n, done, progress)) map.set(n.id, "done");
  }
  for (const n of NODES) {
    if (map.has(n.id)) continue;
    map.set(n.id, n.deps.every((d) => map.get(d) === "done") ? "available" : "locked");
  }
  return map;
}

/** The 1–3 things to do next: lowest tier first, milestones and levels before reading. */
export function objectives(max = 3): ResearchNode[] {
  const st = researchState();
  const order: Record<NodeKind, number> = { order: 0, milestone: 1, level: 2, program: 2, topic: 3 };
  return NODES.filter((n) => st.get(n.id) === "available")
    // the factory comes first (like the hub in Shapez), then whatever is earliest in the tree
    .sort((a, b) => (a.kind === "order" ? 0 : 1) - (b.kind === "order" ? 0 : 1) || a.tier - b.tier || order[a.kind] - order[b.kind])
    .slice(0, max);
}

export function unlockedParts(): Set<string> {
  const st = researchState();
  const parts = new Set<string>();
  for (const n of NODES) if (st.get(n.id) === "done") n.unlocks?.forEach((p) => parts.add(p));
  // what you need to tackle the next objectives is always available
  if (!parts.size) ["switch", "led", "nand"].forEach((p) => parts.add(p));
  return parts;
}

export function researchProgress() {
  const st = researchState();
  const done = [...st.values()].filter((v) => v === "done").length;
  return { done, total: NODES.length };
}

/** A puzzle the map still shows as locked (its prerequisites are not done). Unknown ids are not locked. */
export function isLevelLocked(levelId: string, state = researchState()): boolean {
  return state.get(`lv-${levelId}`) === "locked";
}

/**
 * Where the Puzzle map should open: set when a link pointed at a locked puzzle, so the map can
 * show that puzzle and what unlocks it instead of silently landing at the top.
 */
export const mapFocus = createStore<{ node: string | null; locked: boolean }>({ node: null, locked: false });

/** The open steps that lead to a locked node: its nearest prerequisites you can do right now. */
export function unlockFrontier(id: string, state = researchState()): ResearchNode[] {
  const out: ResearchNode[] = [];
  const seen = new Set<string>();
  const walk = (nid: string) => {
    const n = nodeById(nid);
    if (!n || seen.has(nid)) return;
    seen.add(nid);
    for (const d of n.deps) {
      const s = state.get(d);
      if (s === "available" && !out.some((x) => x.id === d)) out.push(nodeById(d)!);
      else if (s === "locked") walk(d);
    }
  };
  walk(id);
  return out.sort((a, b) => a.tier - b.tier);
}
