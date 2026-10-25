import type { Circuit, Part, Project, Wire } from "../model/types";

/*
 * Small boards for grading tests and the Gradescope examples: a full adder (right, wrong, misnamed),
 * a 4-bit counter and a loop that never settles. Built the way the editor stores them.
 */

type Pin = `${string}.${string}`;
type Spot = Pick<Part, "id" | "kind"> & Partial<Part>;

function board(name: string, parts: Spot[], wires: [Pin, Pin][]): Project {
  const placed: Part[] = parts.map((p, i) => ({ x: (i % 6) * 10, y: Math.floor(i / 6) * 8, rot: 0, props: {}, ...p }));
  const ws: Wire[] = wires.map(([from, to], i) => {
    const [fp, fpin] = from.split(".") as [string, string];
    const [tp, tpin] = to.split(".") as [string, string];
    return { id: `w${i}`, from: { part: fp, pin: fpin }, to: { part: tp, pin: tpin } };
  });
  const main: Circuit = { id: "c_main", name, parts: placed, wires: ws, notes: [] };
  return { id: `p_${name.replace(/\W+/g, "_")}`, name, main: main.id, circuits: { [main.id]: main }, updatedAt: 0 };
}

export function fullAdder(opts: { carryBug?: boolean; carryLabel?: string } = {}): Project {
  return board("Full adder", [
    { id: "a", kind: "switch", label: "A" },
    { id: "b", kind: "switch", label: "B" },
    { id: "cin", kind: "switch", label: "Cin" },
    { id: "x1", kind: "xor" },
    { id: "x2", kind: "xor" },
    { id: "n1", kind: "and" },
    { id: "n2", kind: "and" },
    { id: "o1", kind: "or" },
    { id: "s", kind: "led", label: "S" },
    { id: "cout", kind: "led", label: opts.carryLabel ?? "Cout" },
  ], [
    ["a.o", "x1.i0"], ["b.o", "x1.i1"],
    ["x1.o", "x2.i0"], ["cin.o", "x2.i1"], ["x2.o", "s.i"],
    ["a.o", "n1.i0"], ["b.o", "n1.i1"],
    ["x1.o", "n2.i0"], ["cin.o", "n2.i1"],
    ["n1.o", "o1.i0"], ["n2.o", "o1.i1"],
    [opts.carryBug ? "n1.o" : "o1.o", "cout.i"],
  ]);
}

/** A 4-bit counter: a register adding 1 every clock, RST clears it, EN holds it. */
export function counter4(opts: { clockPart?: boolean; stepBy?: number } = {}): Project {
  const clock = opts.clockPart === false ? { id: "clk", kind: "switch", label: "CLK" } : { id: "clk", kind: "clock", label: "CLK" };
  return board("Counter", [
    clock,
    { id: "rst", kind: "switch", label: "RST" },
    { id: "en", kind: "switch", label: "EN" },
    { id: "one", kind: "const", props: { bits: 4, value: opts.stepBy ?? 1 } },
    { id: "add", kind: "add", props: { bits: 4 } },
    { id: "reg", kind: "reg", props: { bits: 4 } },
    { id: "q", kind: "probe", label: "Q", props: { bits: 4 } },
  ], [
    ["reg.q", "add.a"], ["one.o", "add.b"], ["add.s", "reg.d"],
    ["clk.o", "reg.clk"], ["rst.o", "reg.clr"], ["en.o", "reg.en"], ["reg.q", "q.i"],
  ]);
}

/** EN=1 makes a NAND feed itself: 1 → 0 → 1 … forever. */
export function ringOscillator(): Project {
  return board("Ring", [
    { id: "en", kind: "switch", label: "EN" },
    { id: "g", kind: "nand" },
    { id: "y", kind: "led", label: "Y" },
  ], [["en.o", "g.i0"], ["g.o", "g.i1"], ["g.o", "y.i"]]);
}
