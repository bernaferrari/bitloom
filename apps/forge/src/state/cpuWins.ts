import { tracks } from "../game/pixelRun";

export interface CpuRecord {
  source: string;
  instructions: number;
}

const key = (id: string, board: number) => "logigood:cpu-win:v1:" + id + ":" + board;
const volatile = new Map<string, CpuRecord>();

export function readCpuRecord(id: string, board: number): CpuRecord | undefined {
  const name = key(id, board);
  const fallback = volatile.get(name);
  if (fallback) return fallback;
  try {
    const score = JSON.parse(localStorage.getItem(name) ?? "null");
    if (
      score &&
      Number.isSafeInteger(score.instructions) &&
      score.instructions > 0 &&
      score.instructions <= 128 &&
      typeof score.source === "string" &&
      score.source.length > 0 &&
      score.source.length <= 4096
    )
      return score;
  } catch {
    // A corrupt or unavailable save shouldn't block the arcade.
  }
}

export function readCpuWins(): number {
  return tracks.filter((_, i) => readCpuRecord("main", i)).length;
}

/** Measure instructions executed through the last charge. Keep the first program in a tie. */
export function saveCpuRecord(id: string, board: number, record: CpuRecord) {
  const prior = readCpuRecord(id, board);
  if (prior && prior.instructions <= record.instructions) return false;
  const name = key(id, board);
  try {
    localStorage.setItem(name, JSON.stringify(record));
    volatile.delete(name);
  } catch {
    volatile.set(name, record);
  }
  return true;
}
