import { consoleHardware } from "../game/consoleHardware";
import type { Locale } from "../i18n";
import { machineTitle, readConsole } from "../state/consoleSession";
import { getProgress, type LevelProgress } from "../state/storage";
import { homeText } from "./homeCopy";

/** The console also counts the opening repair. An installed, working half
 * adder repairs the console even if its owner skipped the opening mission. */
export function campaignSummary(locale: Locale, done: number, total: number, progress?: Record<string, LevelProgress>) {
  const fixed = readConsole().fixed || hasWorkingAdder((progress ?? getProgress()).half, locale);
  const complete = done + Number(fixed);
  return {
    fixed,
    complete,
    total: total + 1,
    title: machineTitle[locale],
    solved: homeText(locale, "puzzlesSolved", { done: complete, total: total + 1 }),
  };
}

function hasWorkingAdder(half: LevelProgress | undefined, locale: Locale) {
  return !!half && consoleHardware({ half }, false, locale).customSum;
}
