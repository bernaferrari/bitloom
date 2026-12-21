import { ops, paint, stock, type Op, type Plate } from "./bitArt";

export interface Drawing {
  pixels: number[];
  depth: number;
  seed: number;
}

export const firstDrawing: Drawing = {
  pixels: [0x42, 0x66, 0x7e, 0xff, 0xa5, 0xff, 0x5a, 0x3c].flatMap((row) =>
    Array.from({ length: 8 }, (_, i) => (row >> (7 - i)) & 1),
  ),
  depth: 2,
  seed: 0,
};

function validDrawing(value: unknown): value is Drawing {
  const d = value as Partial<Drawing> | null;
  return (
    !!d &&
    Array.isArray(d.pixels) &&
    d.pixels.length === 64 &&
    d.pixels.every((v) => v === 0 || v === 1) &&
    typeof d.depth === "number" &&
    Number.isInteger(d.depth) &&
    d.depth >= 1 &&
    d.depth <= 4 &&
    typeof d.seed === "number" &&
    Number.isInteger(d.seed) &&
    d.seed >= 0 &&
    d.seed < 64
  );
}

// BA1 carries 64 pixels, two depth bits, six shuffle bits and a CRC-8 for typing errors.
// The layers are regenerated locally, so no address, saved circuit or solution is sent.
const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function checksum(data: string) {
  let crc = 0;
  for (const bit of data) {
    const flip = (crc >> 7) ^ Number(bit);
    crc = ((crc << 1) & 255) ^ (flip ? 7 : 0);
  }
  return crc.toString(2).padStart(8, "0");
}

export function drawingCode(d: Drawing) {
  if (!validDrawing(d) || !d.pixels.includes(0) || !d.pixels.includes(1)) return;
  const data =
    d.pixels.join("") +
    (d.depth - 1).toString(2).padStart(2, "0") +
    d.seed.toString(2).padStart(6, "0");
  const body = (data + checksum(data))
    .match(/.{5}/g)!
    .map((v) => alphabet[parseInt(v, 2)])
    .join("");
  return "BA1-" + body.match(/.{4}/g)!.join("-");
}
export function fromDrawingCode(input: unknown): Drawing | undefined {
  if (typeof input !== "string" || input.length > 64) return;
  const code = input.replace(/[\s-]/g, "").toUpperCase().replaceAll("O", "0").replace(/[IL]/g, "1");
  if (code.length !== 19 || !code.startsWith("BA1")) return;
  const digits = Array.from(code.slice(3), (c) => alphabet.indexOf(c));
  if (digits.includes(-1)) return;
  const raw = digits.map((d) => d.toString(2).padStart(5, "0")).join("");
  if (raw.slice(72) !== checksum(raw.slice(0, 72))) return;
  const pixels = Array.from(raw.slice(0, 64), Number);
  if (!pixels.includes(0) || !pixels.includes(1)) return;
  return {
    pixels,
    depth: parseInt(raw.slice(64, 66), 2) + 1,
    seed: parseInt(raw.slice(66, 72), 2),
  };
}

interface Recipe {
  gates: Op[];
  rows: [number[], number[]];
}
const recipeCache = new Map<number, Recipe[]>();
function recipes(depth: number) {
  const cached = recipeCache.get(depth);
  if (cached) return cached;
  const all: Recipe[] = [];
  function visit(gates: Op[]) {
    if (gates.length < depth) {
      for (const op of ops) visit([...gates, op]);
      return;
    }
    const rows: Recipe["rows"] = [[], []];
    for (let bits = 0; bits < 2 ** (depth + 1); bits++) {
      let bit = bits & 1;
      gates.forEach((op, i) => {
        bit = stock[op][2 * bit + ((bits >> (i + 1)) & 1)]!;
      });
      rows[bit]!.push(bits);
    }
    all.push({ gates, rows });
  }
  visit([]);
  recipeCache.set(depth, all);
  return all;
}

