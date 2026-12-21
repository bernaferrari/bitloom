import { controls } from "../game/consoleProgram";

// Only expose complete, linear recorder programs. Labels, branches, extra
// comments or alternate registers stay in the freeform editor, byte for byte.
export function readTape(source: string) {
  const lines = source.split("\n");
  if (lines.pop() !== "HALT()" || lines.length % 2) return;
  const moves: number[] = [];
  for (let i = 0; i < lines.length; i += 2) {
    const match = /^LDI\(([0-5]), R0\)$/.exec(lines[i]!);
    if (!match) return;
    const value = Number(match[1]);
    const send = lines[i + 1];
    if (send !== "OUT(R0)" && send !== namedOutput(value)) return;
    moves.push(value);
  }
  return moves;
}

function namedOutput(value: number) {
  return "OUT(R0)  | " + (value === 4 ? "flip" : value === 5 ? "undo" : controls[value]);
}

export function editTape(source: string, index: number, value?: number) {
  const lines = source.split("\n");
  const line = index * 2;
  if (value === undefined) lines.splice(line, 2);
  else {
    lines[line] = `LDI(${value}, R0)`;
    if (lines[line + 1] !== "OUT(R0)") lines[line + 1] = namedOutput(value);
  }
  return lines.join("\n");
}
