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
};

export const LEVELS: Level[] = [
  {
    id: "wire",
    chapter: 0,
    title: { en: "Make the light turn on", pt: "Acenda a luz" },
    story: {
      en: "Every computer starts with a wire. Connect switch A to light Y, then flip A.",
      pt: "Todo computador começa com um fio. Ligue a chave A à luz Y e depois alterne A.",
    },
    hint: { en: "Drag from the dot on A's right side to the dot on Y.", pt: "Arraste do ponto à direita de A até o ponto de Y." },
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
    title: { en: "NOT from NAND", pt: "NOT a partir de NAND" },
    story: {
      en: "You get one kind of gate: NAND. It's 0 only when both inputs are 1. Build an inverter: Y should be the opposite of A.",
      pt: "Você só tem um tipo de porta: NAND. Ela é 0 só quando as duas entradas são 1. Construa um inversor: Y deve ser o oposto de A.",
    },
    hint: { en: "What does NAND do when both of its inputs are the same?", pt: "O que a NAND faz quando as duas entradas são iguais?" },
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
    title: { en: "AND", pt: "AND" },
    story: { en: "Y is 1 only when A and B are both 1.", pt: "Y é 1 só quando A e B são ambos 1." },
    hint: { en: "AND is just NAND, inverted. Your NOT chip is in the parts panel.", pt: "AND é só NAND invertida. Seu chip NOT está no painel de peças." },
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
    title: { en: "OR", pt: "OR" },
    story: { en: "Y is 1 when A or B (or both) is 1.", pt: "Y é 1 quando A ou B (ou ambos) é 1." },
    hint: {
      en: "De Morgan: A OR B = NOT( NOT A AND NOT B ). And NAND is already NOT-AND…",
      pt: "De Morgan: A OU B = NÃO( NÃO A E NÃO B ). E NAND já é NÃO-E…",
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
    title: { en: "XOR", pt: "XOR" },
    story: {
      en: "Exclusive OR: Y is 1 when A and B are different. It's the heart of addition.",
      pt: "OU exclusivo: Y é 1 quando A e B são diferentes. É o coração da soma.",
    },
    hint: { en: "Try (A OR B) AND NOT (A AND B). Can you do it in 4 NANDs?", pt: "Tente (A OU B) E NÃO (A E B). Consegue com 4 NANDs?" },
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
    title: { en: "The chooser", pt: "O seletor" },
    story: {
      en: "A multiplexer passes A when S is 0 and B when S is 1. CPUs are made of thousands of these.",
      pt: "Um multiplexador passa A quando S é 0 e B quando S é 1. CPUs são feitas de milhares deles.",
    },
    hint: { en: "(A AND NOT S) OR (B AND S)", pt: "(A E NÃO S) OU (B E S)" },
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
    title: { en: "Half adder", pt: "Meio somador" },
    story: {
      en: "Add two bits. S is the sum bit, C is the carry: 1 + 1 = 10 in binary.",
      pt: "Some dois bits. S é o bit de soma, C é o vai-um: 1 + 1 = 10 em binário.",
    },
    hint: { en: "Look at the truth table: S is XOR, C is AND.", pt: "Olhe a tabela verdade: S é XOR, C é AND." },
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
    title: { en: "Full adder", pt: "Somador completo" },
    story: {
      en: "Add three bits: A, B, and a carry coming in from the column to the right.",
      pt: "Some três bits: A, B e o vai-um que vem da coluna à direita.",
    },
    hint: { en: "Two half adders and an OR.", pt: "Dois meio somadores e um OR." },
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
    title: { en: "4-bit adder", pt: "Somador de 4 bits" },
    story: {
      en: "Chain four full adders so the carry ripples from bit 0 to bit 3. Use splitters to break the numbers into bits and a merger to put the sum back together.",
      pt: "Encadeie quatro somadores completos para o vai-um propagar do bit 0 ao bit 3. Use divisores para separar os números em bits e uma junção para remontar a soma.",
    },
    hint: { en: "Bit 0's carry-in can be a constant 0.", pt: "O vai-um de entrada do bit 0 pode ser uma constante 0." },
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
    title: { en: "Remember", pt: "Lembre" },
    story: {
      en: "Build a set/reset latch. S=1 turns Q on, R=1 turns it off, and when both are 0, Q remembers. This is how a computer holds a bit: a loop that feeds itself.",
      pt: "Construa um latch set/reset. S=1 liga Q, R=1 desliga, e quando ambos são 0, Q lembra. É assim que um computador guarda um bit: um laço que se realimenta.",
    },
    hint: { en: "Two NANDs, each feeding the other. Invert S and R first.", pt: "Duas NANDs, uma alimentando a outra. Inverta S e R antes." },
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
    title: { en: "Data latch", pt: "Latch de dados" },
    story: {
      en: "While E (enable) is 1, Q follows D. When E drops to 0, Q freezes on the last value.",
      pt: "Enquanto E (habilita) é 1, Q segue D. Quando E cai para 0, Q congela no último valor.",
    },
    hint: { en: "Feed your SR latch with S = D AND E, R = NOT D AND E.", pt: "Alimente seu latch SR com S = D E E, R = NÃO D E E." },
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
    title: { en: "Flip-flop", pt: "Flip-flop" },
    story: {
      en: "Q should only change at the instant CLK goes from 0 to 1. Two latches, back to back: a master and a slave.",
      pt: "Q só deve mudar no instante em que CLK vai de 0 para 1. Dois latches em sequência: um mestre e um escravo.",
    },
    hint: { en: "Master latch enabled by NOT CLK, slave latch enabled by CLK.", pt: "Latch mestre habilitado por NÃO CLK, escravo habilitado por CLK." },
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
    title: { en: "Count to three", pt: "Conte até três" },
    story: {
      en: "Your first state machine: a 2-bit counter. Every rising edge of CLK adds one: 00 → 01 → 10 → 11 → 00.",
      pt: "Sua primeira máquina de estados: um contador de 2 bits. Cada borda de subida de CLK soma um: 00 → 01 → 10 → 11 → 00.",
    },
    hint: {
      en: "Q0 flips every clock (D0 = NOT Q0). Q1 flips when Q0 is 1 (D1 = Q1 XOR Q0). Use R to reset with AND gates.",
      pt: "Q0 inverte a cada clock (D0 = NÃO Q0). Q1 inverte quando Q0 é 1 (D1 = Q1 XOR Q0). Use R para zerar com portas AND.",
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
    title: { en: "Your first shader", pt: "Seu primeiro shader" },
    story: {
      en: "A GPU runs a tiny program — a shader — for every pixel. Given a pixel's X and Y, output C=1 for the white squares of a checkerboard with 4×4-pixel squares.",
      pt: "Uma GPU roda um pequeno programa — um shader — para cada pixel. Dado X e Y de um pixel, saia C=1 nos quadrados brancos de um tabuleiro com quadrados de 4×4 pixels.",
    },
    hint: { en: "Bit 2 of X tells you which column of squares you're in. Same for Y.", pt: "O bit 2 de X diz em qual coluna de quadrados você está. O mesmo para Y." },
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
    title: { en: "Blend", pt: "Mistura" },
    story: {
      en: "Shaders mix colours all the time. Output the average of A and B: (A + B) ÷ 2. Dividing by two in hardware costs nothing — it's just wiring every bit one place to the right.",
      pt: "Shaders misturam cores o tempo todo. Saia a média de A e B: (A + B) ÷ 2. Dividir por dois em hardware é de graça — é só ligar cada bit uma posição à direita.",
    },
    hint: {
      en: "Add with an Adder, split the 4-bit sum, then merge bits 1–3 plus the carry into the result.",
      pt: "Some com um Somador, divida a soma de 4 bits e junte os bits 1–3 mais o vai-um no resultado.",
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
    title: { en: "The ALU", pt: "A ULA" },
    story: {
      en: "Every core in a GPU has an Arithmetic Logic Unit. OP picks the operation: 0 = A+B, 1 = A AND B, 2 = A OR B, 3 = A XOR B.",
      pt: "Cada núcleo de uma GPU tem uma Unidade Lógica e Aritmética. OP escolhe a operação: 0 = A+B, 1 = A E B, 2 = A OU B, 3 = A XOU B.",
    },
    hint: {
      en: "Compute all four answers in parallel (set the gates to 4 bits), then let a 4-input multiplexer pick one.",
      pt: "Calcule as quatro respostas em paralelo (portas com 4 bits) e deixe um multiplexador de 4 entradas escolher.",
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
