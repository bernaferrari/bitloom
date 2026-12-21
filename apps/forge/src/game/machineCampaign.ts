import type { Locale } from "../i18n";
import { getProgress } from "../state/storage";
import { milestones } from "./machineMilestones";
import { puzzleSequence } from "./puzzleOrder";

export interface MachineChapter {
  id: string;
  title: string;
  goal: string;
  levels: string[];
}

const sequence = puzzleSequence();

export function machineChapters(locale: Locale): MachineChapter[] {
  return milestones.map((milestone, i) => {
    const [title, goal] = milestone[locale];
    const levels = sequence.filter((stop) => stop.chapter === i).map(({ level }) => level.id);
    return { id: milestone.id, title, goal, levels };
  });
}

export const chapters = machineChapters("en");

/** Keep this a read through the game's save format. Visiting or starting a
 * puzzle must never earn its checkmark. Skip unknown IDs from other saves. */
export function completedLevels(): Set<string> {
  const progress = getProgress();
  return new Set(sequence.filter(({ level }) => progress[level.id]).map(({ level }) => level.id));
}

export { puzzleCodeOf as missionCode } from "./puzzleOrder";
