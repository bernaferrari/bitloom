export function freePlayTitleKey(cleared: boolean): string {
  return cleared
    ? "Spine cleared — sandbox open · Living Device free build"
    : "Blank board · Living Device";
}

export function freePlayBlurbKey(cleared: boolean): string {
  return cleared
    ? "Build machines freely, open electives, or re-run any lab on Living Device. Mission rail is optional now."
    : "First light is ready: connect A directly to Y, then run the machine.";
}

export function freePlayFirstLightId(): "sf.blink" {
  return "sf.blink";
}

export function freePlayBrowseId(): "sf.and" {
  return "sf.and";
}

export function freePlayElectiveIds(): readonly ["sf.ring3", "sf.meta-sync"] {
  return ["sf.ring3", "sf.meta-sync"];
}

export function freePlayPathQuizHref(): "/quiz?mode=path" {
  return "/quiz?mode=path";
}

export function pickMissionById<T extends { id: string }>(
  missions: readonly T[],
  id: string,
): T | undefined {
  return missions.find((x) => x.id === id);
}

export function pickElectiveMission<T extends { id: string }>(
  missions: readonly T[],
  done: readonly string[],
): T | undefined {
  const seen = new Set(done);
  for (const id of freePlayElectiveIds()) {
    const m = missions.find((x) => x.id === id);
    if (m) return m;
  }
  return missions.find((x) => !seen.has(x.id));
}

export function freePlaySandboxHint(): string {
  return "Your board is ready. Start with First light: connect A to Y, predict the light, then run the machine.";
}

export function hasFreePlayArch(onOpenArch: unknown): boolean {
  return typeof onOpenArch === "function";
}

export function selectOrFirst<T>(picked: T | undefined, fallback: T | undefined): T | undefined {
  return picked || fallback;
}
