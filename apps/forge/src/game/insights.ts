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
  "order:copy": { topic: "digital", text: { en: "A wire carries information without changing it. Every computer starts here.", pt: "Um fio carrega informação sem mudá-la. Todo computador começa aqui." } },
  "order:invert": { topic: "cmos", text: { en: "You made NOT out of NAND. NAND is universal: every chip on Earth could be built from it alone.", pt: "Você fez NOT com NAND. NAND é universal: todo chip do mundo poderia ser feito só com ela." } },
  "order:and": { topic: "cmos", text: { en: "AND is just NAND plus NOT. In real transistors the inverting gate is the cheap one.", pt: "AND é só NAND mais NOT. Em transistores de verdade, a porta inversora é a barata." } },
  "order:or": { topic: "comb", text: { en: "That's De Morgan's law: A OR B = NOT(NOT A AND NOT B). You've been doing algebra with wires.", pt: "Essa é a lei de De Morgan: A OU B = NÃO(NÃO A E NÃO B). Você fez álgebra com fios." } },
  "order:xor": { topic: "comb", text: { en: "XOR answers 'are these different?'. It's half of addition — and the heart of parity checks and encryption.", pt: "XOR responde 'são diferentes?'. É metade da soma — e o coração de paridade e criptografia." } },
  "order:mux": { topic: "comb", text: { en: "A multiplexer picks one input. Feed it a truth table and it becomes any function — that's how FPGAs work.", pt: "Um multiplexador escolhe uma entrada. Dê a ele uma tabela verdade e ele vira qualquer função — é assim que FPGAs funcionam." } },
  "order:half": { topic: "comb", text: { en: "Sum = XOR, carry = AND. You just started building arithmetic out of logic.", pt: "Soma = XOR, vai-um = AND. Você começou a construir aritmética a partir de lógica." } },
  "order:full": { topic: "comb", text: { en: "A full adder adds three bits. Chain them and you can add numbers of any size.", pt: "Um somador completo soma três bits. Encadeie-os e você soma números de qualquer tamanho." } },
  "order:add4": { topic: "perf", text: { en: "Adders in a row form a ripple-carry adder: the carry crawls from bit to bit. That crawl is your critical path.", pt: "Somadores em fila formam um somador ripple-carry: o vai-um anda de bit em bit. Essa caminhada é seu caminho crítico." } },
  "order:max": { topic: "comb", text: { en: "Compare, then choose. That pair is the building block of every sorting network.", pt: "Comparar e escolher. Essa dupla é a base de toda rede de ordenação." } },
  "order:blend": { topic: "info", text: { en: "Dividing by two cost you nothing — you just shifted the wires. Hardware loves powers of two.", pt: "Dividir por dois não custou nada — você só deslocou os fios. Hardware adora potências de dois." } },
  "order:acc": { topic: "seq", text: { en: "A register that keeps adding to itself is an accumulator — the beating heart of every loop a CPU runs.", pt: "Um registrador que soma a si mesmo é um acumulador — o coração de todo laço que uma CPU roda." } },
  "order:detect": { topic: "fsm", text: { en: "Memory plus logic that reacts to history is a finite-state machine. Network cards, keyboards and CPUs are full of them.", pt: "Memória mais lógica que reage ao histórico é uma máquina de estados finitos. Placas de rede, teclados e CPUs estão cheios delas." } },
  "order:seg": { topic: "memory", text: { en: "A ROM is a lookup table: any function, stored as data. Logic and memory are two views of the same idea.", pt: "Uma ROM é uma tabela de consulta: qualquer função, guardada como dados. Lógica e memória são duas visões da mesma ideia." } },
  "order:alu": { topic: "isa", text: { en: "Compute every answer, then let a mux choose: that's an ALU, the core of a CPU. An instruction is just the select lines.", pt: "Calcule todas as respostas e deixe um mux escolher: isso é uma ULA, o núcleo de uma CPU. Uma instrução são só as linhas de seleção." } },
  "order:pc": { topic: "beta", text: { en: "A register that counts up, unless told to jump: that's the program counter. It's how a computer knows which instruction comes next.", pt: "Um registrador que conta, a não ser que mandem pular: esse é o contador de programa. É assim que o computador sabe qual instrução vem depois.", fr: "Un registre qui compte, sauf si on lui dit de sauter : c’est le compteur de programme. C’est ainsi que l’ordinateur sait quelle instruction vient ensuite." } },
  "order:cpu": { topic: "beta", text: { en: "Fetch, decode, execute — forever. You built a real CPU: the hub is its memory, and every tick it runs one instruction of a program it has never seen.", pt: "Buscar, decodificar, executar — para sempre. Você construiu uma CPU de verdade: o hub é a memória, e a cada tique ela roda uma instrução de um programa que nunca viu.", fr: "Chercher, décoder, exécuter — sans fin. Tu as construit un vrai processeur : le hub est sa mémoire, et à chaque tic il exécute une instruction d’un programme qu’il n’a jamais vu." } },
  "order:frame": { topic: "parallel", text: { en: "The same tiny program on every pixel, many lanes at once. That is exactly how a GPU works — and you built one.", pt: "O mesmo programinha em cada pixel, várias pistas ao mesmo tempo. É exatamente assim que uma GPU funciona — e você construiu uma." } },
  "mech:replicate": { topic: "parallel", text: { en: "One design, copied into many lanes: that's parallelism. It's the whole reason GPUs are fast.", pt: "Um projeto, copiado em várias pistas: isso é paralelismo. É o motivo de GPUs serem rápidas." } },
  "mech:pipeline": { topic: "perf", text: { en: "Registers in the middle let a new item start before the last one finishes. That's pipelining — every modern processor does it.", pt: "Registradores no meio deixam um item novo começar antes do anterior terminar. Isso é pipeline — todo processador moderno faz isso." } },
  "mech:package": { topic: "beta", text: { en: "You wrapped parts into a chip and reused it. That's abstraction: real chips are layers upon layers of exactly this.", pt: "Você embrulhou peças num chip e o reutilizou. Isso é abstração: chips reais são camadas e camadas exatamente disso." } },
  "mech:lines": { topic: "perf", text: { en: "A finished order becomes a production line that keeps working while you build the next thing. Spend what it makes on upgrades in 🏭 Factory.", pt: "Um pedido pronto vira uma linha de produção que continua trabalhando enquanto você constrói a próxima coisa. Gaste o que ela produz em melhorias na 🏭 Fábrica.", fr: "Une commande finie devient une ligne de production qui continue de tourner pendant que tu construis la suite. Dépense ce qu’elle produit en améliorations dans 🏭 Usine." } },
  "mech:rush": { topic: "perf", text: { en: "Latency is how long one item takes; throughput is how many per second. More lanes or a shorter critical path raise throughput.", pt: "Latência é quanto um item demora; vazão é quantos por segundo. Mais pistas ou um caminho crítico menor aumentam a vazão." } },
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
