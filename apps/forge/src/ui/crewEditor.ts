import { decode, IN_ADDR, ZERO } from "../cpu8/isa";
import type { CrewFrame, CrewMission } from "../game/signalCrew";

const edits: Record<string, { line: number; insert?: boolean; options: string[] }> = {
  read: { line: 1, options: ["LDI(1, R0)", "IN(R0)", "IN(R1)"] },
  mirror: { line: 2, options: [0, 1, 2, 3].map((n) => "LDI(" + n + ", R1)") },
  turn: { line: 3, insert: true, options: [1, 2, 3].map((n) => "ANDC(R0, " + n + ", R0)") },
  loop: { line: 1, options: [2, 3, 4, 5].map((n) => "LDI(" + n + ", R1)") },
  switch: { line: 2, insert: true, options: ["BEQ(R1, move)", "BNE(R1, move)"] },
};

// Guided edits only apply to the exact starter and its variants. Never
// replace a student's hand-written program or discard their comments.
export function guidedEdit(mission: CrewMission, source: string) {
  const edit = edits[mission.id];
  if (!edit) return;
  const options = edit.options.map((label) => {
    const lines = mission.starter.split("\n");
    lines.splice(edit.line - 1, edit.insert ? 0 : 1, label);
    return { label, code: lines.join("\n") };
  });
  if (source !== mission.starter && !options.some((entry) => entry.code === source)) return;
  return { options, line: edit.line };
}

export function flow(frame: CrewFrame, previous: CrewFrame | undefined) {
  const step = frame.step;
  if (!step || !previous || frame.fault) return;
  const { op, ra, rb, rc, lit } = decode(step.word);
  const a = previous.registers[ra] ?? 0;
  const b = previous.registers[rb] ?? 0;
  if (step.out !== undefined)
    return "R" + rc + " → OUT " + step.out + " → " + ["↑", "→", "↓", "←", "↻"][step.out];
  if (step.halted) return "HALT";
  if (op.format === "br" || op.format === "jmp") return "PC " + step.pc + " → " + frame.nextPc;
  if (step.mem?.kind === "write")
    return "R" + rc + " → RAM[" + step.mem.addr + "] = " + step.mem.value;
  if (!step.wrote) return;
  const out = step.wrote.value;
  const dest = " → R" + rc;
  if (step.mem?.addr === IN_ADDR) return "IN " + out + dest;
  if (step.mem) return "RAM[" + step.mem.addr + "] = " + out + dest;
  if (op.name === "SHR" || op.name === "SHL")
    return (
      a.toString(2).padStart(8, "0") +
      (op.name === "SHR" ? " ≫ " : " ≪ ") +
      (b & 7) +
      " = " +
      out.toString(2).padStart(8, "0") +
      dest
    );
  if (op.name === "ADDC") {
    if (ra === ZERO) return String(lit) + dest;
    return a + (lit < 128 ? " + " + lit : " − " + (256 - lit)) + " = " + out + dest;
  }
  if (["AND", "ANDC", "OR", "XOR"].includes(op.name)) {
    const rhs = op.name === "ANDC" ? lit : b;
    const width = Math.max(2, a.toString(2).length, rhs.toString(2).length);
    const bits = (v: number) => v.toString(2).padStart(width, "0");
    return (
      bits(a) +
      " " +
      (op.name === "ANDC" ? "AND" : op.name) +
      " " +
      bits(rhs) +
      " = " +
      bits(out) +
      dest
    );
  }
  return op.name + " " + out + dest;
}
