import type { Text } from "../i18n";
import { getProgress } from "../state/storage";
import { readDone, markDone } from "../course/progress";
import { readHub } from "./hub";
import { createStore, useStore } from "../state/store";

/** Bumped whenever research may have changed, so palettes and objectives re-render. */
export const researchBus = createStore({ v: 0 });
export const useResearchVersion = () => useStore(researchBus, (s) => s.v);

/**
 * The research tree: one connected graph through the whole of Computation Structures.
 * Every node is something you DO — build a chip, master a course topic, or hit a milestone
 * in your own workshop — and finishing it unlocks the next nodes and new parts.
 */

export type NodeKind = "level" | "topic" | "milestone" | "order";

export interface ResearchNode {
  id: string;
  kind: NodeKind;
  /** level id, course topic id, or milestone id */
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

const L = (ref: string, tier: number, deps: string[], icon: string, title: Text, unlocks?: string[]): ResearchNode => ({ id: `lv-${ref}`, kind: "level", ref, tier, deps, icon, title, unlocks });
const C = (ref: string, tier: number, deps: string[], icon: string, title: Text, unlocks?: string[]): ResearchNode => ({ id: `tp-${ref}`, kind: "topic", ref, tier, deps, icon, title, unlocks });
const O = (ref: string, deps: string[], icon: string, title: Text): ResearchNode => ({ id: `o-${ref}`, kind: "order", ref, tier: 0, deps, icon, title });
const M = (ref: string, tier: number, deps: string[], icon: string, title: Text, goal: Text, unlocks?: string[]): ResearchNode => ({ id: `ms-${ref}`, kind: "milestone", ref, tier, deps, icon, title, goal, unlocks });

export const NODES: ResearchNode[] = [
  // Tier 0 — first light
  L("wire", 0, [], "💡", { en: "First wire", pt: "Primeiro fio", fr: "Premier fil", hi: "पहला तार", "zh-TW": "第一條導線" }, ["switch", "led", "nand"]),
  // Tier 1
  M("light", 1, ["lv-wire"], "🔆", { en: "Light it up", pt: "Acenda", fr: "Allume", hi: "रोशनी जलाओ", "zh-TW": "點亮它" }, { en: "In your workshop, make a light glow.", pt: "No seu ateliê, faça uma luz acender.", fr: "Dans ton atelier, fais briller une lumière.", hi: "अपनी वर्कशॉप में एक लाइट जलाओ।", "zh-TW": "在你的工作坊裡，讓一盞燈亮起來。" }, ["const", "button"]),
  C("info", 1, ["lv-wire"], "🎲", { en: "Information", pt: "Informação", fr: "Information", hi: "सूचना", "zh-TW": "資訊" }, ["number", "probe"]),
  L("not", 1, ["lv-wire"], "🔄", { en: "NOT from NAND", pt: "NOT com NAND", fr: "NOT avec NAND", hi: "NAND से NOT", "zh-TW": "用 NAND 做 NOT" }),
  // Tier 2
  C("digital", 2, ["tp-info"], "〰️", { en: "Digital abstraction", pt: "Abstração digital", fr: "Abstraction numérique", hi: "डिजिटल एब्स्ट्रैक्शन", "zh-TW": "數位抽象化" }, ["buf"]),
  L("and", 2, ["lv-not"], "∧", { en: "AND", pt: "AND", fr: "AND", hi: "AND", "zh-TW": "AND" }),
  L("or", 2, ["lv-and"], "∨", { en: "OR", pt: "OR", fr: "OR", hi: "OR", "zh-TW": "OR" }),
  C("cmos", 2, ["lv-not", "tp-digital"], "🔬", { en: "CMOS transistors", pt: "Transistores CMOS", fr: "Transistors CMOS", hi: "CMOS ट्रांजिस्टर", "zh-TW": "CMOS 電晶體" }, ["and", "or", "not", "nor"]),
  // Tier 3
  L("xor", 3, ["lv-or"], "⊕", { en: "XOR", pt: "XOR", fr: "XOR", hi: "XOR", "zh-TW": "XOR" }, ["xor", "xnor"]),
  L("mux", 3, ["lv-xor"], "🔀", { en: "The chooser", pt: "O seletor", fr: "Le sélecteur", hi: "चुनने वाला", "zh-TW": "選擇器" }, ["mux", "demux"]),
  C("comb", 3, ["lv-or", "tp-cmos"], "🧮", { en: "Combinational logic", pt: "Lógica combinacional", fr: "Logique combinatoire", hi: "कॉम्बिनेशनल लॉजिक", "zh-TW": "組合邏輯" }, ["decoder", "seg7", "split", "merge"]),
  M("digit", 3, ["tp-comb"], "7️⃣", { en: "Show a digit", pt: "Mostre um dígito", fr: "Affiche un chiffre", hi: "एक अंक दिखाओ", "zh-TW": "顯示一個數字" }, { en: "Light segments of a 7-segment display so it shows the digit 7.", pt: "Acenda segmentos de um display de 7 segmentos para mostrar o dígito 7.", fr: "Allume les segments d’un afficheur 7 segments pour montrer le chiffre 7.", hi: "7-सेगमेंट डिस्प्ले के सेगमेंट जलाओ ताकि वह अंक 7 दिखाए।", "zh-TW": "點亮七段顯示器的筆畫，讓它顯示數字 7。" }, ["hex"]),
  // Tier 4 — arithmetic
  L("half", 4, ["lv-xor"], "➕", { en: "Half adder", pt: "Meio somador", fr: "Demi-additionneur", hi: "हाफ ऐडर", "zh-TW": "半加器" }),
  L("full", 4, ["lv-half"], "➕", { en: "Full adder", pt: "Somador completo", fr: "Additionneur complet", hi: "फुल ऐडर", "zh-TW": "全加器" }),
  L("adder4", 4, ["lv-full"], "🔢", { en: "4-bit adder", pt: "Somador de 4 bits", fr: "Additionneur 4 bits", hi: "4-बिट ऐडर", "zh-TW": "4 位元加法器" }, ["add", "cmp"]),
  M("sum", 4, ["lv-adder4"], "🧾", { en: "A calculator", pt: "Uma calculadora", fr: "Une calculatrice", hi: "एक कैलकुलेटर", "zh-TW": "一台計算機" }, { en: "Make a Display show 12 by adding two numbers with an adder.", pt: "Faça um Display mostrar 12 somando dois números com um somador.", fr: "Fais afficher 12 en additionnant deux nombres avec un additionneur.", hi: "ऐडर से दो संख्याएँ जोड़कर Display पर 12 दिखाओ।", "zh-TW": "用加法器把兩個數相加，讓 Display 顯示 12。" }),
  // Tier 5 — memory
  C("seq", 5, ["tp-comb"], "🔁", { en: "Sequential logic", pt: "Lógica sequencial", fr: "Logique séquentielle", hi: "सीक्वेंशियल लॉजिक", "zh-TW": "循序邏輯" }),
  L("latch", 5, ["lv-or", "tp-seq"], "📌", { en: "Remember", pt: "Lembre", fr: "Mémoriser", hi: "याद रखो", "zh-TW": "記住" }),
  L("dlatch", 5, ["lv-latch"], "📸", { en: "Data latch", pt: "Latch de dados", fr: "Verrou D", hi: "डेटा लैच", "zh-TW": "資料閂鎖器" }),
  L("flipflop", 5, ["lv-dlatch"], "⏱️", { en: "Flip-flop", pt: "Flip-flop", fr: "Bascule", hi: "फ्लिप-फ्लॉप", "zh-TW": "正反器" }, ["clock", "dff"]),
  M("blink", 5, ["lv-flipflop"], "✨", { en: "Heartbeat", pt: "Batimento", fr: "Battement", hi: "धड़कन", "zh-TW": "心跳" }, { en: "Make a light blink on its own (use a clock).", pt: "Faça uma luz piscar sozinha (use um clock).", fr: "Fais clignoter une lumière toute seule (avec une horloge).", hi: "एक लाइट को अपने आप टिमटिमाओ (क्लॉक का इस्तेमाल करो)।", "zh-TW": "讓一盞燈自己閃爍（用時脈）。" }),
  // Tier 6 — machines
  C("fsm", 6, ["lv-flipflop"], "🔐", { en: "State machines", pt: "Máquinas de estados", fr: "Machines à états", hi: "स्टेट मशीनें", "zh-TW": "狀態機" }),
  L("counter", 6, ["lv-flipflop", "lv-xor"], "🔢", { en: "Count to three", pt: "Conte até três", fr: "Compter jusqu’à trois", hi: "तीन तक गिनो", "zh-TW": "數到三" }, ["counter", "reg"]),
  M("count", 6, ["lv-counter", "ms-digit"], "⏲️", { en: "Hex counter", pt: "Contador hex", fr: "Compteur hex", hi: "हेक्स काउंटर", "zh-TW": "十六進位計數器" }, { en: "Show every digit 0 → F on a hex display, counting by itself.", pt: "Mostre todos os dígitos 0 → F num display hex, contando sozinho.", fr: "Affiche chaque chiffre 0 → F sur un afficheur hex, tout seul.", hi: "हेक्स डिस्प्ले पर 0 → F तक हर अंक दिखाओ, अपने आप गिनते हुए।", "zh-TW": "在十六進位顯示器上自動數出 0 → F 的每個數字。" }),
  C("perf", 6, ["tp-fsm", "lv-adder4"], "⚡", { en: "Performance", pt: "Desempenho", fr: "Performance", hi: "परफ़ॉर्मेंस", "zh-TW": "效能" }),
  C("tradeoffs", 6, ["tp-perf"], "⚖️", { en: "Design tradeoffs", pt: "Compromissos", fr: "Compromis", hi: "डिज़ाइन ट्रेड-ऑफ़", "zh-TW": "設計取捨" }),
  // Tier 7 — the programmable machine
  C("isa", 7, ["tp-fsm", "lv-adder4"], "📜", { en: "Instruction sets", pt: "Conjuntos de instruções", fr: "Jeux d’instructions", hi: "इंस्ट्रक्शन सेट", "zh-TW": "指令集" }),
  C("asm", 7, ["tp-isa"], "⌨️", { en: "Assembly", pt: "Assembly", fr: "Assembleur", hi: "असेंबली", "zh-TW": "組合語言" }),
  L("alu", 7, ["lv-mux", "lv-adder4"], "🧠", { en: "The ALU", pt: "A ULA", fr: "L’UAL", hi: "ALU", "zh-TW": "ALU" }),
  C("models", 7, ["tp-asm"], "🎞️", { en: "Models of computation", pt: "Modelos de computação", fr: "Modèles de calcul", hi: "कंप्यूटेशन के मॉडल", "zh-TW": "計算模型" }),
  C("compilers", 8, ["tp-asm"], "🛠️", { en: "Compilers", pt: "Compiladores", fr: "Compilateurs", hi: "कंपाइलर", "zh-TW": "編譯器" }),
  C("stacks", 8, ["tp-asm"], "📚", { en: "Procedures & stacks", pt: "Procedimentos e pilhas", fr: "Procédures et piles", hi: "प्रोसीजर और स्टैक", "zh-TW": "程序與堆疊" }),
  C("beta", 8, ["tp-isa", "lv-alu"], "🏛️", { en: "Build the Beta", pt: "Construa o Beta", fr: "Construis le Beta", hi: "Beta बनाओ", "zh-TW": "打造 Beta" }),
  C("memory", 8, ["tp-beta"], "🗄️", { en: "Memory hierarchy", pt: "Hierarquia de memória", fr: "Hiérarchie mémoire", hi: "मेमोरी हायरार्की", "zh-TW": "記憶體階層" }, ["ram", "rom"]),
  M("ram", 8, ["tp-memory"], "💾", { en: "Remember three things", pt: "Lembre três coisas", fr: "Mémorise trois choses", hi: "तीन चीज़ें याद रखो", "zh-TW": "記住三件事" }, { en: "Write 3 different non-zero values into a RAM.", pt: "Escreva 3 valores diferentes (não zero) numa RAM.", fr: "Écris 3 valeurs différentes non nulles dans une RAM.", hi: "RAM में 3 अलग-अलग नॉन-ज़ीरो मान लिखो।", "zh-TW": "把 3 個不同的非零值寫進 RAM。" }),
  C("pipebeta", 9, ["tp-beta", "tp-perf"], "🚰", { en: "Pipelining", pt: "Pipeline", fr: "Pipeline", hi: "पाइपलाइनिंग", "zh-TW": "管線化" }),
  C("vm", 9, ["tp-memory"], "🗺️", { en: "Virtual memory", pt: "Memória virtual", fr: "Mémoire virtuelle", hi: "वर्चुअल मेमोरी", "zh-TW": "虛擬記憶體" }),
  C("os", 9, ["tp-vm", "tp-stacks"], "🖥️", { en: "Operating systems", pt: "Sistemas operacionais", fr: "Systèmes d’exploitation", hi: "ऑपरेटिंग सिस्टम", "zh-TW": "作業系統" }),
  C("io", 9, ["tp-os"], "⌨️", { en: "Devices & interrupts", pt: "Dispositivos e interrupções", fr: "Périphériques et interruptions", hi: "डिवाइस और इंटरप्ट", "zh-TW": "裝置與中斷" }),
  C("sync", 10, ["tp-os"], "🔒", { en: "Concurrency", pt: "Concorrência", fr: "Concurrence", hi: "कॉन्करेंसी", "zh-TW": "並行" }),
  C("comm", 10, ["tp-io"], "🛰️", { en: "Communication", pt: "Comunicação", fr: "Communication", hi: "कम्युनिकेशन", "zh-TW": "通訊" }),
  // Tier 11 — the GPU
  L("checker", 10, ["lv-xor", "tp-comb"], "🏁", { en: "Your first shader", pt: "Seu primeiro shader", fr: "Ton premier shader", hi: "तुम्हारा पहला शेडर", "zh-TW": "你的第一個著色器" }),
  L("blend", 10, ["lv-adder4"], "🎨", { en: "Blend", pt: "Mistura", fr: "Mélange", hi: "मिलाओ", "zh-TW": "混色" }),
  C("parallel", 11, ["tp-sync", "tp-pipebeta", "lv-checker"], "🚀", { en: "Parallel processing", pt: "Processamento paralelo", fr: "Traitement parallèle", hi: "पैरेलल प्रोसेसिंग", "zh-TW": "平行處理" }, ["screen"]),
  M("pixels", 11, ["tp-parallel"], "🖼️", { en: "First pixels", pt: "Primeiros pixels", fr: "Premiers pixels", hi: "पहले पिक्सेल", "zh-TW": "第一批像素" }, { en: "Paint at least 16 pixels on a Screen.", pt: "Pinte pelo menos 16 pixels numa Tela.", fr: "Peins au moins 16 pixels sur un Écran.", hi: "Screen पर कम से कम 16 पिक्सेल रंगो।", "zh-TW": "在 Screen 上畫出至少 16 個像素。" }),
  M("gpu", 12, ["ms-pixels", "lv-blend", "ms-count", "o-frame"], "🏆", { en: "Your own GPU", pt: "Sua própria GPU", fr: "Ton propre GPU", hi: "तुम्हारा अपना GPU", "zh-TW": "你自己的 GPU" }, { en: "Fill a whole 16×16 screen with a pattern of 3+ colours, drawn by your own scanner and shader.", pt: "Preencha uma tela 16×16 inteira com um padrão de 3+ cores, desenhado pelo seu varredor e shader.", fr: "Remplis tout un écran 16×16 d’un motif de 3+ couleurs, dessiné par ton balayeur et ton shader.", hi: "पूरी 16×16 स्क्रीन को 3+ रंगों के पैटर्न से भरो, जो तुम्हारे अपने स्कैनर और शेडर ने बनाया हो।", "zh-TW": "用你自己的掃描器和著色器，把整個 16×16 螢幕填滿 3 種以上顏色的圖案。" }),
  // Hub orders — the factory loop. Each one wants many deliveries of a function you've learned to build.
  O("copy", ["lv-wire"], "📦", { en: "Hub: pass it on", pt: "Hub: passe adiante", fr: "Hub : fais passer", hi: "हब: आगे बढ़ाओ", "zh-TW": "中樞：傳下去" }),
  O("invert", ["lv-not", "o-copy"], "📦", { en: "Hub: opposites", pt: "Hub: opostos", fr: "Hub : contraires", hi: "हब: उलटे", "zh-TW": "中樞：相反" }),
  O("and", ["lv-and", "o-invert"], "📦", { en: "Hub: both", pt: "Hub: ambos", fr: "Hub : les deux", hi: "हब: दोनों", "zh-TW": "中樞：兩個都要" }),
  O("or", ["lv-or", "o-and"], "📦", { en: "Hub: either", pt: "Hub: qualquer um", fr: "Hub : l’un ou l’autre", hi: "हब: कोई एक", "zh-TW": "中樞：任一個" }),
  O("xor", ["lv-xor", "o-or"], "📦", { en: "Hub: different", pt: "Hub: diferentes", fr: "Hub : différents", hi: "हब: अलग", "zh-TW": "中樞：不同" }),
  O("mux", ["lv-mux", "o-xor"], "📦", { en: "Hub: switchboard", pt: "Hub: central", fr: "Hub : standard", hi: "हब: स्विचबोर्ड", "zh-TW": "中樞：總機" }),
  O("half", ["lv-half", "o-xor"], "📦", { en: "Hub: two-bit sums", pt: "Hub: somas de 2 bits", fr: "Hub : sommes 2 bits", hi: "हब: दो-बिट जोड़", "zh-TW": "中樞：兩位元相加" }),
  O("full", ["lv-full", "o-half"], "📦", { en: "Hub: carry on", pt: "Hub: vai um", fr: "Hub : avec retenue", hi: "हब: कैरी आगे", "zh-TW": "中樞：進位" }),
  O("add4", ["lv-adder4", "o-full"], "📦", { en: "Hub: nibble adder", pt: "Hub: somador de nibble", fr: "Hub : additionneur 4 bits", hi: "हब: निबल ऐडर", "zh-TW": "中樞：半位元組加法器" }),
  O("max", ["o-add4", "lv-mux"], "📦", { en: "Hub: the bigger one", pt: "Hub: o maior", fr: "Hub : le plus grand", hi: "हब: बड़ा वाला", "zh-TW": "中樞：比較大的" }),
  O("blend", ["lv-blend", "o-add4"], "📦", { en: "Hub: colour mixer", pt: "Hub: misturador", fr: "Hub : mélangeur", hi: "हब: रंग मिक्सर", "zh-TW": "中樞：混色器" }),
  O("acc", ["lv-counter", "o-add4"], "📦", { en: "Hub: running total", pt: "Hub: total acumulado", fr: "Hub : total cumulé", hi: "हब: चालू जोड़", "zh-TW": "中樞：累加總和" }),
  O("detect", ["tp-fsm", "o-acc"], "📦", { en: "Hub: pattern spotter", pt: "Hub: detector de padrão", fr: "Hub : détecteur de motif", hi: "हब: पैटर्न पहचानो", "zh-TW": "中樞：圖樣偵測器" }),
  O("seg", ["tp-memory", "o-max"], "📦", { en: "Hub: display driver", pt: "Hub: driver de display", fr: "Hub : pilote d’afficheur", hi: "हब: डिस्प्ले ड्राइवर", "zh-TW": "中樞：顯示器驅動" }),
  O("alu", ["lv-alu", "o-add4"], "📦", { en: "Hub: calculator core", pt: "Hub: núcleo da calculadora", fr: "Hub : cœur de calculatrice", hi: "हब: कैलकुलेटर का दिल", "zh-TW": "中樞：計算機核心" }),
  O("pc", ["o-acc", "lv-mux"], "👉", { en: "Hub: program counter", pt: "Hub: contador de programa", fr: "Hub : compteur de programme", hi: "हब: प्रोग्राम काउंटर", "zh-TW": "中樞：程式計數器" }),
  O("cpu", ["o-pc", "o-alu"], "🧠", { en: "Hub: run a program", pt: "Hub: rode um programa", fr: "Hub : exécute un programme", hi: "हब: प्रोग्राम चलाओ", "zh-TW": "中樞：執行程式" }),
  O("frame", ["lv-checker", "o-alu", "o-cpu"], "🖼️", { en: "Hub: render a frame", pt: "Hub: renderize um quadro", fr: "Hub : rends une image", hi: "हब: एक फ़्रेम रेंडर करो", "zh-TW": "中樞：算繪一幀畫面" }),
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
  const order: Record<NodeKind, number> = { order: 0, milestone: 1, level: 2, topic: 3 };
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
