import type { Text } from "../i18n";
import { createStore } from "../state/store";
import { readHub, writeHub, type Order } from "./hub";

/**
 * The factory economy (Shapez-style). Every delivered item is a product you keep in stock.
 * Finished orders become production lines that keep running in the background; their output
 * pays for upgrades (more lanes, faster belts), so old lines never become useless — the
 * factory has to keep growing.
 */

const KEY = "forge:factory";

export interface FactoryState {
  /** Finished orders keep producing in the background at the rate they were delivered (items/s). */
  lines: Record<string, number>;
  /** Fractional production not yet counted as whole items. */
  carry: Record<string, number>;
  /** Products spent on upgrades. */
  spent: Record<string, number>;
  /** Purchased upgrade ids. */
  upgrades: string[];
  /** Endless orders completed (0 = none yet). */
  endless: number;
  /** An old order the player chose to re-tool (beat its rate record). */
  retool: string | null;
}

const EMPTY: FactoryState = { lines: {}, carry: {}, spent: {}, upgrades: [], endless: 0, retool: null };

function load(): FactoryState {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (v && typeof v === "object") return { ...EMPTY, ...v };
  } catch {
    /* ignore */
  }
  return { ...EMPTY };
}

/** Reactive so the hub, shop and research screen update together. */
export const factory = createStore<FactoryState>(load());

export const readFactory = () => factory.get();

export function writeFactory(f: Partial<FactoryState>) {
  factory.set(f);
  try {
    localStorage.setItem(KEY, JSON.stringify(factory.get()));
  } catch {
    /* ignore */
  }
}

/** Reset (tests). */
export function resetFactory() {
  writeFactory({ ...EMPTY, lines: {}, carry: {}, spent: {}, upgrades: [] });
}

/** How many of a product you have available to spend. */
export function stock(product: string) {
  return Math.max(0, Math.floor(readHub().delivered[product] ?? 0) - (readFactory().spent[product] ?? 0));
}

export function canAfford(cost: Record<string, number>) {
  return Object.entries(cost).every(([p, n]) => stock(p) >= n);
}

/* ---------- Upgrades: what your products buy ---------- */

export interface Upgrade {
  id: string;
  icon: string;
  title: Text;
  what: Text;
  cost: Record<string, number>;
  /** Another upgrade that must be bought first. */
  after?: string;
}

export const UPGRADES: Upgrade[] = [
  { id: "up-speed1", icon: "⚡", title: { en: "Faster belts I", pt: "Esteiras rápidas I", fr: "Tapis rapides I", hi: "तेज़ बेल्ट I", "zh-TW": "更快的輸送帶 I", "zh-CN": "更快的传送带 I" }, what: { en: "Every hub tick is 20% shorter.", pt: "Cada tique do hub fica 20% mais curto.", fr: "Chaque tic du hub est 20 % plus court.", hi: "हब की हर टिक 20% छोटी हो जाती है।", "zh-TW": "樞紐的每個節拍縮短 20%。", "zh-CN": "枢纽的每个节拍缩短 20%。" }, cost: { invert: 90, and: 150 } },
  { id: "up-lanes1", icon: "🛣️", title: { en: "Two more lanes", pt: "Mais duas pistas", fr: "Deux voies de plus", hi: "दो और लेन", "zh-TW": "多兩條產線", "zh-CN": "再加两条产线" }, what: { en: "+2 production lanes on every order.", pt: "+2 pistas de produção em todo pedido.", fr: "+2 voies de production sur chaque commande.", hi: "हर ऑर्डर पर +2 प्रोडक्शन लेन।", "zh-TW": "每張訂單 +2 條產線。", "zh-CN": "每个订单增加 2 条产线。" }, cost: { xor: 450, or: 200 } },
  { id: "up-boost1", icon: "🏭", title: { en: "Night shift", pt: "Turno da noite", fr: "Équipe de nuit", hi: "नाइट शिफ़्ट", "zh-TW": "夜班", "zh-CN": "夜班" }, what: { en: "Background lines run at half speed instead of a quarter.", pt: "Linhas em segundo plano rodam à metade da velocidade, não a um quarto.", fr: "Les lignes en arrière-plan tournent à mi-vitesse au lieu d’un quart.", hi: "बैकग्राउंड लाइनें एक-चौथाई की जगह आधी स्पीड पर चलती हैं।", "zh-TW": "背景產線改以一半速度運轉，而不是四分之一。", "zh-CN": "后台产线以一半速度运行，而不是四分之一。" }, cost: { mux: 450, half: 600 } },
  { id: "up-speed2", icon: "⚡", title: { en: "Faster belts II", pt: "Esteiras rápidas II", fr: "Tapis rapides II", hi: "तेज़ बेल्ट II", "zh-TW": "更快的輸送帶 II", "zh-CN": "更快的传送带 II" }, what: { en: "Ticks another 20% shorter.", pt: "Tiques mais 20% curtos.", fr: "Tics encore 20 % plus courts.", hi: "टिक और 20% छोटी।", "zh-TW": "節拍再縮短 20%。", "zh-CN": "节拍再缩短 20%。" }, cost: { full: 750, add4: 1200 }, after: "up-speed1" },
  { id: "up-lanes2", icon: "🛣️", title: { en: "Four more lanes", pt: "Mais quatro pistas", fr: "Quatre voies de plus", hi: "चार और लेन", "zh-TW": "多四條產線", "zh-CN": "再加四条产线" }, what: { en: "+2 more lanes (12 at most).", pt: "+2 pistas (no máximo 12).", fr: "+2 voies (12 au plus).", hi: "+2 और लेन (ज़्यादा से ज़्यादा 12)।", "zh-TW": "再 +2 條產線（最多 12 條）。", "zh-CN": "再加 2 条产线（最多 12 条）。" }, cost: { max: 1200, blend: 1350 }, after: "up-lanes1" },
  { id: "up-boost2", icon: "🌙", title: { en: "Lights-out factory", pt: "Fábrica autônoma", fr: "Usine autonome", hi: "अपने-आप चलने वाली फ़ैक्टरी", "zh-TW": "無人工廠", "zh-CN": "无人工厂" }, what: { en: "Background lines run at full speed.", pt: "Linhas em segundo plano rodam à velocidade total.", fr: "Les lignes en arrière-plan tournent à pleine vitesse.", hi: "बैकग्राउंड लाइनें पूरी स्पीड पर चलती हैं।", "zh-TW": "背景產線全速運轉。", "zh-CN": "后台产线全速运行。" }, cost: { acc: 1200, detect: 1200 }, after: "up-boost1" },
  { id: "up-speed3", icon: "🚀", title: { en: "Faster belts III", pt: "Esteiras rápidas III", fr: "Tapis rapides III", hi: "तेज़ बेल्ट III", "zh-TW": "更快的輸送帶 III", "zh-CN": "更快的传送带 III" }, what: { en: "Ticks half as long as at the start.", pt: "Tiques com metade da duração inicial.", fr: "Tics deux fois plus courts qu’au départ.", hi: "टिक शुरुआत से आधी लंबी।", "zh-TW": "節拍只有一開始的一半長。", "zh-CN": "节拍只有最初的一半长。" }, cost: { seg: 1800, alu: 1500 }, after: "up-speed2" },
];

