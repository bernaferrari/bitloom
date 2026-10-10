import type { Level, SeqStep } from "./levels";
import { CPU_LEVELS } from "./cpuLevels";

/**
 * Campaign levels for chapters 2–5 added after the first 23 (see docs/campaign.md).
 * levels.ts puts them in play order. Sequential specs come from a small model of the machine,
 * so the expected outputs can't drift from the story.
 *
 * Every clocked step changes inputs only while the clock is low, and the rising edge is a step
 * of its own: a correct circuit never sees data and clock change in the same instant.
 */

const b = (x: boolean) => (x ? 1 : 0);
type Ins = Record<string, number>;

/** Moore machine: outputs depend on the state only. Checked after every edge and while inputs change. */
function moore<S>(init: S, ticks: Ins[], next: (s: S, i: Ins) => S, out: (s: S) => Ins, clk = "CLK", from = 0): SeqStep[] {
  const steps: SeqStep[] = [];
  const cur: Ins = {};
  let s = init;
  ticks.forEach((set, i) => {
    Object.assign(cur, set);
    steps.push({ set: { [clk]: 0, ...set }, ...(i > from ? { expect: out(s) } : {}) });
    s = next(s, { ...cur });
    steps.push({ set: { [clk]: 1 }, ...(i >= from ? { expect: out(s) } : {}) });
  });
  return steps;
}

/** Mealy machine: outputs depend on the state and the inputs right now, checked before each edge (and after it, if `high`). */
function mealy<S>(init: S, ticks: Ins[], next: (s: S, i: Ins) => S, out: (s: S, i: Ins) => Ins, high = false, clk = "CLK"): SeqStep[] {
  const steps: SeqStep[] = [];
  const cur: Ins = {};
  let s = init;
  for (const set of ticks) {
    Object.assign(cur, set);
    steps.push({ set: { [clk]: 0, ...set }, expect: out(s, { ...cur }) });
    s = next(s, { ...cur });
    steps.push({ set: { [clk]: 1 }, ...(high ? { expect: out(s, { ...cur }) } : {}) });
  }
  return steps;
}

const signed4 = (x: number) => (x & 8 ? x - 16 : x);
const pop = (x: number) => [0, 1, 2, 3].reduce((n, i) => n + ((x >> i) & 1), 0);

const NAND_ONLY = ["nand"];
const BUS = ["nand", "split", "merge", "const"];
const SEQ = ["dff", "nand"];

