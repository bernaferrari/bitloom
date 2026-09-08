export function isFirstMachineCircuit(
  metadata: Readonly<Record<string, string>>,
  circuitId?: string,
): boolean {
  return (
    !!circuitId &&
    metadata.experience === "play" &&
    metadata.playFirstMachineCircuitId === circuitId
  );
}

export type WorkspaceLaunch = Readonly<{
  blank: boolean;
  freePlay: boolean;
  missionId: string | null;
  seed: string | null;
}>;

export function resolveWorkspaceLaunch(
  input: Readonly<{
    metadata: Readonly<Record<string, string>>;
    circuitId?: string;
    sessionFreePlay: boolean;
    sessionMissionId: string | null;
    sessionSeed: string | null;
  }>,
): WorkspaceLaunch {
  if (isFirstMachineCircuit(input.metadata, input.circuitId))
    return { blank: false, freePlay: true, missionId: null, seed: null };
  const savedPlayMission = input.circuitId && input.metadata.experience === "play"
    ? input.metadata[`playMission:${input.circuitId}`] : undefined;
  if (savedPlayMission) return { blank: false, freePlay: false, missionId: savedPlayMission, seed: null };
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
