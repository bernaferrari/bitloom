import { referenceBoard, machineKind, machineNames, machinePin } from "./machineWorkbench";
import { assessConnection, resolveConnectionPort, samePin } from "../model/connection";
import { partGeom } from "../model/library";
import type { Circuit, PinRef, Project, Wire } from "../model/types";
import { instruction, registerName, sumProgram } from "./mips";
import { buildMipsDatapath } from "./mipsDatapath";
import { iOps, rOps } from "./mipsCodes";

export const operations: Record<string, string> = {
  addiu: "Add a number",
  addu: "Add two registers",
  subu: "Subtract",
  and: "Bitwise AND",
  or: "Bitwise OR",
  xor: "Bitwise XOR",
  lw: "Read memory",
  sw: "Write memory",
  beq: "Jump if equal",
  bne: "Jump if different",
};

export type EditFields = Pick<
  ReturnType<typeof instruction>,
  "mnemonic" | "rs" | "rt" | "rd" | "imm"
>;
export function encodeInstruction({ mnemonic, rs, rt, rd, imm }: EditFields) {
  if (![rs, rt, rd].every((n) => Number.isInteger(n) && n >= 0 && n < 32)) return null;
  const fn = Object.entries(rOps).find(([, name]) => name === mnemonic);
  if (fn) return ((rs << 21) | (rt << 16) | (rd << 11) | Number(fn[0])) >>> 0;
  const op = Object.entries(iOps).find(([, name]) => name === mnemonic);
  if (!op || !Number.isInteger(imm) || imm < -32768 || imm > 32767) return null;
  return ((Number(op[0]) << 26) | (rs << 21) | (rt << 16) | (imm & 65535)) >>> 0;
}

// Change only the selected word. Preserve other words and the original separators.
export function editWord(circuit: Circuit, index: number, word: number): Circuit {
  return {
    ...circuit,
    parts: circuit.parts.map((part) => {
      if (part.id !== "program") return part;
      let n = 0;
      const data = String(part.props.data).replace(/[^\s,]+/g, (token) =>
        n++ === index ? word.toString(16).padStart(8, "0") : token,
      );
      return { ...part, props: { ...part.props, data } };
    }),
  };
}

export function sumStart(program: number[]) {
  const count = program[0]! & 65535;
  return count > 0 &&
    count <= 32767 &&
    program.length === sumProgram.length &&
    program[0]! >>> 16 === sumProgram[0]! >>> 16 &&
    sumProgram.slice(1).every((word, i) => program[i + 1] === word)
    ? count
    : 0;
}

export function programGoal(program: number[]) {
  const first = instruction(program[0] ?? 0);
  if (first.op === 9 && !first.rs && first.rt)
    return "Start by setting " + registerName(first.rt) + " to " + first.imm + ".";
  return "Step through the program to see what changes.";
}

const names: Record<string, string> = {
  bank: "Registers",
  writeback: "Write back",
  fields: "Decode",
  arithmetic: "ALU",
  pc: "Program counter",
  ram: "Memory",
  program: "Program",
  branch: "Branch",
  offset: "Offset",
  k0: "One",
  k1: "Next address",
  k2: "Jump target",
  k3: "Next PC",
  address: "Byte address",
  index: "Word address",
  clock: "Clock",
  PC: "Address display",
};
const pins: Record<string, string> = {
  "bank.WD": "new value",
  "bank.A": "first value",
  "bank.B": "second value",
  "bank.IR": "instruction",
  "arithmetic.Y": "result",
  "arithmetic.A": "first value",
  "arithmetic.B": "second value",
  "arithmetic.IMM": "number",
  "writeback.o": "result",
  "k3.o": "address",
  "writeback.d0": "calculation",
  "writeback.d1": "memory value",
  "writeback.s": "source select",
  "writeback.q": "result",
  "fields.IMM": "number",
  "fields.WORD": "instruction",
  "ram.d": "data in",
  "ram.q": "data out",
  "ram.we": "write enable",
  "ram.a": "address",
  "program.q": "instruction",
  "program.a": "address",
  "pc.d": "next address",
  "pc.q": "address",
  "k3.q": "address",
};
export const unitName = (part: string) => names[part] ?? part;
export const pinKey = (pin: PinRef) => pin.part + "." + pin.pin;
export function pinTitle(project: Project, pin: PinRef) {
  const port = resolveConnectionPort(project, project.circuits[project.main]!, pin);
  if (machineKind(project))
    return (
      (machineNames[pin.part] ?? port?.partName ?? pin.part) + " · " + machinePin(pin.part, pin.pin)
    );
  const part = names[pin.part] ?? port?.partName ?? pin.part;
  return part + " · " + (pins[pinKey(pin)] ?? port?.pinName ?? pin.pin);
}

let original: Circuit | undefined;
function reference(project?: Project) {
  const board = project && referenceBoard(project);
  if (board) return board;
  if (!original) {
    const example = buildMipsDatapath();
    original = example.circuits[example.main]!;
  }
  return original;
}
export function referenceWire(key: string, project?: Project) {
  return reference(project).wires.find((w) => pinKey(w.to) === key);
}
export function connections(project: Project) {
  const c = project.circuits[project.main]!;
  return reference(project).wires.map((expected) => {
    const current = c.wires.find((w) => samePin(w.to, expected.to));
    const changed = !current || !samePin(current.from, expected.from);
    const canRestore = changed && assessConnection(project, c, expected.from, expected.to).ok;
    return { expected, current, changed, canRestore };
  });
}

export function compatibleSources(project: Project, to: PinRef) {
  const c = project.circuits[project.main]!;
  return c.parts.flatMap((part) =>
    partGeom(part, project)
      .pins.filter((pin) => pin.dir === "out")
      .map((pin) => ({ part: part.id, pin: pin.id }))
      .filter((from) => assessConnection(project, c, from, to).ok),
  );
}

// Only the chosen input can change. Keep a custom layout, labels and unrelated fan-out intact.
export function replaceInput(
  project: Project,
  to: PinRef,
  from: PinRef | null,
  newId: string,
  prior?: Wire,
) {
  const c = project.circuits[project.main]!;
  const prev = c.wires.filter((w) => samePin(w.to, to));
  if (prev.length > 1 || (from && !assessConnection(project, c, from, to).ok)) return c;
  if ((!from && !prev.length) || (from && prev[0] && samePin(prev[0].from, from))) return c;
  const wires = c.wires.filter((w) => !samePin(w.to, to));
  if (from) {
    const id = prev[0]?.id ?? newId;
    const stored = prior && samePin(prior.from, from) && samePin(prior.to, to) ? prior : undefined;
    const stock = reference(project);
    const unmoved = [from.part, to.part].every((id) => {
      const before = stock.parts.find((p) => p.id === id),
        now = c.parts.find((p) => p.id === id);
      return before && now && before.x === now.x && before.y === now.y && before.rot === now.rot;
    });
    const via =
      stored?.via ??
      (unmoved
        ? stock.wires.find((w) => samePin(w.to, to) && samePin(w.from, from))?.via
        : undefined);
    wires.push({ ...stored, id, from, to, ...(via ? { via } : {}) });
  }
  return { ...c, wires };
}
