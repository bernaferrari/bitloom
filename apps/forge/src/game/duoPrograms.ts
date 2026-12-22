import type { Project } from "../model/types";
import { assembleRV, rvSource } from "./rvProgram";
import { writeRom } from "./pixelProgram";

export const sides = ["A", "B"] as const;
export type Side = (typeof sides)[number];
export const fetchId = (side: Side) => (side === "A" ? "ifetch" : "fetchB");
export const coreId = (side: Side) => (side === "A" ? "main" : "coreB");
export const duoExamples = new WeakSet<Project>();
export function isDuo(p: Project) {
  return (
    p.main === "duo" &&
    sides.every((s) =>
      p.circuits.duo?.parts.some((q) => q.id === s && q.props.circuit === coreId(s)),
    ) &&
    !!p.circuits.sharedBus &&
    !!p.circuits.localCache
  );
}
const increment = `lw t0, 0(zero)
addi t0, t0, 1
sw t0, 0(zero)`;
const race = increment + "\nebreak";
function lock(side: Side) {
  const me = side === "A" ? 0 : 1,
    other = 1 - me;
  return `# Peterson's protocol · core ${side}
addi t1, zero, 1
sw t1, ${4 + 4 * me}(zero)
addi t2, zero, ${other}
sw t2, 12(zero)
fence rw, rw
check:
lw t3, ${4 + 4 * other}(zero)
beq t3, zero, enter
lw t4, 12(zero)
beq t4, t2, check
enter:
${increment}
fence rw, rw
sw zero, ${4 + 4 * me}(zero)
ebreak`;
}
export const duoLessons = [
  {
    name: "Lost update",
    A: race,
    B: race,
    goal: "Each core adds one to the same counter. Follow the two reads before the writes.",
    address: 0,
    target: 2,
  },
  {
    name: "Take turns",
    A: increment + "\n# Signal that the counter is ready\nfence rw, rw\nsw t0, 4(zero)\nebreak",
    B: "wait:\nlw t1, 4(zero)\nbeq t1, zero, wait\nfence rw, rw\n" + race,
    goal: "B waits for A to publish the flag at byte 4 before reading the counter.",
    address: 0,
    target: 2,
  },
  {
    name: "Stale copy",
    A: `# Warm the cache
lw t0, 0(zero)
addi t1, zero, 5
wait:
addi t1, t1, -1
bne t1, zero, wait
lw t2, 0(zero)
sw t2, 8(zero)
ebreak`,
    B: `addi t0, zero, 42
nop
nop
sw t0, 0(zero)
ebreak`,
    goal: "A reads byte 0 twice. B changes it between reads. A copies its second result to byte 8.",
    address: 8,
    target: 42,
  },
  {
    name: "Peterson’s lock",
    A: lock("A"),
    B: lock("B"),
    goal: "Both cores compete for the counter. Bytes 4 and 8 announce interest. Byte 12 breaks a tie.",
    address: 0,
    target: 2,
  },
  {
    name: "Shared bytes",
    A: "addi t0, zero, 65\nsb t0, 0(zero)\nebreak",
    B: "addi t0, zero, 66\nsb t0, 1(zero)\nebreak",
    goal: "A and B write different bytes in one word. The result is 0x4241, or AB in little-endian order.",
    address: 0,
    target: 0x4241,
  },
];
export function duoSource(p: Project, side: Side) {
  const rom = p.circuits[fetchId(side)];
  if (!rom) return "";
  return rvSource({ ...p, circuits: { ...p.circuits, ifetch: rom } });
}
export function duoProgram(p: Project, pair: Record<Side, string>) {
  let next = p;
  for (const s of sides) {
    const key = fetchId(s);
    try {
      const words = assembleRV(pair[s]);
      next = writeRom(next, key, "program", words);
      const rom = next.circuits[key]!.parts.find((q) => q.id === "program" && q.kind === "rom");
      if (!rom) throw Error("Restore the program ROM.");
      rom.props.assembly = pair[s];
    } catch (e) {
      throw Error("Core " + s + " · " + (e instanceof Error ? e.message : "Check the program."));
    }
  }
  return next;
}
