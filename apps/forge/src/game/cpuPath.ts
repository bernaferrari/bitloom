import { levelById, type Level } from "./levels";
import type { Project } from "../model/types";

// Each CPU revision inherits the previous circuit. Keep this separate from
// earned chips, which are reusable parts that appear in the parts tray.
export function cpuPath(level: Level, ready: (id: string) => boolean = () => false) {
  const stages: Level[] = [];
  let part = level;
  while (part.cpu && part.carry && !ready(part.carry)) {
    const parent = levelById(part.carry);
    if (!parent) break;
    stages.unshift(parent);
    part = parent;
  }
  return stages;
}

// The return stack is consumed from its end. Jumping from Mini-Beta to First
// breath should visit both intervening upgrades on the way back.
export function withCpuReturns(level: Level, parents: string[]) {
  const target = levelById(parents.at(-1));
  if (!target?.cpu || !level.cpu) return parents;
  const path = cpuPath(target);
  const at = path.findIndex((part) => part.id === level.id);
  if (at < 0) return parents;
  return [
    ...parents,
    ...path
      .slice(at + 1)
      .reverse()
      .map((part) => part.id),
  ];
}

// Visiting a later mission early saves an empty board. Reopening that pristine
// board after solving the predecessor should bring the new circuit along.
// Never replace a draft with wires, notes, parts or moved pins.
export function pristineCpuBoard(stored: Project, fresh: Project) {
  const before = stored.circuits[stored.main],
    after = fresh.circuits[fresh.main];
  if (
    !before ||
    !after ||
    before.wires.length ||
    before.notes?.length ||
    before.parts.length !== after.parts.length
  )
    return false;
  if (Object.keys(stored.circuits).some((id) => id !== stored.main && !fresh.circuits[id]))
    return false;
  return before.parts.every((pin) =>
    after.parts.some(
      (p) =>
        p.id === pin.id &&
        p.kind === pin.kind &&
        p.x === pin.x &&
        p.y === pin.y &&
        p.rot === pin.rot &&
        p.label === pin.label,
    ),
  );
}