export const CAMPAIGN_LEVELS: Record<string, Omit<Level, "id">> = {
  /* ---------------- Chapter 2 — Logic from NAND ---------------- */
  and3: {
    chapter: 1,
    title: { en: "Three keys", pt: "Três chaves" },
    story: {
      en: "A vault opens only when all three keys A, B and C are turned. Your AND chip has just two inputs, so chain them.",
      pt: "Um cofre só abre quando as três chaves A, B e C estão viradas. Seu chip AND só tem duas entradas, então encadeie-os.",
    },
    inputs: [{ label: "A" }, { label: "B" }, { label: "C" }],
    outputs: [{ label: "Y" }],
    allowed: NAND_ONLY,
    chips: ["not", "and"],
    fn: ([a, c, d]) => [a! & c! & d!],
    par: 4,
    unlock: { name: "AND3", glyph: "AND3", color: "#10b981" },
  },
  nor: {
    chapter: 1,
    title: { en: "NOR", pt: "NOR" },
    story: {
      en: "NOR is OR, flipped: Y is 1 only when A and B are both 0. Build it from what you already have.",
      pt: "NOR é o OR invertido: Y é 1 só quando A e B são ambos 0. Construa com o que você já tem.",
    },
    inputs: [{ label: "A" }, { label: "B" }],
    outputs: [{ label: "Y" }],
    allowed: NAND_ONLY,
    chips: ["not", "and", "or"],
    fn: ([a, c]) => [b(!a && !c)],
    par: 4,
    unlock: { name: "NOR", glyph: "NOR", color: "#e879f9" },
  },
  mirror: {
    chapter: 1,
    title: { en: "Mirror world", pt: "Mundo espelhado" },
    story: {
      en: "This time you only get NOR gates, no NANDs. Build AND anyway: Y is 1 only when A and B are both 1.",
      pt: "Desta vez você só tem portas NOR, nenhuma NAND. Construa um AND mesmo assim: Y é 1 só quando A e B são ambos 1.",
    },
    inputs: [{ label: "A" }, { label: "B" }],
    outputs: [{ label: "Y" }],
    allowed: ["nor"],
    chips: [],
    fn: ([a, c]) => [a! & c!],
    par: 3,
  },
  xnor: {
    chapter: 1,
    title: { en: "Same?", pt: "Iguais?" },
    story: {
      en: "Y is 1 when A and B match: both 0 or both 1. It's an equality test for one bit.",
      pt: "Y é 1 quando A e B combinam: os dois 0 ou os dois 1. É um teste de igualdade de um bit.",
    },
    inputs: [{ label: "A" }, { label: "B" }],
    outputs: [{ label: "Y" }],
    allowed: NAND_ONLY,
    chips: ["not", "and", "or", "xor"],
    fn: ([a, c]) => [b(a === c)],
    par: 5,
    unlock: { name: "XNOR", glyph: "XNOR", color: "#facc15" },
  },
  parity: {
    chapter: 1,
    title: { en: "Odd one out", pt: "Ímpar ou par" },
    story: {
      en: "X is four wires bundled into one bus. Light P when an odd number of them are 1. A splitter gets you the single wires.",
      pt: "X são quatro fios juntos num barramento. Acenda P quando um número ímpar deles for 1. Um divisor dá acesso a cada fio.",
    },
    inputs: [{ label: "X", bits: 4 }],
    outputs: [{ label: "P" }],
    allowed: ["nand", "split"],
    chips: ["not", "and", "or", "xor", "xnor"],
    fn: ([x]) => [pop(x!) & 1],
    par: 12,
    unlock: { name: "Parity 4", glyph: "PAR", color: "#a3e635" },
  },
  majority: {
    chapter: 1,
    title: { en: "Majority vote", pt: "Voto da maioria" },
    story: {
      en: "Three judges vote with A, B and C. Y is 1 when at least two of them say yes.",
      pt: "Três juízes votam com A, B e C. Y é 1 quando pelo menos dois dizem sim.",
    },
    inputs: [{ label: "A" }, { label: "B" }, { label: "C" }],
    outputs: [{ label: "Y" }],
    allowed: NAND_ONLY,
    chips: ["not", "and", "or", "and3"],
    fn: ([a, c, d]) => [b(a! + c! + d! >= 2)],
    par: 6,
    unlock: { name: "Majority", glyph: "MAJ", color: "#f97316" },
  },
  sop: {
    chapter: 1,
    title: { en: "Any table at all", pt: "Qualquer tabela" },
    story: {
      en: "No story this time, just a truth table. Open the table, find the rows where Y is 1, and build exactly those.",
      pt: "Sem história desta vez, só uma tabela verdade. Abra a tabela, ache as linhas em que Y é 1 e construa exatamente essas.",
    },
    inputs: [{ label: "A" }, { label: "B" }, { label: "C" }],
    outputs: [{ label: "Y" }],
    allowed: NAND_ONLY,
    chips: ["not", "and", "or", "and3", "nor"],
    fn: ([a, c, d]) => [b((!a && !!d) || (!!c && !d))],
    par: 5,
  },
  mux4: {
    chapter: 1,
    title: { en: "Wide chooser", pt: "Seletor largo" },
    story: {
      en: "Choose a whole number at once: Y is A when S is 0 and B when S is 1. A, B and Y are 4-bit buses.",
      pt: "Escolha um número inteiro de uma vez: Y é A quando S é 0 e B quando S é 1. A, B e Y são barramentos de 4 bits.",
    },
    inputs: [{ label: "A", bits: 4 }, { label: "B", bits: 4 }, { label: "S" }],
    outputs: [{ label: "Y", bits: 4 }],
    allowed: ["nand", "split", "merge"],
    chips: ["not", "mux"],
    fn: ([a, c, s]) => [s ? c! : a!],
    par: 13,
    unlock: { name: "MUX 4", glyph: "MUX4", color: "#8b5cf6" },
  },
  demux: {
    chapter: 1,
    title: { en: "Send it one way", pt: "Mande para um lado" },
    story: {
      en: "The chooser in reverse. D goes out on Y0 when S is 0, and on Y1 when S is 1. The other output stays 0.",
      pt: "O seletor ao contrário. D sai em Y0 quando S é 0 e em Y1 quando S é 1. A outra saída fica em 0.",
    },
    inputs: [{ label: "D" }, { label: "S" }],
    outputs: [{ label: "Y0" }, { label: "Y1" }],
    allowed: NAND_ONLY,
    chips: ["not", "and", "anotb"],
    fn: ([d, s]) => [s ? 0 : d!, s ? d! : 0],
    par: 5,
    unlock: { name: "DEMUX", glyph: "DMX", color: "#d8b4fe" },
  },
  encoder: {
    chapter: 1,
    title: { en: "Highest floor", pt: "Andar mais alto" },
    story: {
      en: "Four lift buttons, I0 to I3. Output the number of the highest one pressed as two bits, Y1 Y0 (0 if none).",
      pt: "Quatro botões de elevador, I0 a I3. Saia o número do mais alto apertado em dois bits, Y1 Y0 (0 se nenhum).",
    },
    inputs: [{ label: "I3" }, { label: "I2" }, { label: "I1" }, { label: "I0" }],
    outputs: [{ label: "Y1" }, { label: "Y0" }],
    allowed: NAND_ONLY,
    chips: ["not", "and", "or", "anotb"],
    fn: ([i3, i2, i1]) => {
      const n = i3 ? 3 : i2 ? 2 : i1 ? 1 : 0;
      return [n >> 1, n & 1];
    },
    par: 5,
    unlock: { name: "Encoder", glyph: "ENC", color: "#a855f7" },
  },

  /* ---------------- Chapter 3 — Arithmetic ---------------- */
  inc4: {
    chapter: 2,
    title: { en: "Plus one", pt: "Mais um" },
    story: {
      en: "Output X + 1. When 15 + 1 rolls over to 0, light the carry C. You don't need full adders for this.",
      pt: "Saia X + 1. Quando 15 + 1 volta a 0, acenda o vai-um C. Você não precisa de somadores completos para isso.",
    },
    inputs: [{ label: "X", bits: 4 }],
    outputs: [{ label: "Y", bits: 4 }, { label: "C" }],
    allowed: BUS,
    chips: ["not", "and", "xor", "half"],
    fn: ([x]) => [(x! + 1) & 15, (x! + 1) >> 4],
    par: 16,
    unlock: { name: "+1", glyph: "INC", color: "#14b8a6" },
  },
  addc4: {
    chapter: 2,
    title: { en: "Carry in", pt: "Vai-um de entrada" },
    story: {
      en: "To build bigger adders, a 4-bit adder must accept the carry from the one before it. Output A + B + Cin.",
      pt: "Para construir somadores maiores, um somador de 4 bits precisa aceitar o vai-um do anterior. Saia A + B + Cin.",
    },
    inputs: [{ label: "A", bits: 4 }, { label: "B", bits: 4 }, { label: "Cin" }],
    outputs: [{ label: "S", bits: 4 }, { label: "Cout" }],
    allowed: BUS,
    chips: ["not", "and", "or", "xor", "half", "full"],
    fn: ([a, c, d]) => [(a! + c! + d!) & 15, (a! + c! + d!) >> 4],
    par: 36,
    unlock: { name: "Adder 4+C", glyph: "ADC", color: "#f97316" },
  },
  adder8: {
    chapter: 2,
    title: { en: "Eight bits", pt: "Oito bits" },
    story: {
      en: "Add two 8-bit numbers with two of your 4-bit adders. The low half's carry feeds the high half.",
      pt: "Some dois números de 8 bits com dois dos seus somadores de 4 bits. O vai-um da metade de baixo alimenta a de cima.",
    },
    inputs: [{ label: "A", bits: 8 }, { label: "B", bits: 8 }],
    outputs: [{ label: "S", bits: 8 }, { label: "C" }],
    allowed: BUS,
    chips: ["full", "adder4", "addc4"],
    fn: ([a, c]) => [(a! + c!) & 255, (a! + c!) >> 8],
    par: 72,
    unlock: { name: "Adder 8", glyph: "ADD8", color: "#ea580c" },
  },
  negate: {
    chapter: 2,
    title: { en: "Flip the sign", pt: "Troque o sinal" },
    story: {
      en: "In two's complement, 15 means −1, 14 means −2, and so on. Output −X: flip every bit, then add one.",
      pt: "Em complemento de dois, 15 quer dizer −1, 14 quer dizer −2, e assim por diante. Saia −X: inverta cada bit e some um.",
    },
    inputs: [{ label: "X", bits: 4 }],
    outputs: [{ label: "Y", bits: 4 }],
    allowed: BUS,
    chips: ["not", "xor", "half", "inc4", "adder4"],
    fn: ([x]) => [(16 - x!) & 15],
    par: 20,
    unlock: { name: "Negate", glyph: "NEG", color: "#f43f5e" },
  },
  sub4: {
    chapter: 2,
    title: { en: "Subtract", pt: "Subtração" },
    story: {
      en: "Output A − B (below 0 it wraps around, so 2 − 3 = 15). No new circuit needed: A − B is A + (−B).",
      pt: "Saia A − B (abaixo de 0 dá a volta, então 2 − 3 = 15). Nada de circuito novo: A − B é A + (−B).",
    },
    inputs: [{ label: "A", bits: 4 }, { label: "B", bits: 4 }],
    outputs: [{ label: "D", bits: 4 }],
    allowed: BUS,
    chips: ["not", "negate", "inc4", "adder4", "addc4"],
    fn: ([a, c]) => [(a! - c!) & 15],
    par: 40,
    unlock: { name: "Subtract", glyph: "SUB", color: "#e11d48" },
  },
  eq4: {
    chapter: 2,
    title: { en: "Equal numbers", pt: "Números iguais" },
    story: {
      en: "Light E when the 4-bit numbers A and B are exactly equal.",
      pt: "Acenda E quando os números de 4 bits A e B forem exatamente iguais.",
    },
    inputs: [{ label: "A", bits: 4 }, { label: "B", bits: 4 }],
    outputs: [{ label: "E" }],
    allowed: ["nand", "split"],
    chips: ["not", "and", "or", "nor", "xor", "xnor", "and3"],
    fn: ([a, c]) => [b(a === c)],
    par: 26,
    unlock: { name: "Equal 4", glyph: "EQ", color: "#06b6d4" },
  },
  lt4: {
    chapter: 2,
    title: { en: "Less than", pt: "Menor que" },
    story: {
      en: "Light L when A is smaller than B (both from 0 to 15). The circuit you just built knows more than it shows.",
      pt: "Acenda L quando A for menor que B (os dois de 0 a 15). O circuito que você acabou de montar sabe mais do que mostra.",
    },
    inputs: [{ label: "A", bits: 4 }, { label: "B", bits: 4 }],
    outputs: [{ label: "L" }],
    allowed: BUS,
    chips: ["not", "negate", "addc4", "sub4"],
    fn: ([a, c]) => [b(a! < c!)],
    par: 41,
    unlock: { name: "Less 4", glyph: "LT", color: "#0891b2" },
  },
  shift1: {
    chapter: 2,
    title: { en: "Slide the bits", pt: "Deslize os bits" },
    story: {
      en: "Shifting left doubles a number and shifting right halves it. When R is 0 output X × 2, when R is 1 output X ÷ 2. Bits that fall off are lost.",
      pt: "Deslocar para a esquerda dobra um número e para a direita divide por dois. Com R = 0 saia X × 2, com R = 1 saia X ÷ 2. Bits que caem fora se perdem.",
    },
    inputs: [{ label: "X", bits: 4 }, { label: "R" }],
    outputs: [{ label: "Y", bits: 4 }],
    allowed: BUS,
    chips: ["not", "mux", "mux4"],
    fn: ([x, r]) => [r ? x! >> 1 : (x! << 1) & 15],
    par: 13,
    unlock: { name: "Shifter", glyph: "SHF", color: "#84cc16" },
  },
  barrel: {
    chapter: 2,
    title: { en: "Barrel shifter", pt: "Deslocador em barril" },
    story: {
      en: "Stretch: shift X left by N places (0 to 3) in one go, filling with zeros. Real CPUs shift any distance in a single step like this.",
      pt: "Desafio: desloque X para a esquerda N casas (0 a 3) de uma vez, preenchendo com zeros. CPUs reais fazem qualquer deslocamento num passo assim.",
    },
    inputs: [{ label: "X", bits: 4 }, { label: "N", bits: 2 }],
    outputs: [{ label: "Y", bits: 4 }],
    allowed: BUS,
    chips: ["mux", "mux4", "shift1"],
    fn: ([x, n]) => [(x! << n!) & 15],
    par: 26,
    unlock: { name: "Barrel", glyph: "BSH", color: "#65a30d" },
  },
  mul2: {
    chapter: 2,
    title: { en: "Times table", pt: "Tabuada" },
    story: {
      en: "Multiply two 2-bit numbers: P = A × B, up to 3 × 3 = 9. It's long multiplication, just like on paper.",
      pt: "Multiplique dois números de 2 bits: P = A × B, até 3 × 3 = 9. É a multiplicação de papel, igualzinha.",
    },
    inputs: [{ label: "A", bits: 2 }, { label: "B", bits: 2 }],
    outputs: [{ label: "P", bits: 4 }],
    allowed: BUS,
    chips: ["not", "and", "xor", "half", "full"],
    fn: ([a, c]) => [a! * c!],
    par: 18,
    unlock: { name: "Multiply 2", glyph: "MUL", color: "#d946ef" },
  },
  flags: {
    chapter: 2,
    title: { en: "Telltale flags", pt: "Bandeiras" },
    story: {
      en: "Add A + B and report on the sum: C is the carry out, Z means the sum is 0, N copies its top bit, and V means overflow: as signed numbers, the answer didn't fit.",
      pt: "Some A + B e conte sobre a soma: C é o vai-um, Z quer dizer soma 0, N copia o bit mais alto, e V quer dizer estouro: com sinal, a resposta não coube.",
    },
    inputs: [{ label: "A", bits: 4 }, { label: "B", bits: 4 }],
    outputs: [{ label: "S", bits: 4 }, { label: "C" }, { label: "Z" }, { label: "N" }, { label: "V" }],
    allowed: BUS,
    chips: ["not", "and", "or", "nor", "xor", "xnor", "adder4", "addc4", "eq4"],
    fn: ([a, c]) => {
      const s = (a! + c!) & 15;
      return [s, (a! + c!) >> 4, b(s === 0), s >> 3, b(signed4(a!) + signed4(c!) !== signed4(s))];
    },
    par: 57,
    unlock: { name: "Adder + flags", glyph: "FLG", color: "#f59e0b" },
  },
  lts4: {
    chapter: 2,
    title: { en: "Signed less than", pt: "Menor com sinal" },
    story: {
      en: "Now A and B are signed: 8 to 15 stand for −8 to −1. Light L when A < B. Careful: 7 − (−8) doesn't fit in 4 bits.",
      pt: "Agora A e B têm sinal: 8 a 15 representam −8 a −1. Acenda L quando A < B. Cuidado: 7 − (−8) não cabe em 4 bits.",
    },
    inputs: [{ label: "A", bits: 4 }, { label: "B", bits: 4 }],
    outputs: [{ label: "L" }],
    allowed: BUS,
    chips: ["not", "xor", "lt4", "sub4", "addc4", "flags"],
    fn: ([a, c]) => [b(signed4(a!) < signed4(c!))],
    par: 43,
    unlock: { name: "Signed less", glyph: "SLT", color: "#0e7490" },
  },

  /* ---------------- Chapter 4 — Memory ---------------- */
  dff2: {
    chapter: 3,
    title: { en: "The flip-flop, packaged", pt: "O flip-flop, empacotado" },
    story: {
      en: "You built a flip-flop from NANDs, so from now on it's a part, and a free one: only logic gates count. Use two so Q shows what D was two ticks ago.",
      pt: "Você construiu um flip-flop com NANDs, então agora ele vira peça, e de graça: só portas lógicas contam. Use dois para Q mostrar o que D era dois tiques atrás.",
    },
    inputs: [{ label: "D" }, { label: "CLK" }],
    outputs: [{ label: "Q" }],
    allowed: ["dff"],
    chips: [],
    steps: moore(
      [0, 0],
      [{ D: 1 }, { D: 0 }, { D: 1 }, { D: 1 }, { D: 0 }, { D: 0 }],
      ([s1], { D }) => [D!, s1!],
      ([, s2]) => ({ Q: s2! }),
    ),
    par: 0,
  },
  shift4: {
    chapter: 3,
    title: { en: "Serial to parallel", pt: "Serial para paralelo" },
    story: {
      en: "Bits arrive on D, one per tick. Keep the last four in Q: at each tick every bit moves up one place and D comes in as bit 0.",
      pt: "Bits chegam em D, um por tique. Guarde os quatro últimos em Q: a cada tique cada bit sobe uma casa e D entra como bit 0.",
    },
    inputs: [{ label: "D" }, { label: "CLK" }],
    outputs: [{ label: "Q", bits: 4 }],
    allowed: ["dff", "merge"],
    chips: [],
    steps: moore(
      0,
      [1, 0, 1, 1, 0, 0, 1, 0].map((D) => ({ D })),
      (q, { D }) => ((q << 1) | D!) & 15,
      (q) => ({ Q: q }),
    ),
    par: 0,
    unlock: { name: "Shift reg", glyph: "SR4", color: "#38bdf8" },
  },
  reg4: {
    chapter: 3,
    title: { en: "A 4-bit register", pt: "Um registrador de 4 bits" },
    story: {
      en: "Four register bits side by side. At each rising edge of CLK, Q takes D if LD is 1; otherwise it keeps its value.",
      pt: "Quatro bits de registrador lado a lado. A cada borda de subida de CLK, Q pega D se LD for 1; senão, guarda o valor.",
    },
    inputs: [{ label: "D", bits: 4 }, { label: "LD" }, { label: "CLK" }],
    outputs: [{ label: "Q", bits: 4 }],
    allowed: ["dff", "nand", "split", "merge"],
    chips: ["not", "mux", "mux4"],
    steps: moore(
      0,
      [{ D: 9, LD: 1 }, { D: 6, LD: 0 }, { LD: 1 }, { D: 15, LD: 0 }, {}, { LD: 1 }, { D: 0 }],
      (q, { D, LD }) => (LD ? D! : q),
      (q) => ({ Q: q }),
    ),
    par: 13,
    unlock: { name: "Register 4", glyph: "REG4", color: "#0284c7" },
  },
  counter4: {
    chapter: 3,
    title: { en: "Counter with a load", pt: "Contador com carga" },
    story: {
      en: "Each tick Q goes up by one. LD = 1 loads D instead, and R = 1 resets Q to 0 (R wins). This is the heart of a program counter.",
      pt: "A cada tique Q sobe um. LD = 1 carrega D no lugar, e R = 1 zera Q (R ganha). É o coração de um contador de programa.",
    },
    inputs: [{ label: "D", bits: 4 }, { label: "LD" }, { label: "R" }, { label: "CLK" }],
    outputs: [{ label: "Q", bits: 4 }],
    allowed: ["dff", "nand", "split", "merge", "const"],
    chips: ["not", "and", "mux4", "inc4", "reg4"],
    steps: moore(
      0,
      [{ R: 1 }, { R: 0 }, {}, {}, { LD: 1, D: 13 }, { LD: 0 }, {}, {}, {}, { R: 1, LD: 1, D: 7 }, { R: 0 }, { LD: 0 }],
      (q, { D, LD, R }) => (R ? 0 : LD ? D! : (q + 1) & 15),
      (q) => ({ Q: q }),
    ),
    par: 38,
    unlock: { name: "Counter 4", glyph: "CNT4", color: "#22d3ee" },
  },
  pick4: {
    chapter: 3,
    title: { en: "Read port", pt: "Porta de leitura" },
    story: {
      en: "Four 4-bit words come in. S (0 to 3) picks the one that comes out on Y. Reading memory works exactly like this.",
      pt: "Chegam quatro palavras de 4 bits. S (0 a 3) escolhe a que sai em Y. Ler a memória funciona exatamente assim.",
    },
    inputs: [{ label: "X0", bits: 4 }, { label: "X1", bits: 4 }, { label: "X2", bits: 4 }, { label: "X3", bits: 4 }, { label: "S", bits: 2 }],
    outputs: [{ label: "Y", bits: 4 }],
    allowed: ["nand", "split", "merge"],
    chips: ["not", "mux", "mux4"],
    fn: ([x0, x1, x2, x3, s]) => [[x0!, x1!, x2!, x3!][s!]!],
    par: 39,
    unlock: { name: "Pick 1 of 4", glyph: "SEL4", color: "#7c3aed" },
  },
  ram4: {
    chapter: 3,
    title: { en: "Four words of memory", pt: "Quatro palavras de memória" },
    story: {
      en: "Build a tiny RAM. Q always shows the word stored at address A. On a rising CLK edge with WE = 1, D is written there.",
      pt: "Construa uma RAM pequenina. Q sempre mostra a palavra guardada no endereço A. Numa borda de subida de CLK com WE = 1, D é escrito ali.",
    },
    inputs: [{ label: "A", bits: 2 }, { label: "D", bits: 4 }, { label: "WE" }, { label: "CLK" }],
    outputs: [{ label: "Q", bits: 4 }],
    allowed: ["dff", "nand", "split", "merge", "const"],
    chips: ["not", "and", "dec2", "mux4", "reg4", "pick4"],
    steps: mealy(
      [0, 0, 0, 0],
      [
        { A: 0, D: 5, WE: 1 },
        { A: 1, D: 9 },
        { A: 2, D: 12 },
        { A: 3, D: 3 },
        { WE: 0, A: 0 },
        { A: 1, D: 7 },
        { WE: 1 },
        { WE: 0, A: 2 },
        { A: 3 },
        { A: 0 },
      ],
      (m, { A, D, WE }) => m.map((v, i) => (WE && i === A ? D! : v)),
      (m, { A }) => ({ Q: m[A!]! }),
      true,
    ),
    par: 109,
    unlock: { name: "RAM 4×4", glyph: "RAM", color: "#4f46e5" },
  },
  regfile: {
    chapter: 3,
    title: { en: "Register file", pt: "Banco de registradores" },
    story: {
      en: "Four registers, two reads and one write at once. A shows register RA and B shows register RB. A tick with WE = 1 writes WD into register WA.",
      pt: "Quatro registradores, duas leituras e uma escrita ao mesmo tempo. A mostra o registrador RA e B mostra o RB. Um tique com WE = 1 escreve WD no registrador WA.",
    },
    inputs: [{ label: "WA", bits: 2 }, { label: "WD", bits: 4 }, { label: "WE" }, { label: "RA", bits: 2 }, { label: "RB", bits: 2 }, { label: "CLK" }],
    outputs: [{ label: "A", bits: 4 }, { label: "B", bits: 4 }],
    allowed: ["dff", "nand", "split", "merge", "const"],
    chips: ["not", "and", "dec2", "mux4", "reg4", "pick4", "ram4"],
    steps: mealy(
      [0, 0, 0, 0],
      [
        { WA: 0, WD: 5, WE: 1, RA: 0, RB: 0 },
        { WA: 1, WD: 9, RB: 1 },
        { WA: 2, WD: 12, RA: 2 },
        { WA: 3, WD: 3, RB: 3 },
        { WE: 0, RA: 0, RB: 1 },
        { RA: 2, RB: 3 },
        { WA: 2, WD: 6, RB: 0 },
        { WE: 1 },
        { WE: 0, RA: 1, RB: 2 },
      ],
      (m, { WA, WD, WE }) => m.map((v, i) => (WE && i === WA ? WD! : v)),
      (m, { RA, RB }) => ({ A: m[RA!]!, B: m[RB!]! }),
      true,
    ),
    par: 148,
    unlock: { name: "Reg file", glyph: "RF", color: "#6366f1" },
  },
  rom: {
    chapter: 3,
    title: { en: "Lookup table", pt: "Tabela de consulta" },
    story: {
      en: "Memory can stand in for logic. Output Y = X × X by typing the eight answers into a ROM.",
      pt: "A memória pode fazer as vezes da lógica. Saia Y = X × X digitando as oito respostas numa ROM.",
    },
    inputs: [{ label: "X", bits: 3 }],
    outputs: [{ label: "Y", bits: 6 }],
    allowed: ["rom"],
    chips: [],
    fn: ([x]) => [x! * x!],
    par: 0,
  },

  /* ---------------- Chapter 5 — State machines ---------------- */
  edge: {
    chapter: 4,
    title: { en: "One press, one pulse", pt: "Um toque, um pulso" },
    story: {
      en: "Holding a button should count once. Light P when B is 1 now but was 0 at the last clock tick.",
      pt: "Segurar um botão deve contar uma vez. Acenda P quando B for 1 agora mas era 0 no último tique do clock.",
    },
    inputs: [{ label: "B" }, { label: "CLK" }],
    outputs: [{ label: "P" }],
    allowed: SEQ,
    chips: ["not", "and", "anotb"],
    steps: mealy(
      0,
      [{ B: 1 }, {}, { B: 0 }, { B: 1 }, { B: 0 }, { B: 1 }, {}],
      (_s, { B }) => B!,
      (s, { B }) => ({ P: b(!!B && !s) }),
      true,
    ),
    par: 2,
    unlock: { name: "Edge", glyph: "EDG", color: "#eab308" },
  },
  detect: {
    chapter: 4,
    title: { en: "Pattern spotter", pt: "Detector de padrão" },
    story: {
      en: "Bits arrive on B, one per tick. Light Y while the last three bits read 1 0 1, with B as the newest.",
      pt: "Bits chegam em B, um por tique. Acenda Y enquanto os três últimos bits forem 1 0 1, com B como o mais novo.",
    },
    inputs: [{ label: "B" }, { label: "CLK" }],
    outputs: [{ label: "Y" }],
    allowed: SEQ,
    chips: ["not", "and", "and3", "anotb", "edge"],
    steps: mealy(
      [0, 0],
      [1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1].map((B) => ({ B })),
      ([s0], { B }) => [B!, s0!],
      ([s0, s1], { B }) => ({ Y: b(!!B && !s0 && !!s1) }),
    ),
    par: 4,
    unlock: { name: "Spot 101", glyph: "101", color: "#f472b6" },
  },
  debounce: {
    chapter: 4,
    title: { en: "Steady hands", pt: "Mãos firmes" },
    story: {
      en: "Real buttons bounce: one press can read 1 0 1 1. Y changes only on a tick, and only once B has read the same value at two ticks in a row.",
      pt: "Botões de verdade trepidam: um toque pode ler 1 0 1 1. Y só muda num tique, e só depois que B leu o mesmo valor em dois tiques seguidos.",
    },
    inputs: [{ label: "B" }, { label: "CLK" }],
    outputs: [{ label: "Y" }],
    allowed: SEQ,
    chips: ["not", "and", "or", "majority"],
    steps: moore(
      { s: 0, y: 0 },
      [1, 0, 1, 1, 1, 0, 1, 0, 0, 0].map((B) => ({ B })),
      ({ s, y }, { B }) => ({ s: B!, y: b(B! + s + y >= 2) }),
      ({ y }) => ({ Y: y }),
    ),
    par: 6,
    unlock: { name: "Debouncer", glyph: "DBN", color: "#a3e635" },
  },
  traffic: {
    chapter: 4,
    title: { en: "Traffic light", pt: "Semáforo" },
    story: {
      en: "After RST, show G (green) for two ticks, A (amber) for one and R (red) for one, then start again. Exactly one light is on.",
      pt: "Depois de RST, mostre G (verde) por dois tiques, A (amarelo) por um e R (vermelho) por um, e recomece. Só uma luz acesa por vez.",
    },
    inputs: [{ label: "RST" }, { label: "CLK" }],
    outputs: [{ label: "G" }, { label: "A" }, { label: "R" }],
    allowed: SEQ,
    chips: ["not", "and", "or", "nor", "xor", "anotb"],
    steps: moore(
      0,
      [{ RST: 1 }, { RST: 0 }, {}, {}, {}, {}, {}, {}, { RST: 1 }, { RST: 0 }, {}],
      (k, { RST }) => (RST ? 0 : (k + 1) % 4),
      (k) => ({ G: b(k < 2), A: b(k === 2), R: b(k === 3) }),
    ),
    par: 13,
    unlock: { name: "Traffic", glyph: "TL", color: "#22c55e" },
  },
  vending: {
    chapter: 4,
    title: { en: "Vending machine", pt: "Máquina de venda" },
    story: {
      en: "A snack costs 15¢. Coins come in on N (5¢) or D (10¢), one per tick. Light V when this coin pays for a snack, and C when it also earns 5¢ change.",
      pt: "Um lanche custa 15¢. Moedas entram por N (5¢) ou D (10¢), uma por tique. Acenda V quando esta moeda paga o lanche, e C quando ela ainda dá 5¢ de troco.",
    },
    inputs: [{ label: "N" }, { label: "D" }, { label: "CLK" }],
    outputs: [{ label: "V" }, { label: "C" }],
    allowed: SEQ,
    chips: ["not", "and", "or", "nor", "xor", "and3", "anotb"],
    steps: mealy(
      0,
      [
        [1, 0], [1, 0], [1, 0], [0, 1], [0, 1], [1, 0], [0, 0], [0, 1], [0, 1], [0, 0], [1, 0], [0, 0], [1, 0],
      ].map(([N, D]) => ({ N: N!, D: D! })),
      (c, { N, D }) => {
        const t = c + 5 * N! + 10 * D!;
        return t >= 15 ? 0 : t;
      },
      (c, { N, D }) => {
        const t = c + 5 * N! + 10 * D!;
        return { V: b(t >= 15), C: b(t === 20) };
      },
    ),
    par: 21,
    unlock: { name: "Vendor", glyph: "VND", color: "#fb7185" },
  },
  lock: {
    chapter: 4,
    title: { en: "Combination lock", pt: "Cadeado de código" },
    story: {
      en: "Press the keys 2, 0, 3, 1 in a row to open it. K is the key, and a rising edge on P presses it. A wrong key sends you back to the start. Once open, U stays on.",
      pt: "Aperte as teclas 2, 0, 3, 1 em sequência para abrir. K é a tecla, e uma borda de subida em P a aperta. Uma tecla errada volta ao começo. Depois de aberto, U fica aceso.",
    },
    inputs: [{ label: "K", bits: 2 }, { label: "P" }],
    outputs: [{ label: "U" }],
    allowed: ["dff", "nand", "split"],
    chips: ["not", "and", "or", "xor", "xnor", "and3", "anotb"],
    steps: moore(
      { q: 0, open: 0 },
      [2, 0, 1, 2, 2, 2, 0, 3, 1, 3].map((K) => ({ K })),
      ({ q, open }, { K }) => {
        const match = K === [2, 0, 3, 1][q];
        return { q: match ? (q + 1) % 4 : 0, open: b(!!open || (match && q === 3)) };
      },
      ({ open }) => ({ U: open }),
      "P",
    ),
    par: 25,
  },

  /* ---------------- Chapter 6 — Your own CPU (cpuLevels.ts) ---------------- */
  ...CPU_LEVELS,
};
