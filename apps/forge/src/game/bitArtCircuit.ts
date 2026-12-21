import type { Project } from "../model/types";
import type { ChallengeGoal } from "../state/share";
import { uid } from "../state/store";
import { paint, plates, stock, type Op, type Plate } from "./bitArt";
import { fromDrawingCode, splitDrawing } from "./bitArtMaker";

export function artPlate(code: string) {
  if (/^gallery:(?:[1-9]|1[0-2])$/.test(code)) return plates[Number(code.slice(8)) - 1];
  const drawing = fromDrawingCode(code);
  if (drawing) return splitDrawing(drawing).plate;
}

// Challenge tables order the first switch as the most significant bit.
export function pixelRow(plate: Plate, pixel: number) {
  return plate.layers.reduce((n, layer) => 2 * n + layer[pixel]!, 0);
}

const inputLabel = (i: number) => String.fromCharCode(65 + i);

// The optional picture is a view of the stored truth table, never another
// source of results. Drop inconsistent art metadata on device or share loads.
export function matchesArtGoal(code: string, goal: ChallengeGoal) {
  const plate = artPlate(code);
  if (
    !plate ||
    plate.layers.length !== goal.inputs.length ||
    goal.inputs.some((io, i) => io.label !== inputLabel(i) || io.bits !== 1) ||
    goal.outputs.length !== 1 ||
    goal.outputs[0]!.bits !== 1 ||
    goal.outputs[0]!.label !== "Y"
  )
    return false;
  return plate.target.every((v, i) => goal.rows[pixelRow(plate, i)]?.[0] === v);
}

export function artGoal(plate: Plate, row: Op[], artCode: string): ChallengeGoal | undefined {
  const inputs = plate.layers.map((_, i) => ({ label: inputLabel(i), bits: 1 }));
  const values = Array.from<number | undefined>({ length: 2 ** inputs.length });
  plate.target.forEach((v, i) => {
    values[pixelRow(plate, i)] = v;
  });
  // Some hand-authored pictures never use a particular input combination.
  // Wait for a win before extending those rows with the player's own solution.
  if (values.includes(undefined) && !paint(plate, row).won) return;
  const rows = values.map((bit, index) => {
    if (bit !== undefined) return [bit];
    let y = index >> row.length;
    row.forEach((op, i) => {
      y = stock[op][2 * y + ((index >> (row.length - i - 1)) & 1)]!;
    });
    return [y];
  });
  return { inputs, outputs: [{ label: "Y", bits: 1 }], rows, artCode };
}

// Expand each layer into an ordinary switch. A − B uses visible NOT and AND
// gates so the drawing can be explored in both the 2D and 3D editors.
export function buildArtCircuit(row: Op[], name: string, repair = false): Project {
  const main = "c_main";
  const project: Project = {
    id: uid("p_"),
    name,
    main,
    updatedAt: Date.now(),
    circuits: {
      [main]: { id: main, name, parts: [], wires: [], notes: [] },
    },
  };
  const board = project.circuits[main]!;
  function part(kind: string, x: number, y: number, label?: string) {
    const id = uid("n_");
    board.parts.push({ id, kind, x, y, rot: 0, props: {}, label });
    return id;
  }
  function wire(from: string, to: string, pin: string) {
    board.wires.push({ id: uid("w_"), from: { part: from, pin: "o" }, to: { part: to, pin } });
  }
  let prev = part("switch", 0, 0, "A");
  let pin = 1;
  row.forEach((op, i) => {
    const x = 16 + 14 * i;
    const y = 8 * (i + 1);
    let b = part("switch", 0, y, inputLabel(i + 1));
    if (op === "anotb") {
      const invert = part("not", x - 8, y);
      wire(b, invert, "i0");
      b = invert;
    }
    pin = Math.round((pin + y + 1) / 2);
    const gate = part(op === "anotb" ? "and" : op, x, pin - 2);
    wire(prev, gate, "i0");
    wire(b, gate, "i1");
    prev = gate;
  });
  const output = part("led", 2 + 14 * (row.length + 1), pin - 1, "Y");
  if (!repair) wire(prev, output, "i");
  return project;
}