// A Hilbert path keeps consecutive assignments next to each other in 2D.
// A run of identical rows then reads as a shape instead of speckled noise.
const path = Array.from({ length: 64 }, (_, distance) => {
  let x = 0,
    y = 0;
  for (let span = 1; span < 8; span *= 2) {
    const right = (distance >> 1) & 1;
    const up = (distance ^ right) & 1;
    if (!up) {
      if (right) {
        x = span - 1 - x;
        y = span - 1 - y;
      }
      [x, y] = [y, x];
    }
    x += span * right;
    y += span * up;
    distance >>= 2;
  }
  return y * 8 + x;
});
// All input combinations appear somewhere in the picture. This makes each step
// necessary and its gate unique. The last gate's two columns (B=0, B=1) must
// be (0,A), (A,1), (A,!A) or (A,0). Recover A and repeat for the previous step.
// Even a single lit/dark square works: AND or OR fits the rarer outcome in one row.
export function splitDrawing(d: Drawing): { plate: Plate; start: Op[] } {
  if (!drawingCode(d)) throw new Error("A picture needs both light and dark pixels");
  const lit = d.pixels.reduce((sum, bit) => sum + bit, 0);
  const candidates = recipes(d.depth).filter(
    ({ rows }) => rows[1].length <= lit && rows[0].length <= 64 - lit,
  );
  // Keep the sequence stable for shared BA1 puzzles. Only shuffle copies of cached rows.
  let seed = Math.imul(d.seed + 1, 0x9e3779b1);
  function roll(n: number) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  }
  const varied = candidates.filter(({ gates }) => new Set(gates).size > 1);
  const choices = varied.length ? varied : candidates;
  const chosen = choices[roll(choices.length)]!;
  const counts = [0, 0];
  const layers = Array.from({ length: d.depth + 1 }, () => Array<number>(64));
  const frequency = Array<number>(2 ** (d.depth + 1)).fill(0);
  // Gray order makes neighboring input combinations differ in as few bits
  // as possible. Rotate each run and reflect the path for different mixes.
  const flip = roll(2) * 7 + roll(2) * 56;
  const transpose = roll(2);
  const pools = chosen.rows.map((rows) => {
    const all = Array.from({ length: 2 ** (d.depth + 1) }, (_, n) => n ^ (n >> 1));
    const ordered = all.filter((row) => rows.includes(row));
    const offset = roll(ordered.length);
    return [...ordered.slice(offset), ...ordered.slice(0, offset)];
  });
  for (const point of path) {
    const i = (transpose ? (point % 8) * 8 + (point >> 3) : point) ^ flip;
    const bit = d.pixels[i]!;
    const pool = pools[bit]!;
    const total = bit ? lit : 64 - lit;
    const rank = counts[bit]!;
    counts[bit] = rank + 1;
    const row = pool[Math.floor((rank * pool.length) / total)]!;
    frequency[row] = frequency[row]! + 1;
    layers.forEach((layer, k) => {
      layer[i] = (row >> k) & 1;
    });
  }
  // Each slot starts on a different gate than the solution, so the difficulty
  // setting is the actual number of changes needed.
  // Prefer an opening that already has a visible silhouette. Repeated ANDs,
  // for example, can reduce an entire four-gate picture to one dot.
  const wrong = recipes(d.depth).filter(({ gates }) =>
    gates.every((op, i) => op !== chosen.gates[i]),
  );
  const score = (candidate: Recipe) => {
    const on = candidate.rows[1].reduce((sum, n) => sum + frequency[n]!, 0);
    const reuse = candidate.gates.length - new Set(candidate.gates).size;
    return Math.abs(on - 32) + 4 * reuse;
  };
  const best = Math.min(...wrong.map(score));
  const starts = wrong.filter((candidate) => score(candidate) <= best + 5);
  const start = starts[roll(starts.length)]!.gates.slice();
  return { plate: { target: d.pixels, layers }, start };
}

const draftKey = "logigood:bit-art:drawing:1";
const shelfKey = "logigood:bit-art:recent:1";
function load(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}
function store(key: string, data: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
export function readDrawing() {
  const draft = load(draftKey);
  return validDrawing(draft) ? draft : firstDrawing;
}
export function saveDrawing(drawing: Drawing) {
  return store(draftKey, drawing);
}

export interface Print {
  code: string;
  row: Op[];
  won: boolean;
}
export interface Shelf {
  playing: boolean;
  recent: Print[];
}
export function readShelf(): Shelf {
  const data = load(shelfKey) as Partial<Shelf> | null;
  const recent: Print[] = [];
  if (Array.isArray(data?.recent)) {
    for (const item of data.recent.slice(0, 8)) {
      const d = fromDrawingCode(item?.code);
      if (!d) continue;
      const code = drawingCode(d)!;
      if (recent.some((v) => v.code === code)) continue;
      const { plate, start } = splitDrawing(d);
      const row: Op[] =
        Array.isArray(item.row) &&
        item.row.length === d.depth &&
        item.row.every((op: Op) => ops.includes(op))
          ? item.row
          : start;
      recent.push({ code, row, won: item.won === true || paint(plate, row).won });
    }
  }
  return {
    playing:
      data?.playing === true && recent[0]?.code === data.recent?.[0]?.code && !!recent.length,
    recent,
  };
}
export function saveShelf(shelf: Shelf) {
  return store(shelfKey, shelf);
}

export function playDrawing(shelf: Shelf, d: Drawing, restart = false): Shelf {
  const code = drawingCode(d)!;
  const old = shelf.recent.find((item) => item.code === code);
  const row = !restart && old ? old.row : splitDrawing(d).start;
  return {
    playing: true,
    recent: [
      { code, row, won: !!old?.won },
      ...shelf.recent.filter((item) => item.code !== code),
    ].slice(0, 8),
  };
}
