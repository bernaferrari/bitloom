import type { Project } from "../model/types";
import type { Engine } from "../sim/engine";
import { frames, renderFrame, replayTo, type PixelFrame } from "./pixelTrace";
import type { Direction } from "./starCatch";

type Position = { ship: number; star: number; y: number; catches: number; misses: number };
export type Turn = {
  reference: Position;
  input: Direction;
  frame: PixelFrame;
  number: number;
  score: number;
  misses: number;
};
const history = new WeakMap<Project, Turn[]>();
const cursor = new WeakMap<Project, Turn>();
export const currentTurn = (p: Project) => cursor.get(p);
export const recentTurns = (p: Project): readonly Turn[] => history.get(p) ?? [];
export const canRewind = (p: Project) => currentTurn(p) !== recentTurns(p)[0];
// The program compares the ship ($2) with the star ($3) in Execute.
// Keep the sampled operands and the actual redirect, even if a faulty ALU
// disagrees with the independent reference game.
export function lastDecision(p: Project) {
  const turns = recentTurns(p);
  for (let i = turns.indexOf(currentTurn(p)!); i >= 0; i--) {
    const turn = turns[i]!;
    const compare = turn.frame.branches.find(({ word }) => word >>> 16 === 0x1443);
    if (compare) return { turn, compare, previous: turns[i - 1] };
  }
  return undefined;
}
export const finished = (turn: Turn) => turn.score >= 5 || turn.misses >= 3;

// Independent rules for checking the recorded output. These never write to
// the simulated machine. Only the two-bit direction travels to the keyboard.
function predict(previous: Position | undefined, input: Direction): Position {
  if (!previous) return { ship: 1, star: 2, y: 0, catches: 0, misses: 0 };
  const ship = Math.max(0, Math.min(3, previous.ship + (input === 1 ? -1 : input === 2 ? 1 : 0)));
  if (previous.y < 10) return { ...previous, ship, y: previous.y + 1 };
  const catches = previous.catches + Number(ship === previous.star);
  const misses = previous.misses + Number(ship !== previous.star);
  return { ship, catches, misses, star: (previous.star * 2 + catches + misses) % 4, y: 0 };
}
function referenceImage({ ship, star, y }: Position) {
  const rows = Array<number>(16).fill(0);
  for (const [i, mask] of [2, 7, 2].entries()) rows[y + i] = mask << (star * 4);
  rows[13] = 5 << (ship * 4);
  rows[14] = 15 << (ship * 4);
  return rows;
}
export function startGame(p: Project, sim: Engine) {
  history.set(p, []);
  cursor.delete(p);
  if (sim.slowmo) sim.setSlowmo(false);
  sim.reset();
  return nextTurn(p, sim, 0);
}
export function nextTurn(p: Project, sim: Engine, input: Direction) {
  const turns = history.get(p);
  if (!turns) throw Error("Start the game first.");
  const prev = currentTurn(p);
  if (prev && (prev.frame.fault || finished(prev))) return prev;
  if (prev && sim.ticks !== prev.frame.end) replayTo(sim, prev.frame.end, prev.frame);
  const reference = predict(prev?.reference, input);
  sim.setInput("keys", input);
  const frame = renderFrame(p, sim, referenceImage(reference), prev?.frame.expectedRegisters);
  const mem = sim.nodeByKey.get("fabric/ram")?.state.mem;
  const score = mem?.[18] ?? 0,
    misses = mem?.[19] ?? 0;
  if (score !== reference.catches || misses !== reference.misses)
    frame.fault ??= "Score mismatch. Inspect the CPU stores to bytes 72 and 76.";
  const turn = { reference, input, frame, score, misses, number: (prev?.number ?? 0) + 1 };
  if (prev) turns.splice(turns.indexOf(prev) + 1);
  turns.push(turn);
  cursor.set(p, turn);
  if (turns.length > 16) turns.shift();
  sim.notify();
  return turn;
}
export function rewind(p: Project, sim: Engine, number = (currentTurn(p)?.number ?? 0) - 1) {
  const turn = history.get(p)?.find((t) => t.number === number);
  if (!turn) return;
  cursor.set(p, turn);
  const { frame } = turn;
  frames.set(p, frame);
  replayTo(sim, frame.end, frame);
}
