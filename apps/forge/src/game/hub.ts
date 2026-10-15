import type { Text } from "../i18n";

/**
 * The Hub (Shapez-style). It feeds every lane fresh inputs each hub tick and accepts the
 * outputs your circuit produces. Correct results are "delivered". Orders get bigger and
 * more complex; more lanes unlock as you complete them, so replicating your design (reuse!)
 * is how you scale throughput — exactly the idea behind a GPU.
 */

export interface IO {
  label: string;
  bits: number;
}

export interface Order {
  id: string;
  title: Text;
  /** Short symbol drawn on the hub, e.g. "A ⊕ B". */
  symbol: string;
  inputs: IO[];
  outputs: IO[];
  /** Expected outputs for given inputs (and the item index, for scan-style orders). */
  fn: (ins: number[], k: number) => number[];
  amount: number;
  /** Inputs come from a raster scan instead of random values. */
  scan?: boolean;
  /** Optional throughput challenge. Correct deliveries count at every rate. */
  minRate?: number;
  /**
   * Stateful orders: each lane is a stream with memory. The hub pulses the lane's R input on the
   * first tick (reset), then the expected output comes from stepping this lane's own state.
   */
  stream?: (state: number[], ins: number[]) => [number[], number[]];
  /** Stream orders whose inputs depend on the lane's state, e.g. a CPU fetching ROM[PC]. */
  feed?: (state: number[], session: number) => number[];
  /** Like a Shapez space platform: each lane's build must fit this die (grid cells). */
  die?: { w: number; h: number };
  /** The concept the player has just learned, revealed after the order completes. */
  insight?: Text;
  /** Course topic for "learn more". */
  topic?: string;
}

const b = (x: boolean) => (x ? 1 : 0);
/** Segments a..g as bits 6..0 for hex digits 0–F. */
export const SEG = [
  0x7e, 0x30, 0x6d, 0x79, 0x33, 0x5b, 0x5f, 0x70, 0x7f, 0x7b, 0x77, 0x1f, 0x4e, 0x3d, 0x4f, 0x47,
];

