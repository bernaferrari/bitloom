import type { Level } from "./levels";

/**
 * Chapter 9 — Toward a GPU, the finale (6.004 L21 and beyond Turing Complete).
 * A GPU runs one small program, a shader, for every pixel, many pixels at once. The levels build
 * a shader core one idea at a time, then the finale wires your own chips into a GPU that renders
 * a whole 16×16 frame onto a real Screen:
 *   gradient  → colour from position          simd     → one instruction, four lanes
 *   fold      → distance from the middle       mul4     → a 4×4 multiplier
 *   circle    → x² + y² < r²                   halfplane, triangle → edge functions
 *   render    → scanner + shader + Screen: your GPU draws a frame
 */

/** The Screen part's RGB palette (src/render/PartBody.tsx), index = colour bits R G B. */
export const SCREEN_RGB = ["#05060a", "#3b82f6", "#22c55e", "#22d3ee", "#ef4444", "#d946ef", "#facc15", "#f8fafc"];
const GREYS = ["#05060a", "#1e2230", "#353b4f", "#4f566e", "#6b7390", "#8a92b0", "#b3b9d1", "#e8ebf5"];
const MONO = (on: string) => ["#05060a", on];

/* ---------- The shader maths, shared by the specs, the finale image and the tests ---------- */

/** Distance from the middle of a 16-pixel row: 7 6 … 1 0 0 1 … 7. */
export const fold = (x: number) => (x >= 8 ? x - 8 : 7 - x);
/** Inside the circle: fold(x)² + fold(y)² < 50. */
export const R2 = 50;
export const inCircle = (x: number, y: number) => (fold(x) ** 2 + fold(y) ** 2 < R2 ? 1 : 0);
/** The triangle's three edge functions: left edge, right edge, base. Each is ≥ 0 inside. */
export const edges = (x: number, y: number) => [2 * x + y - 15, y + 15 - 2 * x, 13 - y];
export const leftEdge = (x: number, y: number) => (edges(x, y)[0]! >= 0 ? 1 : 0);
export const inTriangle = (x: number, y: number) => (edges(x, y).every((e) => e >= 0) ? 1 : 0);
export const checker = (x: number, y: number) => ((x >> 2) ^ (y >> 2)) & 1;

/** Colours of the finale (RGB bits): a green pyramid in front of a yellow sun on a blue checkerboard. */
export const COLORS = { pyramid: 2, sun: 6, sky: 1, night: 0 } as const;
export function finalePixel(x: number, y: number, layers = 7) {
  if ((layers & 4) && inTriangle(x, y)) return COLORS.pyramid;
  if ((layers & 2) && inCircle(x, y)) return COLORS.sun;
  return (layers & 1) && checker(x, y) ? COLORS.sky : COLORS.night;
}
export const FINALE_IMAGE = Array.from({ length: 256 }, (_, i) => finalePixel(i % 16, i >> 4));

/* ---------- SIMD ---------- */

export const aluOp = (a: number, b: number, op: number) => (op === 0 ? (a + b) & 15 : op === 1 ? a & b : op === 2 ? a | b : a ^ b);

/** 8 rows per operation, lanes spread over 0–15 (deterministic). */
const SIMD_CASES: number[][] = (() => {
  const rows: number[][] = [];
  let seed = 2024;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return Math.floor((seed / 0x80000000) * 16);
  };
  for (let op = 0; op < 4; op++) {
    rows.push([0, 0, 0, 0, 0, 0, 0, 0, op], [15, 15, 15, 15, 15, 15, 15, 15, op]);
    for (let k = 0; k < 6; k++) rows.push([...Array.from({ length: 8 }, rnd), op]);
  }
  return rows;
})();

const LANES = [0, 1, 2, 3];
const XY = [{ label: "X", bits: 4 }, { label: "Y", bits: 4 }];

