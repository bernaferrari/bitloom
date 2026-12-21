import { crewMissions, testCrew } from "../game/signalCrew";

interface RecordEntry {
  source: string;
  size: number;
  cycles: number;
}
export interface CrewSave {
  index: number;
  drafts: string[];
  best: (RecordEntry | undefined)[];
  fastest: (RecordEntry | undefined)[];
}
const key = "logigood:signal-crew:v1";
const source = (value: unknown) =>
  typeof value === "string" && value.length <= 4096 ? value : undefined;

export function readCrew(): CrewSave {
  let data: Partial<CrewSave> | undefined;
  try {
    data = JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    /* storage unavailable */
  }
  const index = data?.index;
  const save: CrewSave = {
    index: 0,
    drafts: crewMissions.map((m, i) => source(data?.drafts?.[i]) ?? m.starter),
    best: crewMissions.map(() => undefined),
    fastest: crewMissions.map(() => undefined),
  };
  // A shared save carries programs, never trusted scores. Re-run both entries
  // and recover the correct ranking even when an old save has only one record.
  for (const i of crewMissions.keys()) {
    const entries = new Set([data?.best?.[i]?.source, data?.fastest?.[i]?.source]);
    for (const entry of entries) {
      const value = source(entry);
      if (!value) continue;
      const revised = crewRecord({ ...save, index: i }, value, testCrew(i, value));
      save.best = revised.best;
      save.fastest = revised.fastest;
    }
  }
  save.index =
    typeof index === "number" && Number.isInteger(index) && crewMissions[index] ? index : 0;
  return save;
}
export function saveCrew(data: CrewSave) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    /* use in-memory data */
  }
}
export function crewRecord(
  data: CrewSave,
  source: string,
  result: ReturnType<typeof testCrew>,
): CrewSave {
  if (!result.passed) return data;
  const { index } = data;
  const score = { source, size: result.size, cycles: result.cycles };
  const old = data.best[index];
  const fast = data.fastest[index];
  const shorter =
    !old || score.size < old.size || (score.size === old.size && score.cycles < old.cycles);
  const quicker =
    !fast || score.cycles < fast.cycles || (score.cycles === fast.cycles && score.size < fast.size);
  if (!shorter && !quicker) return data;
  const best = data.best.slice();
  const fastest = data.fastest.slice();
  if (shorter) best[index] = score;
  if (quicker) fastest[index] = score;
  return { ...data, best, fastest };
}
