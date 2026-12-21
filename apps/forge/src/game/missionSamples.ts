import type { Level } from "./levels";
import { combos } from "./runner";

export interface Sample {
  input: string;
  output: string;
}
function signals(values: Record<string, number>) {
  return Object.entries(values)
    .map(([pin, n]) => pin + "=" + n)
    .join(" ");
}

/** Examples come from the same specification used to judge the board. */
export function missionSamples(level: Level): Sample[] {
  if (level.cpu)
    return level.cpu.programs.map((p) => ({
      input: p.name,
      output: p.src
        .split("\n")
        .map((s) => s.split("|")[0]!.trim())
        .filter(Boolean)
        .slice(0, 2)
        .join("\n"),
    }));
  if (level.steps) {
    const state: Record<string, number> = Object.fromEntries(
      level.inputs.map((pin) => [pin.label, 0]),
    );
    return level.steps.flatMap((s) => {
      Object.assign(state, s.set);
      return s.expect ? [{ input: signals(state), output: signals(s.expect) }] : [];
    });
  }
  const fn = level.fn;
  if (!fn || level.picture) return [];
  const rows = level.cases ?? combos(level.inputs);
  return rows.map((row) => {
    const output = fn(row);
    return {
      input: level.inputs.map((p, i) => p.label + "=" + row[i]).join(" "),
      output: level.outputs.map((p, i) => p.label + "=" + output[i]).join(" "),
    };
  });
}
