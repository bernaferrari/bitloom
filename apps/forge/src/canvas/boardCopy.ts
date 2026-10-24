import { formatPs } from "../sim/timing";
import { formatArea } from "../sim/area";
import type { Locale } from "../i18n";

/** Short words drawn on the 2D board itself (hover card, pin badges). Order: en, pt, fr, hi, zh-TW, zh-CN. */
type Six = readonly [string, string, string, string, string, string];
const ORDER: Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];

const COPY = {
  wire: ["Wire", "Fio", "Fil", "तार", "導線", "导线"],
  cable: ["{n}-bit cable", "Cabo de {n} bits", "Câble de {n} bits", "{n}-बिट केबल", "{n} 位元排線", "{n} 位排线"],
  input: ["Input", "Entrada", "Entrée", "इनपुट", "輸入", "输入"],
  output: ["Output", "Saída", "Sortie", "आउटपुट", "輸出", "输出"],
  of: ["{pin} of {part}", "{pin} de {part}", "{pin} de {part}", "{part} का {pin}", "{part} 的 {pin}", "{part} 的 {pin}"],
  floating: ["not connected", "não conectado", "non connecté", "जुड़ा नहीं", "未連接", "未连接"],
  pulled: ["not connected · uses {v}", "não conectado · usa {v}", "non connecté · vaut {v}", "जुड़ा नहीं · {v} मानता है", "未連接 · 預設 {v}", "未连接 · 默认 {v}"],
  pinIn: ["in", "entrada", "entrée", "इन", "入", "入"],
  pinOut: ["out", "saída", "sortie", "आउट", "出", "出"],
  bit: ["{n} bit", "{n} bit", "{n} bit", "{n} बिट", "{n} 位元", "{n} 位"],
  bits: ["{n} bits", "{n} bits", "{n} bits", "{n} बिट", "{n} 位元", "{n} 位"],
  wontFit: ["{a} → {b} won't fit", "{a} → {b} não encaixa", "{a} → {b} incompatible", "{a} → {b} नहीं जुड़ेगा", "{a} → {b} 寬度不符", "{a} → {b} 宽度不符"],
  insertSplitter: ["Insert splitter", "Inserir divisor", "Insérer un séparateur", "स्प्लिटर लगाएँ", "插入分線器", "插入分线器"],
  insertMerger: ["Insert merger", "Inserir junção", "Insérer un regroupeur", "मर्जर लगाएँ", "插入合線器", "插入合线器"],
  step: ["1 step", "1 passo", "1 étape", "1 चरण", "1 步", "1 步"],
  steps: ["{n} steps", "{n} passos", "{n} étapes", "{n} चरण", "{n} 步", "{n} 步"],
  instant: ["no delay", "sem atraso", "sans délai", "कोई देरी नहीं", "無延遲", "无延迟"],
  takes: ["takes {t}", "leva {t}", "prend {t}", "{t} लेता है", "需要 {t}", "需要 {t}"],
  readyAt: ["ready at {t}", "pronto em {t}", "prêt à {t}", "{t} पर तैयार", "{t} 時就緒", "{t} 时就绪"],
  onTick: ["changes on each tick", "muda a cada tique", "change à chaque top", "हर टिक पर बदलता है", "每個節拍改變", "每个节拍改变"],
  gate: ["1 gate", "1 porta", "1 porte", "1 गेट", "1 個閘", "1 个门"],
  gates: ["{n} gates", "{n} portas", "{n} portes", "{n} गेट", "{n} 個閘", "{n} 个门"],
} satisfies Record<string, Six>;

export type BoardCopyKey = keyof typeof COPY;

export function boardText(locale: Locale | string, key: BoardCopyKey, vars: Record<string, string | number> = {}) {
  const index = Math.max(0, ORDER.indexOf(locale as Locale));
  let text: string = COPY[key][index]!;
  for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
  return text;
}

/** "12 gates · 4 steps": a chip's cost, in plain units. */
export function costText(locale: Locale | string, gates: number | null, steps: number | null) {
  const parts: string[] = [];
  if (gates) parts.push(gates === 1 ? boardText(locale, "gate") : boardText(locale, "gates", { n: gates }));
  if (steps) parts.push(steps === 1 ? boardText(locale, "step") : boardText(locale, "steps", { n: steps }));
  return parts.join(" · ");
}

/** "1,240 gates · 156 ps · 186 µm²": a platform's three costs, as printed on its face. */
export function platformCostText(locale: Locale | string, gates: number, ps: number, um2: number) {
  const parts: string[] = [];
  if (gates) parts.push(gates === 1 ? boardText(locale, "gate") : boardText(locale, "gates", { n: gates.toLocaleString(String(locale)) }));
  if (ps > 0) parts.push(formatPs(ps));
  if (um2 > 0) parts.push(formatArea(um2));
  return parts.join(" · ");
}