export const ORDERS: Order[] = [
  {
    id: "copy",
    symbol: "A",
    title: {
      en: "Pass it on",
      pt: "Passe adiante",
      fr: "Fais passer",
      hi: "आगे बढ़ाओ",
      "zh-TW": "傳下去",
      "zh-CN": "传下去",
    },
    inputs: [{ label: "A", bits: 1 }],
    outputs: [{ label: "Y", bits: 1 }],
    fn: ([a]) => [a!],
    amount: 30,
  },
  {
    id: "invert",
    symbol: "¬A",
    title: {
      en: "Opposites",
      pt: "Opostos",
      fr: "Contraires",
      hi: "उलटे",
      "zh-TW": "相反",
      "zh-CN": "相反",
    },
    inputs: [{ label: "A", bits: 1 }],
    outputs: [{ label: "Y", bits: 1 }],
    fn: ([a]) => [b(!a)],
    amount: 60,
  },
  {
    id: "and",
    symbol: "A·B",
    title: {
      en: "Both",
      pt: "Ambos",
      fr: "Les deux",
      hi: "दोनों",
      "zh-TW": "兩個都要",
      "zh-CN": "都是",
    },
    inputs: [
      { label: "A", bits: 1 },
      { label: "B", bits: 1 },
    ],
    outputs: [{ label: "Y", bits: 1 }],
    fn: ([a, c]) => [a! & c!],
    amount: 100,
  },
  {
    id: "or",
    symbol: "A+B",
    title: {
      en: "Either",
      pt: "Qualquer um",
      fr: "L’un ou l’autre",
      hi: "कोई एक",
      "zh-TW": "任一個",
      "zh-CN": "任一",
    },
    inputs: [
      { label: "A", bits: 1 },
      { label: "B", bits: 1 },
    ],
    outputs: [{ label: "Y", bits: 1 }],
    fn: ([a, c]) => [a! | c!],
    amount: 120,
  },
  {
    id: "xor",
    symbol: "A⊕B",
    title: {
      en: "Different",
      pt: "Diferentes",
      fr: "Différents",
      hi: "अलग",
      "zh-TW": "不同",
      "zh-CN": "不同",
    },
    inputs: [
      { label: "A", bits: 1 },
      { label: "B", bits: 1 },
    ],
    outputs: [{ label: "Y", bits: 1 }],
    fn: ([a, c]) => [a! ^ c!],
    amount: 300,
  },
  {
    id: "mux",
    symbol: "S?B:A",
    title: {
      en: "The switchboard",
      pt: "A central",
      fr: "Le standard",
      hi: "स्विचबोर्ड",
      "zh-TW": "總機",
      "zh-CN": "交换台",
    },
    inputs: [
      { label: "A", bits: 1 },
      { label: "B", bits: 1 },
      { label: "S", bits: 1 },
    ],
    outputs: [{ label: "Y", bits: 1 }],
    fn: ([a, c, s]) => [s ? c! : a!],
    amount: 300,
  },
  {
    id: "half",
    symbol: "A+B=CS",
    title: {
      en: "Two-bit sums",
      pt: "Somas de dois bits",
      fr: "Sommes de deux bits",
      hi: "दो-बिट जोड़",
      "zh-TW": "兩位元相加",
      "zh-CN": "两位求和",
    },
    inputs: [
      { label: "A", bits: 1 },
      { label: "B", bits: 1 },
    ],
    outputs: [
      { label: "S", bits: 1 },
      { label: "C", bits: 1 },
    ],
    fn: ([a, c]) => [(a! + c!) & 1, (a! + c!) >> 1],
    amount: 400,
  },
  {
    id: "full",
    symbol: "A+B+Ci",
    title: {
      en: "Carry on",
      pt: "Vai um",
      fr: "Avec retenue",
      hi: "कैरी आगे",
      "zh-TW": "進位",
      "zh-CN": "进位",
    },
    inputs: [
      { label: "A", bits: 1 },
      { label: "B", bits: 1 },
      { label: "Cin", bits: 1 },
    ],
    outputs: [
      { label: "S", bits: 1 },
      { label: "Cout", bits: 1 },
    ],
    fn: ([a, c, d]) => [(a! + c! + d!) & 1, (a! + c! + d!) >> 1],
    die: { w: 16, h: 12 },
    amount: 500,
  },
  {
    id: "add4",
    symbol: "A+B (4b)",
    title: {
      en: "Nibble adder",
      pt: "Somador de nibble",
      fr: "Additionneur 4 bits",
      hi: "निबल ऐडर",
      "zh-TW": "半位元組加法器",
      "zh-CN": "四位加法器",
    },
    inputs: [
      { label: "A", bits: 4 },
      { label: "B", bits: 4 },
    ],
    outputs: [
      { label: "S", bits: 4 },
      { label: "C", bits: 1 },
    ],
    fn: ([a, c]) => [(a! + c!) & 15, (a! + c!) >> 4],
    amount: 800,
    minRate: 6,
  },
  {
    id: "max",
    symbol: "max(A,B)",
    title: {
      en: "The bigger one",
      pt: "O maior",
      fr: "Le plus grand",
      hi: "बड़ा वाला",
      "zh-TW": "比較大的",
      "zh-CN": "较大的那个",
    },
    inputs: [
      { label: "A", bits: 4 },
      { label: "B", bits: 4 },
    ],
    outputs: [{ label: "M", bits: 4 }],
    fn: ([a, c]) => [Math.max(a!, c!)],
    amount: 800,
  },
  {
    id: "blend",
    symbol: "(A+B)/2",
    title: {
      en: "Colour mixer",
      pt: "Misturador de cores",
      fr: "Mélangeur de couleurs",
      hi: "रंग मिक्सर",
      "zh-TW": "混色器",
      "zh-CN": "调色器",
    },
    inputs: [
      { label: "A", bits: 4 },
      { label: "B", bits: 4 },
    ],
    outputs: [{ label: "M", bits: 4 }],
    fn: ([a, c]) => [(a! + c!) >> 1],
    amount: 900,
  },
  {
    id: "acc",
    symbol: "Σ X",
    title: {
      en: "Running total",
      pt: "Total acumulado",
      fr: "Total cumulé",
      hi: "चालू जोड़",
      "zh-TW": "累加總和",
      "zh-CN": "累加",
    },
    inputs: [
      { label: "X", bits: 4 },
      { label: "R", bits: 1 },
    ],
    outputs: [{ label: "S", bits: 4 }],
    fn: () => [0],
    stream: (st, [x, r]) => (r ? [[0], [0]] : [[(st[0]! + x!) & 15], [(st[0]! + x!) & 15]]),
    amount: 800,
  },
  {
    id: "detect",
    symbol: "…101",
    title: {
      en: "Pattern spotter",
      pt: "Detector de padrão",
      fr: "Détecteur de motif",
      hi: "पैटर्न पहचानो",
      "zh-TW": "圖樣偵測器",
      "zh-CN": "找规律",
    },
    inputs: [
      { label: "B", bits: 1 },
      { label: "R", bits: 1 },
    ],
    outputs: [{ label: "D", bits: 1 }],
    fn: () => [0],
    // state = [previous bit, the bit before that]
    stream: (st, [b, r]) => (r ? [[0, 0], [0]] : [[b!, st[0]!], [b! & (st[0]! ^ 1) & st[1]!]]),
    die: { w: 20, h: 12 },
    amount: 800,
  },
  {
    id: "seg",
    symbol: "D→🄰",
    title: {
      en: "Display driver",
      pt: "Driver de display",
      fr: "Pilote d’afficheur",
      hi: "डिस्प्ले ड्राइवर",
      "zh-TW": "顯示器驅動",
      "zh-CN": "显示驱动",
    },
    inputs: [{ label: "D", bits: 4 }],
    outputs: [{ label: "G", bits: 7 }],
    fn: ([d]) => [SEG[d! & 15]!],
    amount: 1200,
  },
  {
    id: "alu",
    symbol: "ALU",
    title: {
      en: "Calculator core",
      pt: "Núcleo da calculadora",
      fr: "Cœur de calculatrice",
      hi: "कैलकुलेटर का दिल",
      "zh-TW": "計算機核心",
      "zh-CN": "计算器核心",
    },
    inputs: [
      { label: "A", bits: 4 },
      { label: "B", bits: 4 },
      { label: "OP", bits: 2 },
    ],
    outputs: [{ label: "Y", bits: 4 }],
    fn: ([a, c, op]) => [
      op === 0 ? (a! + c!) & 15 : op === 1 ? a! & c! : op === 2 ? a! | c! : a! ^ c!,
    ],
    die: { w: 16, h: 14 },
    amount: 1000,
    minRate: 8,
  },
  {
    id: "pc",
    symbol: "PC+1",
    title: {
      en: "Program counter",
      pt: "Contador de programa",
      fr: "Compteur de programme",
      hi: "प्रोग्राम काउंटर",
      "zh-TW": "程式計數器",
      "zh-CN": "程序计数器",
    },
    inputs: [
      { label: "J", bits: 1 },
      { label: "T", bits: 4 },
      { label: "R", bits: 1 },
    ],
    outputs: [{ label: "PC", bits: 4 }],
    fn: () => [0],
    // count up one step per clock, or jump to T when J is on
    stream: (st, [j, t, r]) => {
      const pc = r ? 0 : j ? t! : ((st[0] ?? 0) + 1) & 15;
      return [[pc], [pc]];
    },
    amount: 800,
  },
  {
    id: "cpu",
    symbol: "CPU",
    title: {
      en: "Run a program",
      pt: "Rode um programa",
      fr: "Exécute un programme",
      hi: "प्रोग्राम चलाओ",
      "zh-TW": "執行程式",
      "zh-CN": "运行程序",
    },
    inputs: [
      { label: "OP", bits: 2 },
      { label: "IMM", bits: 4 },
      { label: "R", bits: 1 },
    ],
    outputs: [
      { label: "PC", bits: 4 },
      { label: "ACC", bits: 4 },
    ],
    fn: () => [0, 0],
    // the hub is the program memory: every tick it hands your CPU the instruction at its PC
    feed: (st, session) => {
      const w = programWord(Math.floor(session / 48), st[0] ?? 0);
      return [w >> 4, w & 15, 0];
    },
    stream: (st, [op, imm, r]) => {
      if (r)
        return [
          [0, 0],
          [0, 0],
        ];
      const [pc, acc] = execTiny([st[0] ?? 0, st[1] ?? 0], op!, imm!);
      return [
        [pc, acc],
        [pc, acc],
      ];
    },
    amount: 800,
  },
  {
    id: "frame",
    symbol: "🖼 16×16",
    title: {
      en: "Render a frame",
      pt: "Renderize um quadro",
      fr: "Rends une image",
      hi: "एक फ़्रेम रेंडर करो",
      "zh-TW": "算繪一幀畫面",
      "zh-CN": "渲染一帧",
    },
    inputs: [
      { label: "X", bits: 4 },
      { label: "Y", bits: 4 },
    ],
    outputs: [{ label: "C", bits: 3 }],
    fn: ([x, y]) => [((x! ^ y!) >> 1) & 7],
    die: { w: 12, h: 8 },
    amount: 256,
    scan: true,
    minRate: 12,
  },
];