export const GPU_LEVELS: Record<string, Omit<Level, "id">> = {
  gradient: {
    chapter: 7,
    title: { en: "Gradient" },
    story: {
      en: "A shader turns a pixel's position into a colour. Make the screen fade from dark at the top left to bright at the bottom right: brightness L = (X + Y) ÷ 4, from 0 to 7. Dividing by 4 is free: take the sum's bits two places over.",
    },
    inputs: XY,
    outputs: [{ label: "L", bits: 3 }],
    allowed: ["add", "split", "merge", "const"],
    chips: [],
    fn: ([x, y]) => [(x! + y!) >> 2],
    picture: { palette: GREYS },
    par: 0,
    unlock: { name: "Gradient", glyph: "GRD", color: "#94a3b8" },
  },
  simd: {
    chapter: 7,
    title: { en: "Four lanes" },
    story: {
      en: "A GPU saves work by giving one instruction to many lanes at once: SIMD, Single Instruction, Multiple Data. OP picks the job for all four lanes (0 add, 1 AND, 2 OR, 3 XOR) and lane i computes Yi from Ai and Bi. Your ALU chip already does one lane.",
    },
    inputs: [...LANES.map((i) => ({ label: `A${i}`, bits: 4 })), ...LANES.map((i) => ({ label: `B${i}`, bits: 4 })), { label: "OP", bits: 2 }],
    outputs: LANES.map((i) => ({ label: `Y${i}`, bits: 4 })),
    allowed: ["add", "and", "or", "xor", "mux", "split", "merge", "const"],
    chips: ["alu"],
    fn: (ins) => LANES.map((i) => aluOp(ins[i]!, ins[4 + i]!, ins[8]!)),
    cases: SIMD_CASES,
    par: 12,
    unlock: { name: "SIMD ×4", glyph: "SIMD", color: "#f43f5e" },
  },
  fold: {
    chapter: 7,
    title: { en: "Fold the screen" },
    story: {
      en: "Round shapes need the distance from the middle of the screen. Fold a 16-pixel row in half: D = X − 8 when X is 8 or more, and 7 − X when it's less. So the row 0…15 becomes 7 6 5 4 3 2 1 0 0 1 2 3 4 5 6 7.",
    },
    inputs: [{ label: "X", bits: 4 }],
    outputs: [{ label: "D", bits: 3 }],
    allowed: ["xor", "not", "split", "merge", "const"],
    chips: ["xor"],
    fn: ([x]) => [fold(x!)],
    par: 2,
    unlock: { name: "Fold", glyph: "|X|", color: "#38bdf8" },
  },
  mul4: {
    chapter: 7,
    title: { en: "The multiplier" },
    story: {
      en: "Shaders multiply all the time. P = A × B, two 4-bit numbers and an 8-bit answer. Like long multiplication on paper: one row for each bit of B (A, or zero), shifted one place further each time, then add the rows.",
    },
    inputs: [{ label: "A", bits: 4 }, { label: "B", bits: 4 }],
    outputs: [{ label: "P", bits: 8 }],
    allowed: ["and", "add", "split", "merge", "const"],
    chips: ["mul2"],
    fn: ([a, b]) => [a! * b!],
    par: 4,
    unlock: { name: "Multiply 4", glyph: "MUL4", color: "#d946ef" },
  },
  circle: {
    chapter: 7,
    title: { en: "Draw a circle" },
    story: {
      en: `Light C for the pixels inside a circle in the middle of the screen: with DX and DY the folded distances from the middle, C = 1 when DX² + DY² < ${R2}. Your Fold and Multiply chips do the hard part.`,
    },
    inputs: XY,
    outputs: [{ label: "C" }],
    allowed: ["add", "cmp", "and", "xor", "not", "split", "merge", "const"],
    chips: ["fold", "mul4"],
    fn: ([x, y]) => [inCircle(x!, y!)],
    picture: { palette: MONO("#facc15") },
    par: 12,
    unlock: { name: "Circle", glyph: "◯", color: "#facc15" },
  },
  halfplane: {
    chapter: 7,
    title: { en: "Which side of the line?" },
    story: {
      en: "A triangle is three straight edges. For one edge, an edge function E = 2X + Y − 15 is 0 on the line from (7, 1) to (1, 13), positive on one side and negative on the other. Light S on the side where E ≥ 0. Doubling X is free: shift its bits one place.",
    },
    inputs: XY,
    outputs: [{ label: "S" }],
    allowed: ["add", "cmp", "and", "or", "not", "split", "merge", "const"],
    chips: [],
    fn: ([x, y]) => [leftEdge(x!, y!)],
    picture: { palette: MONO("#22c55e") },
    par: 0,
    unlock: { name: "Edge", glyph: "E≥0", color: "#4ade80" },
  },
  triangle: {
    chapter: 7,
    title: { en: "Rasterise a triangle" },
    story: {
      en: "This is how every GPU draws: a pixel is inside a triangle when it is on the inside of all three edges. The edges are 2X + Y ≥ 15 (left), 2X ≤ Y + 15 (right) and Y ≤ 13 (the base). Light T inside the triangle.",
    },
    inputs: XY,
    outputs: [{ label: "T" }],
    allowed: ["add", "cmp", "and", "or", "not", "split", "merge", "const"],
    chips: ["halfplane", "and3"],
    fn: ([x, y]) => [inTriangle(x!, y!)],
    picture: { palette: MONO("#22c55e") },
    par: 2,
    unlock: { name: "Triangle", glyph: "▲", color: "#22c55e" },
  },
  render: {
    chapter: 7,
    title: {
      en: "Your GPU renders a frame",
      pt: "Sua GPU desenha uma cena",
      fr: "Votre GPU dessine une image",
      hi: "आपका GPU एक चित्र बनाता है",
      "zh-TW": "用你的 GPU 繪製畫面",
      "zh-CN": "用你的 GPU 绘制画面",
    },
    story: {
      en: "Scan one pixel (X, Y) per clock tick. Set C to green (2) for the pyramid, yellow (6) for the sun behind it, or blue (1) or black (0) for the checkerboard behind both. The Screen stores C on each rising edge of CLK. Score = gates × delay.",
      pt: "Percorra um pixel (X, Y) por pulso. Use C = 2 para o verde da pirâmide, 6 para o amarelo do sol atrás dela e 1 ou 0 para o fundo xadrez azul e preto. A tela grava C a cada subida de CLK. Pontuação = portas × atraso.",
      fr: "Parcourez un pixel (X, Y) par cycle. Réglez C sur 2 pour la pyramide verte, 6 pour le soleil jaune derrière elle, 1 ou 0 pour le damier bleu et noir en arrière-plan. L’écran enregistre C à chaque front montant de CLK. Score = portes × délai.",
      hi: "हर चक्र में एक पिक्सेल (X, Y) चुनें। हरे पिरामिड के लिए C = 2, उसके पीछे पीले सूरज के लिए 6 और सबसे पीछे नीले और काले खानों के लिए 1 और 0 रखें। जब भी CLK 0 से 1 होता है, स्क्रीन C को सहेजती है। स्कोर = गेटों की संख्या × विलंब।",
      "zh-TW": "每個時脈週期掃描一個像素 (X, Y)。綠色金字塔的色碼 C 設為 2，後方的黃色太陽設為 6，最底層的藍黑棋盤格分別設為 1 和 0。每當 CLK 從 0 變成 1，螢幕就會記錄 C。分數 = 邏輯閘數量 × 延遲。",
      "zh-CN": "每个时钟周期扫描一个像素 (X, Y)。绿色金字塔的颜色值 C 设为 2，后方的黄色太阳设为 6，最底层的蓝黑棋盘格分别设为 1 和 0。每当 CLK 从 0 变为 1，屏幕就会记录 C。得分 = 逻辑门数量 × 延迟。",
    },
    inputs: [{ label: "CLK" }],
    outputs: [],
    allowed: ["counter", "reg", "add", "mux", "cmp", "and", "or", "not", "xor", "split", "merge", "const"],
    chips: ["checker", "circle", "triangle"],
    frame: { cycles: 512, size: 16, bits: 3, image: FINALE_IMAGE, palette: SCREEN_RGB },
    score: "area×delay",
    par: 255,
    unlock: { name: "GPU", glyph: "GPU", color: "#34f5a0" },
  },
};
