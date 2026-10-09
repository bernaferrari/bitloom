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
  L("wire", 0, [], "💡", { en: "First wire", pt: "Primeiro fio", fr: "Premier fil" }, ["switch", "led", "nand"]),
  // Tier 1
  M("light", 1, ["lv-wire"], "🔆", { en: "Light it up", pt: "Acenda", fr: "Allume" }, { en: "In your workshop, make a light glow.", pt: "No seu ateliê, faça uma luz acender.", fr: "Dans ton atelier, fais briller une lumière." }, ["const", "button"]),
  C("info", 1, ["lv-wire"], "🎲", { en: "Information", pt: "Informação", fr: "Information" }, ["number", "probe"]),
  L("not", 1, ["lv-wire"], "🔄", { en: "NOT from NAND", pt: "NOT com NAND", fr: "NOT avec NAND" }),
  // Tier 2
  C("digital", 2, ["tp-info"], "〰️", { en: "Digital abstraction", pt: "Abstração digital", fr: "Abstraction numérique" }, ["buf"]),
  L("and", 2, ["lv-not"], "∧", { en: "AND", pt: "AND", fr: "AND" }),
  L("or", 2, ["lv-and"], "∨", { en: "OR", pt: "OR", fr: "OR" }),
  C("cmos", 2, ["lv-not", "tp-digital"], "🔬", { en: "CMOS transistors", pt: "Transistores CMOS", fr: "Transistors CMOS" }, ["and", "or", "not", "nor"]),
  // Tier 3
  L("xor", 3, ["lv-or"], "⊕", { en: "XOR", pt: "XOR", fr: "XOR" }, ["xor", "xnor"]),
  L("mux", 3, ["lv-xor"], "🔀", { en: "The chooser", pt: "O seletor", fr: "Le sélecteur" }, ["mux", "demux"]),
  C("comb", 3, ["lv-or", "tp-cmos"], "🧮", { en: "Combinational logic", pt: "Lógica combinacional", fr: "Logique combinatoire" }, ["decoder", "seg7", "split", "merge"]),
  M("digit", 3, ["tp-comb"], "7️⃣", { en: "Show a digit", pt: "Mostre um dígito", fr: "Affiche un chiffre" }, { en: "Light segments of a 7-segment display so it shows the digit 7.", pt: "Acenda segmentos de um display de 7 segmentos para mostrar o dígito 7.", fr: "Allume les segments d’un afficheur 7 segments pour montrer le chiffre 7." }, ["hex"]),
  // Tier 4 — arithmetic
  L("half", 4, ["lv-xor"], "➕", { en: "Half adder", pt: "Meio somador", fr: "Demi-additionneur" }),
  L("full", 4, ["lv-half"], "➕", { en: "Full adder", pt: "Somador completo", fr: "Additionneur complet" }),
  L("adder4", 4, ["lv-full"], "🔢", { en: "4-bit adder", pt: "Somador de 4 bits", fr: "Additionneur 4 bits" }, ["add", "cmp"]),
  M("sum", 4, ["lv-adder4"], "🧾", { en: "A calculator", pt: "Uma calculadora", fr: "Une calculatrice" }, { en: "Make a Display show 12 by adding two numbers with an adder.", pt: "Faça um Display mostrar 12 somando dois números com um somador.", fr: "Fais afficher 12 en additionnant deux nombres avec un additionneur." }),
  // Tier 5 — memory
  C("seq", 5, ["tp-comb"], "🔁", { en: "Sequential logic", pt: "Lógica sequencial", fr: "Logique séquentielle" }),
  L("latch", 5, ["lv-or", "tp-seq"], "📌", { en: "Remember", pt: "Lembre", fr: "Mémoriser" }),
  L("dlatch", 5, ["lv-latch"], "📸", { en: "Data latch", pt: "Latch de dados", fr: "Verrou D" }),
  L("flipflop", 5, ["lv-dlatch"], "⏱️", { en: "Flip-flop", pt: "Flip-flop", fr: "Bascule" }, ["clock", "dff"]),
  M("blink", 5, ["lv-flipflop"], "✨", { en: "Heartbeat", pt: "Batimento", fr: "Battement" }, { en: "Make a light blink on its own (use a clock).", pt: "Faça uma luz piscar sozinha (use um clock).", fr: "Fais clignoter une lumière toute seule (avec une horloge)." }),
  // Tier 6 — machines
  C("fsm", 6, ["lv-flipflop"], "🔐", { en: "State machines", pt: "Máquinas de estados", fr: "Machines à états" }),
  L("counter", 6, ["lv-flipflop", "lv-xor"], "🔢", { en: "Count to three", pt: "Conte até três", fr: "Compter jusqu’à trois" }, ["counter", "reg"]),
  M("count", 6, ["lv-counter", "ms-digit"], "⏲️", { en: "Hex counter", pt: "Contador hex", fr: "Compteur hex" }, { en: "Show every digit 0 → F on a hex display, counting by itself.", pt: "Mostre todos os dígitos 0 → F num display hex, contando sozinho.", fr: "Affiche chaque chiffre 0 → F sur un afficheur hex, tout seul." }),
  C("perf", 6, ["tp-fsm", "lv-adder4"], "⚡", { en: "Performance", pt: "Desempenho", fr: "Performance" }),
  C("tradeoffs", 6, ["tp-perf"], "⚖️", { en: "Design tradeoffs", pt: "Compromissos", fr: "Compromis" }),
  // Tier 7 — the programmable machine
  C("isa", 7, ["tp-fsm", "lv-adder4"], "📜", { en: "Instruction sets", pt: "Conjuntos de instruções", fr: "Jeux d’instructions" }),
  C("asm", 7, ["tp-isa"], "⌨️", { en: "Assembly", pt: "Assembly", fr: "Assembleur" }),
  L("alu", 7, ["lv-mux", "lv-adder4"], "🧠", { en: "The ALU", pt: "A ULA", fr: "L’UAL" }),
  C("models", 7, ["tp-asm"], "🎞️", { en: "Models of computation", pt: "Modelos de computação", fr: "Modèles de calcul" }),
  C("compilers", 8, ["tp-asm"], "🛠️", { en: "Compilers", pt: "Compiladores", fr: "Compilateurs" }),
  C("stacks", 8, ["tp-asm"], "📚", { en: "Procedures & stacks", pt: "Procedimentos e pilhas", fr: "Procédures et piles" }),
  C("beta", 8, ["tp-isa", "lv-alu"], "🏛️", { en: "Build the Beta", pt: "Construa o Beta", fr: "Construis le Beta" }),
  C("memory", 8, ["tp-beta"], "🗄️", { en: "Memory hierarchy", pt: "Hierarquia de memória", fr: "Hiérarchie mémoire" }, ["ram", "rom"]),
  M("ram", 8, ["tp-memory"], "💾", { en: "Remember three things", pt: "Lembre três coisas", fr: "Mémorise trois choses" }, { en: "Write 3 different non-zero values into a RAM.", pt: "Escreva 3 valores diferentes (não zero) numa RAM.", fr: "Écris 3 valeurs différentes non nulles dans une RAM." }),
  C("pipebeta", 9, ["tp-beta", "tp-perf"], "🚰", { en: "Pipelining", pt: "Pipeline", fr: "Pipeline" }),
  C("vm", 9, ["tp-memory"], "🗺️", { en: "Virtual memory", pt: "Memória virtual", fr: "Mémoire virtuelle" }),
  C("os", 9, ["tp-vm", "tp-stacks"], "🖥️", { en: "Operating systems", pt: "Sistemas operacionais", fr: "Systèmes d’exploitation" }),
  C("io", 9, ["tp-os"], "⌨️", { en: "Devices & interrupts", pt: "Dispositivos e interrupções", fr: "Périphériques et interruptions" }),
  C("sync", 10, ["tp-os"], "🔒", { en: "Concurrency", pt: "Concorrência", fr: "Concurrence" }),
  C("comm", 10, ["tp-io"], "🛰️", { en: "Communication", pt: "Comunicação", fr: "Communication" }),
  // Tier 11 — the GPU
  L("checker", 10, ["lv-xor", "tp-comb"], "🏁", { en: "Your first shader", pt: "Seu primeiro shader", fr: "Ton premier shader" }),
  L("blend", 10, ["lv-adder4"], "🎨", { en: "Blend", pt: "Mistura", fr: "Mélange" }),
  C("parallel", 11, ["tp-sync", "tp-pipebeta", "lv-checker"], "🚀", { en: "Parallel processing", pt: "Processamento paralelo", fr: "Traitement parallèle" }, ["screen"]),
  M("pixels", 11, ["tp-parallel"], "🖼️", { en: "First pixels", pt: "Primeiros pixels", fr: "Premiers pixels" }, { en: "Paint at least 16 pixels on a Screen.", pt: "Pinte pelo menos 16 pixels numa Tela.", fr: "Peins au moins 16 pixels sur un Écran." }),
  M("gpu", 12, ["ms-pixels", "lv-blend", "ms-count", "o-frame"], "🏆", { en: "Your own GPU", pt: "Sua própria GPU", fr: "Ton propre GPU" }, { en: "Fill a whole 16×16 screen with a pattern of 3+ colours, drawn by your own scanner and shader.", pt: "Preencha uma tela 16×16 inteira com um padrão de 3+ cores, desenhado pelo seu varredor e shader.", fr: "Remplis tout un écran 16×16 d’un motif de 3+ couleurs, dessiné par ton balayeur et ton shader." }),
  // Hub orders — the factory loop. Each one wants many deliveries of a function you've learned to build.
  O("copy", ["lv-wire"], "📦", { en: "Hub: pass it on", pt: "Hub: passe adiante", fr: "Hub : fais passer" }),
  O("invert", ["lv-not", "o-copy"], "📦", { en: "Hub: opposites", pt: "Hub: opostos", fr: "Hub : contraires" }),
  O("and", ["lv-and", "o-invert"], "📦", { en: "Hub: both", pt: "Hub: ambos", fr: "Hub : les deux" }),
  O("or", ["lv-or", "o-and"], "📦", { en: "Hub: either", pt: "Hub: qualquer um", fr: "Hub : l’un ou l’autre" }),
  O("xor", ["lv-xor", "o-or"], "📦", { en: "Hub: different", pt: "Hub: diferentes", fr: "Hub : différents" }),
  O("mux", ["lv-mux", "o-xor"], "📦", { en: "Hub: switchboard", pt: "Hub: central", fr: "Hub : standard" }),
  O("half", ["lv-half", "o-xor"], "📦", { en: "Hub: two-bit sums", pt: "Hub: somas de 2 bits", fr: "Hub : sommes 2 bits" }),
  O("full", ["lv-full", "o-half"], "📦", { en: "Hub: carry on", pt: "Hub: vai um", fr: "Hub : avec retenue" }),
  O("add4", ["lv-adder4", "o-full"], "📦", { en: "Hub: nibble adder", pt: "Hub: somador de nibble", fr: "Hub : additionneur 4 bits" }),
  O("max", ["o-add4", "lv-mux"], "📦", { en: "Hub: the bigger one", pt: "Hub: o maior", fr: "Hub : le plus grand" }),
  O("blend", ["lv-blend", "o-add4"], "📦", { en: "Hub: colour mixer", pt: "Hub: misturador", fr: "Hub : mélangeur" }),
  O("acc", ["lv-counter", "o-add4"], "📦", { en: "Hub: running total", pt: "Hub: total acumulado", fr: "Hub : total cumulé" }),
  O("detect", ["tp-fsm", "o-acc"], "📦", { en: "Hub: pattern spotter", pt: "Hub: detector de padrão", fr: "Hub : détecteur de motif" }),
  O("seg", ["tp-memory", "o-max"], "📦", { en: "Hub: display driver", pt: "Hub: driver de display", fr: "Hub : pilote d’afficheur" }),
  O("alu", ["lv-alu", "o-add4"], "📦", { en: "Hub: calculator core", pt: "Hub: núcleo da calculadora", fr: "Hub : cœur de calculatrice" }),
  O("pc", ["o-acc", "lv-mux"], "👉", { en: "Hub: program counter", pt: "Hub: contador de programa", fr: "Hub : compteur de programme" }),
  O("cpu", ["o-pc", "o-alu"], "🧠", { en: "Hub: run a program", pt: "Hub: rode um programa", fr: "Hub : exécute un programme" }),
  O("frame", ["lv-checker", "o-alu", "o-cpu"], "🖼️", { en: "Hub: render a frame", pt: "Hub: renderize um quadro", fr: "Hub : rends une image" }),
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