export const upgradeById = (id: string) => UPGRADES.find((u) => u.id === id);
export const hasUpgrade = (id: string) => readFactory().upgrades.includes(id);

export function upgradeState(u: Upgrade): "owned" | "ready" | "short" | "locked" {
  const f = readFactory();
  if (f.upgrades.includes(u.id)) return "owned";
  if (u.after && !f.upgrades.includes(u.after)) return "locked";
  // you can only spend products you've already learned to make
  if (Object.keys(u.cost).some((p) => !readHub().completed.includes(p))) return "locked";
  return canAfford(u.cost) ? "ready" : "short";
}

/** Spend products and record the upgrade. Returns false if you can't afford it. */
export function buyUpgrade(id: string) {
  const u = upgradeById(id);
  if (!u || upgradeState(u) !== "ready") return false;
  const f = readFactory();
  const spent = { ...f.spent };
  for (const [p, n] of Object.entries(u.cost)) spent[p] = (spent[p] ?? 0) + n;
  writeFactory({ spent, upgrades: [...f.upgrades, id] });
  return true;
}

const count = (prefix: string) => readFactory().upgrades.filter((x) => x.startsWith(prefix)).length;

/** Extra lanes bought with upgrades. */
export const extraLanes = () => 2 * count("up-lanes");

/** Faster belts: each speed upgrade shortens every hub tick. */
export const speedFactor = () => [1, 0.8, 0.65, 0.5][Math.min(count("up-speed"), 3)]!;

/** Background production multiplier: idle lines run at a quarter speed until you staff them. */
export const boost = () => [0.25, 0.5, 1][Math.min(count("up-boost"), 2)]!;

/* ---------- Production lines (the factory keeps running) ---------- */

/** Remember a finished order's line; a faster re-tooled design replaces a slower one. */
export function recordLine(orderId: string, rate: number) {
  const f = readFactory();
  const old = f.lines[orderId] ?? 0;
  if (rate <= old) return false;
  writeFactory({ lines: { ...f.lines, [orderId]: Math.round(rate * 10) / 10 } });
  return true;
}

/** Total background production in items/s. */
export const lineRate = () => Object.values(readFactory().lines).reduce((a, b) => a + b, 0) * boost();

/**
 * Advance background production by `seconds`. Each finished line adds its rate (×boost) to
 * its product's stock. Returns the whole items produced per product.
 */
export function produce(seconds: number) {
  const f = readFactory();
  const ids = Object.keys(f.lines);
  if (!ids.length || seconds <= 0) return {};
  const carry = { ...f.carry };
  const made: Record<string, number> = {};
  const m = boost();
  for (const id of ids) {
    const x = (carry[id] ?? 0) + f.lines[id]! * m * seconds;
    const whole = Math.floor(x);
    carry[id] = x - whole;
    if (whole) made[id] = whole;
  }
  if (Object.keys(made).length) {
    const h = readHub();
    for (const [id, n] of Object.entries(made)) {
      h.delivered[id] = (h.delivered[id] ?? 0) + n;
      h.total += n;
    }
    writeHub(h);
  }
  factory.set({ carry });
  return made;
}

