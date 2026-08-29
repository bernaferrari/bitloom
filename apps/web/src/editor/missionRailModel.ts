import { highestClearedStageIndex, teachingSpineComplete } from "../lib/curriculumStages";

export function mergeCompletedIds(...lists: readonly (readonly string[] | undefined)[]): string[] {
  const out: string[] = [];
  for (const list of lists) {
    if (!list) continue;
    for (const id of list) out.push(id);
  }
  return out;
}

export function railSpineCleared(done: readonly string[]): boolean {
  const ids = [...done];
  return teachingSpineComplete(ids) || highestClearedStageIndex(ids) >= 6;
}

export function railFreePlaySupportTopic(cleared: boolean): "emptyEndgame" | "softlock" {
  return cleared ? "emptyEndgame" : "softlock";
}

export function railSessionMid(
  datasetMid: string | undefined,
  sessionMissionId: string | null | undefined,
  propMissionId: string | undefined,
): string | null {
  return datasetMid || sessionMissionId || propMissionId || null;
}

export function railHasBlink(done: readonly string[]): boolean {
  return done.includes("sf.blink");
}

export function railPollMark(
  mid: string | null | undefined,
  ok: string | null | undefined,
  epoch: number,
  celebrateActive: boolean,
): string {
  return `${mid || ""}|${ok || "0"}|${epoch}|${celebrateActive ? "1" : "0"}`;
}

export function railPollMs(): number {
  return 200;
}

export function railSessionEvent(): "cs:session" {
  return "cs:session";
}

export function railShouldClearCheck(
  okBit: string | undefined,
  checkOk: boolean | undefined,
): boolean {
  return okBit === "0" && !!checkOk;
}

export function railCompletedIds(
  sessionIds: readonly string[],
  propIds: readonly string[],
): readonly string[] {
  return sessionIds.length > 0 ? sessionIds : propIds;
}

export function railErrorHtml(message: string): string {
  return `<div class="p-3 text-[12px] text-red-300">${message}</div>`;
}