/* ---------- The tiny CPU's instruction set (2-bit opcode, 4-bit immediate) ---------- */

/** LDI k · ADDI k · JMP k · BNZ k (jump if ACC ≠ 0). Returns the next [PC, ACC]. */
export function execTiny([pc, acc]: [number, number], op: number, imm: number): [number, number] {
  switch (op & 3) {
    case 0:
      return [(pc + 1) & 15, imm & 15];
    case 1:
      return [(pc + 1) & 15, (acc + imm) & 15];
    case 2:
      return [imm & 15, acc];
    default:
      return [acc !== 0 ? imm & 15 : (pc + 1) & 15, acc];
  }
}

export const TINY_OPS = ["LDI", "ADDI", "JMP", "BNZ"];

const LDI = 0,
  ADDI = 1,
  JMP = 2,
  BNZ = 3;
const word = (op: number, imm: number) => (op << 4) | (imm & 15);
const programs = new Map<number, number[]>();

/**
 * Program number `n` for the CPU order: 16 words built from the shapes real code has —
 * countdown loops (so BNZ both jumps and falls through), add chains and forward jumps —
 * ending with a jump back to the start.
 */
export function program(n: number): number[] {
  const hit = programs.get(n);
  if (hit) return hit;
  let seed = mix(n * 0x2545f491 + 7);
  const rnd = (k: number) => {
    seed = mix(seed + 0x9e3779b9);
    return seed % k;
  };
  const rom: number[] = [];
  while (rom.length < 12) {
    const kind = rnd(3);
    if (kind === 0) {
      // countdown: LDI k ; loop: ADDI -1 ; BNZ loop
      const loop = rom.length + 1;
      rom.push(word(LDI, 1 + rnd(4)), word(ADDI, 15), word(BNZ, loop));
    } else if (kind === 1) {
      rom.push(word(ADDI, 1 + rnd(15)), word(ADDI, rnd(16)));
    } else {
      // skip over a load
      const at = rom.length;
      rom.push(word(JMP, at + 2), word(LDI, rnd(16)), word(LDI, rnd(16)));
    }
  }
  while (rom.length < 15) rom.push(word(ADDI, 1 + rnd(15)));
  rom.length = 15;
  rom.push(word(JMP, 0));
  programs.set(n, rom);
  return rom;
}