/** Re-tool an old line: the hub serves that order again until you beat its rate (or cancel). */
export const setRetool = (id: string | null) => writeFactory({ retool: id });

/* ---------- Endless mode ---------- */

function rng(seed: number) {
  return () => {
    seed = (Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0;
    seed ^= seed >>> 12;
    return (seed >>> 0) / 2 ** 32;
  };
}

const ARITH: { symbol: string; fn: (a: number, b: number) => number; title: string; pt: string; hi: string; zhTW: string; zhCN: string }[] = [
  { symbol: "A+B", fn: (a, b) => (a + b) & 15, title: "Sum", pt: "Soma", hi: "योग", zhTW: "總和", zhCN: "求和" },
  { symbol: "A−B", fn: (a, b) => (a - b) & 15, title: "Difference", pt: "Diferença", hi: "अंतर", zhTW: "差", zhCN: "求差" },
  { symbol: "A·2+B", fn: (a, b) => (a * 2 + b) & 15, title: "Shift and add", pt: "Desloca e soma", hi: "शिफ़्ट और जोड़", zhTW: "移位再相加", zhCN: "移位加" },
  { symbol: "|A−B|", fn: (a, b) => Math.abs(a - b), title: "Distance", pt: "Distância", hi: "दूरी", zhTW: "距離", zhCN: "距离" },
  { symbol: "min", fn: (a, b) => Math.min(a, b), title: "The smaller one", pt: "O menor", hi: "छोटा वाला", zhTW: "較小的那個", zhCN: "较小的那个" },
  { symbol: "A&~B", fn: (a, b) => a & ~b & 15, title: "Mask", pt: "Máscara", hi: "मास्क", zhTW: "遮罩", zhCN: "掩码" },
  { symbol: "#1s", fn: (a, b) => [...((a << 4) | b).toString(2)].filter((x) => x === "1").length & 15, title: "Count the ones", pt: "Conte os uns", hi: "1 गिनो", zhTW: "數 1 的個數", zhCN: "数 1 的个数" },
  { symbol: "A>B?A:0", fn: (a, b) => (a > b ? a : 0), title: "Gatekeeper", pt: "Porteiro", hi: "दरबान", zhTW: "守門員", zhCN: "守门员" },
];

/**
 * Procedurally generated orders for after the story. Even levels: a random 3-input truth table
 * (a Karnaugh-map puzzle); odd levels: a 4-bit arithmetic function. Bigger amounts and rush
 * targets as levels rise, so faster designs and more lanes matter.
 */
export function endlessOrder(level: number): Order {
  const r = rng(level * 7919 + 13);
  const amount = 200 + level * 60;
  const minRate = level >= 3 ? Math.min(24, 4 + level * 1.5) : undefined;
  if (level % 2 === 0) {
    let table = 0;
    while (table === 0 || table === 255) table = Math.floor(r() * 256);
    const t = table;
    return {
      id: `endless-${level}`,
      symbol: `T${t.toString(16).toUpperCase().padStart(2, "0")}`,
      title: { en: `Mystery function #${level}`, pt: `Função mistério #${level}`, fr: `Fonction mystère #${level}`, hi: `रहस्यमय फ़ंक्शन #${level}`, "zh-TW": `神秘函數 #${level}`, "zh-CN": `神秘函数 #${level}` },
      inputs: [
        { label: "A", bits: 1 },
        { label: "B", bits: 1 },
        { label: "C", bits: 1 },
      ],
      outputs: [{ label: "Y", bits: 1 }],
      fn: ([a, b, c]) => [(t >> ((a! << 2) | (b! << 1) | c!)) & 1],
      amount,
      minRate,
    };
  }
  const f = ARITH[Math.floor(r() * ARITH.length)]!;
  return {
    id: `endless-${level}`,
    symbol: f.symbol,
    title: { en: `${f.title} (level ${level})`, pt: `${f.pt} (nível ${level})`, fr: `${f.title} (niveau ${level})`, hi: `${f.hi} (स्तर ${level})`, "zh-TW": `${f.zhTW}（第 ${level} 級）`, "zh-CN": `${f.zhCN}（第 ${level} 级）` },
    inputs: [
      { label: "A", bits: 4 },
      { label: "B", bits: 4 },
    ],
    outputs: [{ label: "Y", bits: 4 }],
    fn: ([a, b]) => [f.fn(a!, b!) & 15],
    amount,
    minRate,
  };
}

/** The truth table behind a mystery order, for the hint panel (rows ABC = 000…111). */
export function mysteryTable(o: Order) {
  if (!o.id.startsWith("endless-") || o.inputs.length !== 3) return null;
  return Array.from({ length: 8 }, (_, i) => o.fn([(i >> 2) & 1, (i >> 1) & 1, i & 1], 0)[0]!);
}
