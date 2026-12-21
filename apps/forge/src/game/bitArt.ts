import { captureFrames, installedBoard } from "./consoleHardware";
import type { getProgress } from "../state/storage";

export const ops = ["and", "or", "xor", "anotb"] as const;
export type Op = (typeof ops)[number];
export const label = { and: "AND", or: "OR", xor: "XOR", anotb: "A − B" };
export type Socket = Op | null;
type Table = readonly number[];
export type Gates = Record<Op, Table>;
export const stock: Gates = {
  and: [0, 0, 0, 1],
  or: [0, 1, 1, 1],
  xor: [0, 1, 1, 0],
  anotb: [0, 0, 1, 0],
};
export function artHardware(progress: ReturnType<typeof getProgress>) {
  const gates = { ...stock };
  const installed = new Set<Op>();
  for (const op of ops) {
    const rows = captureFrames(installedBoard(progress, op), op);
    if (rows.length !== 4 || rows.some((row) => !row.pass)) continue;
    const table = Array.from(
      { length: 4 },
      (_, i) => rows.find((r) => r.inputs.A === i >> 1 && r.inputs.B === (i & 1))?.got.Y,
    );
    if (table.every((v, i) => v === stock[op][i])) {
      gates[op] = table.map(Number);
      installed.add(op);
    }
  }
  return { gates, installed };
}

export interface Plate {
  target: number[];
  layers: number[][];
}
export function paint(plate: Plate, sockets: Socket[], gates: Gates = stock) {
  const steps = [plate.layers[0]!];
  sockets.forEach((op, i) => {
    const a = steps[i]!,
      b = plate.layers[i + 1]!;
    steps.push(op ? a.map((bit, k) => gates[op][2 * bit + b[k]!]!) : a);
  });
  const output = steps.at(-1)!;
  const matches = output.reduce((sum, v, i) => sum + Number(v === plate.target[i]), 0);
  return {
    steps,
    output,
    matches,
    won: matches === 64 && !sockets.includes(null) && sockets.length === plate.layers.length - 1,
  };
}

// Split a hand-drawn sprite into layers backwards. Each pair is a valid
// row of the intended gate, and any equivalent solution is accepted.
function bits(hex: string) {
  return hex.split("").flatMap((c) => [3, 2, 1, 0].map((i) => (parseInt(c, 16) >> i) & 1));
}
function plate(hex: string, recipe: Op[], seed: number): Plate {
  const target = bits(hex);
  let pixels = target;
  const layers: number[][] = [];
  for (const op of recipe.slice().reverse()) {
    const layer: number[] = [];
    pixels = pixels.map((bit) => {
      const rows = [0, 1, 2, 3].filter((r) => stock[op][r] === bit);
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const row = rows[Math.floor((seed / 4294967296) * rows.length)]!;
      layer.push(row & 1);
      return row >> 1;
    });
    layers.unshift(layer);
  }
  return { target, layers: [pixels, ...layers] };
}
export const plates = [
  {
    target: bits("0066ffff7e3c1800"),
    layers: [bits("0066ffff7e7e7e00"), bits("00ffffff7e3c1800")],
  },
  {
    target: bits("183c7eff183c6666"),
    layers: [bits("081c3e7f081c0606"), bits("1038708010206060")],
  },
  {
    target: bits("3c7ee7c3c3e77e3c"),
    layers: [bits("3c7effffffff7e3c"), bits("0000183c3c180000")],
  },
  {
    target: bits("2040808080804020"),
    layers: [bits("3c7effffffff7e3c"), bits("1e3f7f7f7f7f3f1e")],
  },
  plate("3c4299a1a599423c", ["or", "and"], 5),
  plate("183c5a7e7e5a183c", ["and", "xor"], 26),
  plate("004266ffbd7e3c18", ["xor", "anotb"], 19),
  plate("180c7eff7e183c24", ["anotb", "or"], 4),
  plate("3c4299a581997e24", ["xor", "and", "or"], 11),
  plate("060e1c383e1c1810", ["or", "xor", "anotb"], 28),
  plate("81423c7edbff245a", ["and", "or", "xor"], 1),
  plate("183c7edbff182442", ["anotb", "xor", "or", "and"], 31),
];

// A hint keeps as many of the player's existing choices as possible.
export function suggest(plate: Plate, sockets: Socket[]) {
  let cost = Infinity;
  let solution: Op[] = [];
  function search(path: Op[], changes: number) {
    if (changes >= cost) return;
    if (path.length === sockets.length) {
      if (paint(plate, path).won) {
        solution = path;
        cost = changes;
      }
      return;
    }
    for (const op of ops) search([...path, op], changes + Number(op !== sockets[path.length]));
  }
  search([], 0);
  const index = solution.findIndex((op, i) => op !== sockets[i]);
  return index < 0 ? undefined : { index, op: solution[index]! };
}

export function initialSockets(index: number): Op[] {
  const plate = plates[index]!;
  const row = Array<Op>(plate.layers.length - 1).fill(index === 0 ? "or" : "and");
  if (paint(plate, row).won) row.fill("xor");
  return row;
}
const saveKey = "logigood:bit-art:v1";
export function readArt() {
  let raw: unknown;
  try {
    raw = JSON.parse(localStorage.getItem(saveKey) ?? "null");
  } catch {
    /* storage unavailable */
  }
  const data = raw as { index?: number; rows?: Socket[][]; wins?: Socket[][] } | null;
  const rows = plates.map((_, i) =>
    initialSockets(i).map((fallback, j) => {
      const op = data?.rows?.[i]?.[j];
      return op && ops.includes(op) ? op : fallback;
    }),
  );
  const wins = plates.map((plate, i) => {
    const solved = data?.wins?.[i];
    return Array.isArray(solved) &&
      solved.length === plate.layers.length - 1 &&
      solved.every((op) => op && ops.includes(op)) &&
      paint(plate, solved).won
      ? solved
      : null;
  });
  const index = data?.index;
  return {
    index: typeof index === "number" && Number.isInteger(index) && plates[index] ? index : 0,
    rows,
    wins,
  };
}
export function saveArt(save: ReturnType<typeof readArt>) {
  try {
    localStorage.setItem(saveKey, JSON.stringify(save));
  } catch {
    /* session state remains playable */
  }
}
