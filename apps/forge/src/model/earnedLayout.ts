import type { Level } from "../game/levels";
import { chipIdFor } from "../game/runner";
import { dependsOn } from "./chipDependencies";
import { LIBRARY, partGeom } from "./library";
import type { Circuit, Part, Project, Wire } from "./types";

type Slot = [name: string, chip: string];
type Plan = { columns: Slot[][]; links: [string, string][] };

// Each column uses chips already in this project. Only the bus adapters and
// the initial zero are primitives. Leave the defining connections to the player.
const plans = {
  mux: {
    columns: [
      [["invert", "not"]],
      [
        ["left", "and"],
        ["right", "and"],
      ],
      [["join", "or"]],
    ],
    links: [
      ["S", "invert.A"],
      ["A", "left.A"],
      ["B", "right.A"],
      ["left.Y", "join.A"],
      ["right.Y", "join.B"],
      ["join.Y", "Y"],
    ],
  },
  dec2: {
    columns: [
      [
        ["high", "dec1"],
        ["low", "dec1"],
      ],
      [
        ["d0", "and"],
        ["d1", "and"],
        ["d2", "and"],
        ["d3", "and"],
      ],
    ],
    links: [
      ["A1", "high.A"],
      ["A0", "low.A"],
      ["d0.Y", "Y0"],
      ["d1.Y", "Y1"],
      ["d2.Y", "Y2"],
      ["d3.Y", "Y3"],
    ],
  },
  half: {
    columns: [
      [
        ["xor", "xor"],
        ["and", "and"],
      ],
    ],
    links: [
      ["A", "xor.A"],
      ["B", "xor.B"],
      ["A", "and.A"],
      ["B", "and.B"],
    ],
  },
  full: {
    columns: [
      [["first", "half"]],
      [
        ["second", "half"],
        ["join", "or"],
      ],
    ],
    links: [
      ["A", "first.A"],
      ["B", "first.B"],
      ["Cin", "second.B"],
      ["second.S", "S"],
      ["join.Y", "Cout"],
    ],
  },
  adder4: {
    columns: [
      [
        ["zero", "const"],
        ["a", "split"],
        ["b", "split"],
      ],
      [
        ["f0", "full"],
        ["f1", "full"],
        ["f2", "full"],
        ["f3", "full"],
      ],
      [["sum", "merge"]],
    ],
    links: [
      ["A", "a.i"],
      ["B", "b.i"],
      ["sum.o", "S"],
      ["zero.o", "f0.Cin"],
      ...[0, 1, 2, 3].flatMap((i): [string, string][] => [
        [`a.b${i}`, `f${i}.A`],
        [`b.b${i}`, `f${i}.B`],
        [`f${i}.S`, `sum.b${i}`],
      ]),
    ],
  },
  flipflop: {
    columns: [
      [
        ["first", "dlatch"],
        ["invert", "not"],
      ],
      [["second", "dlatch"]],
    ],
    links: [
      ["D", "first.D"],
      ["first.Q", "second.D"],
      ["second.Q", "Q"],
      ["CLK", "invert.A"],
    ],
  },
  reg1: {
    columns: [[["choose", "mux"]], [["store", "flipflop"]]],
    links: [
      ["CLK", "store.CLK"],
      ["store.Q", "Q"],
      ["choose.Y", "store.D"],
      ["LD", "choose.S"],
    ],
  },
} satisfies Record<string, Plan>;

export type EarnedLesson = keyof typeof plans;
export function earnedLesson(id: string): id is EarnedLesson {
  return Object.hasOwn(plans, id);
}

const prefix = "earned_";
export function usesEarnedLayout(circuit: Circuit) {
  return (
    circuit.parts.some((p) => p.id.startsWith(prefix)) ||
    circuit.wires.some((w) => w.id.startsWith(prefix))
  );
}

/** Assemble an optional starting board as a single edit. Never displace existing work. */
export function earnedLayout(level: Level, project: Project): Circuit | undefined {
  if (!earnedLesson(level.id) || project.levelId !== level.id || project.sandbox) return;
  const board = project.circuits[project.main];
  if (
    !board ||
    board.wires.length ||
    board.notes.length ||
    board.parts.some((p) => !p.locked || !LIBRARY[p.kind]?.boundary)
  )
    return;
  const plan: Plan = plans[level.id];
  const parts: Part[] = [];
  const wires: Wire[] = [];
  let x = 0;
  const space = level.id === "adder4" ? 8 : 4;
  for (const column of plan.columns) {
    const start = parts.length;
    let y = 0,
      width = 0;
    for (const [name, type] of column) {
      const part: Part = { id: prefix + name, kind: "chip", props: {}, x, y, rot: 0 };
      if (type === "split" || type === "merge" || type === "const") {
        if (!level.allowed.includes(type)) return;
        part.kind = type;
        part.props = type === "const" ? { bits: 1, value: 0 } : { bits: 4 };
      } else {
        const id = chipIdFor(type);
        if (
          !level.chips.includes(type) ||
          !project.circuits[id]?.isChip ||
          dependsOn(project.circuits, id, board.id)
        )
          return;
        part.props.circuit = id;
      }
      const g = partGeom(part, project);
      width = Math.max(width, g.w);
      y += g.h + 3;
      parts.push(part);
    }
    for (const part of parts.slice(start)) part.y -= Math.floor((y - 3) / 2);
    x += width + space;
  }
  const center = Math.floor((x - space) / 2);
  for (const part of parts) part.x -= center;
  for (const pin of board.parts) {
    const input = LIBRARY[pin.kind]?.boundary === "input";
    parts.push({
      ...pin,
      x: input ? -center - 4 - partGeom(pin, project).w : x - center - space + 4,
    });
  }
  const endpoint = (key: string, dir: "in" | "out") => {
    const [name, label] = key.split(".");
    const part = parts.find((p) => (label ? p.id === prefix + name : p.label === name));
    if (!part) return;
    const pin = partGeom(part, project).pins.find(
      (p) => p.dir === dir && (!label || (part.kind === "chip" ? p.label : p.id) === label),
    );
    if (pin) return { part: part.id, pin: pin.id };
  };
  for (const [a, b] of plan.links) {
    const from = endpoint(a, "out"),
      to = endpoint(b, "in");
    if (!from || !to) return;
    wires.push({ id: prefix + "w" + wires.length, from, to });
  }
  return { ...board, parts, wires };
}
