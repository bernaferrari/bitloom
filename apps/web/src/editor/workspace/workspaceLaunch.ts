export type WorkspaceLaunch = Readonly<{
  blank: boolean;
  freePlay: boolean;
  missionId: string | null;
  seed: string | null;
}>;

export function resolveWorkspaceLaunch(
  input: Readonly<{
    metadata: Readonly<Record<string, string>>;
    sessionFreePlay: boolean;
    sessionMissionId: string | null;
    sessionSeed: string | null;
  }>,
): WorkspaceLaunch {
  const missionId = input.sessionMissionId || input.metadata.missionId || null;
  const durableFreePlay = input.metadata.workspaceMode === "freeplay";
  const seedFreePlay = (input.sessionSeed === "blank" || input.sessionSeed === "or") && !missionId;
  const freePlay = !missionId && (durableFreePlay || input.sessionFreePlay || seedFreePlay);
  return {
    missionId,
    seed: input.sessionSeed,
    freePlay,
    blank: freePlay && (durableFreePlay || input.sessionFreePlay || input.sessionSeed === "blank"),
  };
}
