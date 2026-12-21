import { runLevel } from "./runner";
import { levelById } from "./levels";
import { referenceProject } from "./typicalScores";
import { installedBoard, type Frame } from "./consoleHardware";
import type { getProgress } from "../state/storage";

export const routes = {
  sum: ["not", "and", "or", "xor", "half", "full", "adder4"],
  speed: ["chipit", "repeat4", "upgrade"],
  cpu: [
    "decode",
    "alu8",
    "regfile8",
    "pc8",
    "breath",
    "loops",
    "memio",
    "minibeta",
  ],
};
export type BuildRoute = keyof typeof routes;
type Progress = ReturnType<typeof getProgress>;
export function nextPart(route: BuildRoute, progress: Progress) {
  return routes[route].find((id) => !progress[id]);
}

// Remember the chosen destination independently of chapter progress.
const key = "logigood:guided-build:v1";
let active: BuildRoute | undefined;
export function readRoute() {
  try {
    const saved = localStorage.getItem(key);
    return saved && Object.hasOwn(routes, saved)
      ? (saved as BuildRoute)
      : undefined;
  } catch {
    return active;
  }
}
export function rememberRoute(route?: BuildRoute) {
  active = route;
  try {
    if (route) localStorage.setItem(key, route);
    else localStorage.removeItem(key);
  } catch {
    /* session only */
  }
}

// Snapshot each combinational circuit once, then reuse its truth table in
// every column. Higher-level chips own their internal wiring and dependencies.
export function calculatorDemo(progress: Progress, speed = false) {
  const installed: string[] = [];
  let fault: string | undefined;
  let delay: number | undefined;
  function table(id: string, size: number) {
    if (!progress[id]) return;
    const board = installedBoard(progress, id);
    if (!board) return;
    try {
      const result = runLevel(levelById(id)!, board);
      const rows = result.cases;
      if (
        result.pass &&
        rows.length === size &&
        rows.every((row) => !Object.values(row.got).includes("X"))
      ) {
        installed.push(id);
        if (speed && size === 512) delay = result.critical;
        return rows;
      }
    } catch {
      /* A damaged save may not compile. Leave it available for repair. */
    }
    fault ??= id;
    return;
  }
  let wide = speed
    ? (table("upgrade", 512) ?? table("repeat4", 512))
    : table("adder4", 256);
  const full = !wide && table(speed ? "chipit" : "full", 8);
  if (speed && !wide && !full) {
    const baseline = levelById("repeat4")!;
    const result = runLevel(baseline, referenceProject(baseline));
    wide = result.cases;
    delay = result.critical;
  }
  const half = !speed && !wide && !full && table("half", 4);
  const gate = (id: string) =>
    !wide && !speed && !full && !half && table(id, id === "not" ? 2 : 4);
  const xor = gate("xor"),
    and = gate("and");
  const or = !wide && !speed && !full && table("or", 4);
  const inv = !xor && gate("not");
  function read(rows: Frame[], inputs: Record<string, number>) {
    return rows.find((r) =>
      Object.entries(inputs).every(([k, v]) => r.inputs[k] === v),
    )!.got as Record<string, number>;
  }
  const invert = (A: number) => (inv ? read(inv, { A }).Y! : 1 - A);
  const both = (A: number, B: number) => (and ? read(and, { A, B }).Y! : A & B);
  const either = (A: number, B: number) => (or ? read(or, { A, B }).Y! : A | B);
  function pair(A: number, B: number) {
    if (half) return read(half, { A, B });
    const C = both(A, B);
    return {
      S: xor ? read(xor, { A, B }).Y! : both(either(A, B), invert(C)),
      C,
    };
  }
  function add(a: number, b: number) {
    if (wide) {
      if (!speed) {
        const row = read(wide, { A: a, B: b });
        return row.S! + 16 * row.C!;
      }
      const pins: Record<string, number> = { Cin: 0 };
      for (let i = 0; i < 4; i++) {
        pins["A" + i] = (a >> i) & 1;
        pins["B" + i] = (b >> i) & 1;
      }
      const row = read(wide, pins);
      return [0, 1, 2, 3].reduce(
        (sum, i) => sum + (row["S" + i]! << i),
        row.Cout! * 16,
      );
    }
    let carry = 0,
      sum = 0;
    for (let i = 0; i < 4; i++) {
      const A = (a >> i) & 1,
        B = (b >> i) & 1;
      if (full) {
        const row = read(full, { A, B, Cin: carry });
        sum |= row.S! << i;
        carry = row.Cout!;
      } else {
        const one = pair(A, B),
          two = pair(one.S!, carry);
        sum |= two.S! << i;
        carry = either(one.C!, two.C!);
      }
    }
    return sum + carry * 16;
  }
  return { installed, fault, add, delay };
}