export const programWord = (n: number, addr: number) => program(n)[addr & 15]!;

export const orderById = (id: string) => ORDERS.find((o) => o.id === id);

/* ---------- Progress ---------- */

const KEY = "forge:hub";

export interface HubProgress {
  completed: string[];
  delivered: Record<string, number>;
  /** Lifetime items delivered — the satisfying big number. */
  total: number;
}

export function readHub(): HubProgress {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (v && Array.isArray(v.completed))
      return { completed: v.completed, delivered: v.delivered ?? {}, total: v.total ?? 0 };
  } catch {
    /* ignore */
  }
  return memoryHub ? structuredClone(memoryHub) : { completed: [], delivered: {}, total: 0 };
}

// fallback when storage is unavailable (tests, private mode)
let memoryHub: HubProgress | null = null;

export function writeHub(p: HubProgress) {
  memoryHub = structuredClone(p);
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

/** Credit only real correct deliveries. Throughput targets never filter story progress. */
export function creditHubDeliveries(
  progress: HubProgress,
  orderId: string,
  count: number,
): HubProgress {
  return {
    ...progress,
    delivered: { ...progress.delivered, [orderId]: (progress.delivered[orderId] ?? 0) + count },
    total: progress.total + count,
  };
}

/** Passing a concept check unlocks the next order without inventing stock or erasing saves. */
export function completeHubOrder(progress: HubProgress, orderId: string): HubProgress {
  return progress.completed.includes(orderId) || orderId.startsWith("endless-")
    ? progress
    : { ...progress, completed: [...progress.completed, orderId] };
}

/** A rush target is optional practice, available once a working line can be checked. */
export function throughputChallengeEligible(order: Order, workingLanes: readonly number[]) {
  return !!order.minRate && order.minRate > 0 && workingLanes.length > 0;
}

/** More completed orders → more lanes. Throughput only grows if you replicate your design. */
export function lanesFor(completed: number) {
  return completed >= 7 ? 8 : completed >= 4 ? 4 : completed >= 1 ? 2 : 1;
}

/** Items per second each lane is fed. */
export const LANE_RATE = 4;

function mix(x: number) {
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}

/** Deterministic, well-mixed pseudo-random inputs so every combination shows up evenly. */
export function inputsFor(order: Order, k: number): number[] {
  if (order.scan) return [k % 16, Math.floor(k / 16) % 16];
  return order.inputs.map(
    (io, i) => mix(Math.imul(k, 0x9e3779b1) + i * 0x632be5ab) & ((1 << io.bits) - 1),
  );
}
