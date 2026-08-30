export function missionWantsTimedPath(id: string | null | undefined): boolean {
  if (!id) return false;
  return (
    id === "sf.timing-delay" ||
    id === "sf.setup-hold" ||
    id === "sf.setup-live" ||
    id === "sf.reg-hold" ||
    id === "sf.edge-rise" ||
    id === "sf.pipe-hazard" ||
    id === "sf.factory-crossroads" ||
    /timing|setup|hold|edge-rise|pipe-hazard/i.test(id)
  );
}

export function isBlueprintDeskMission(mission: {
  scaffold?: string | undefined;
  kind?: string | undefined;
  track?: string | undefined;
}): boolean {
  return (
    mission.scaffold === "blueprint" ||
    mission.kind === "static_cert" ||
    mission.kind === "design_review" ||
    mission.track === "explain"
  );
}

export function pocketStampPosition(existingCount: number): { x: number; y: number } {
  return {
    x: 180 + (existingCount % 5) * 40,
    y: 180 + Math.floor(existingCount / 5) * 36,
  };
}

export function nudgeSelectionDelta(
  direction: "left" | "right" | "up" | "down",
  multiplier: number,
  grid: number,
): { dx: number; dy: number } {
  const step = grid * multiplier;
  return {
    dx: direction === "left" ? -step : direction === "right" ? step : 0,
    dy: direction === "up" ? -step : direction === "down" ? step : 0,
  };
}

export function postWireActionStatus(
  kind: "boss-living" | "boss-static" | "complete" | "predict" | "fail" | null,
):
  | "status.livingHalfCleared"
  | "status.staticFinaleQuest"
  | "status.connectedHolds"
  | "status.connectedMatches"
  | null {
  if (kind === "boss-living") return "status.livingHalfCleared";
  if (kind === "boss-static") return "status.staticFinaleQuest";
  if (kind === "complete") return "status.connectedHolds";
  if (kind === "predict") return "status.connectedMatches";
  return null;
}

export function missionUiSessionPatch(
  id: string,
  requirePrediction: boolean,
  scaffold?: string,
  kind?: string,
): {
  missionId: string;
  check: null;
  cmosForgeOpened?: false;
  predictionLocked: boolean;
  blueprintMode: boolean;
} {
  return {
    missionId: id,
    check: null,
    ...(id === "sf.cmos-inv" ? { cmosForgeOpened: false as const } : {}),
    predictionLocked: !requirePrediction,
    blueprintMode: scaffold === "blueprint" || kind === "static_cert",
  };
}

export function shouldResetCmosOnOpen(id: string): boolean {
  return id === "sf.cmos-inv";
}

export function shouldOpenArchLab(id: string): boolean {
  return id === "sf.rv32i-sum";
}

export function shouldPromoteTimingCoach(coach: { code?: string; level?: string } | null): boolean {
  return !!coach && (coach.code === "setup" || coach.code === "hold" || coach.level === "blocked");
}

export function clockEdgeStatusLine(
  edgeLabel: string,
  coach: { code?: string; level?: string; blurb?: string } | null,
): string {
  // MIT timing literacy: promote setup/hold coach into status (not only HUD chips).
  if (shouldPromoteTimingCoach(coach) && coach?.blurb) return `${edgeLabel} \u00b7 ${coach.blurb}`;
  return edgeLabel;
}

export function scaffoldBannerTone(id: string, probesOnly: boolean): "violet" | "amber" | "sky" {
  if (id === "blueprint" || id === "timed") return "violet";
  if (id === "limited" || probesOnly) return "amber";
  return "sky";
}

export function scaffoldBannerBody(input: {
  allowSim: boolean;
  liveValues: boolean;
  requirePrediction: boolean;
  whyEnabled: boolean;
  live: string;
  probes: string;
  frozen: string;
  predict: string;
  whyOff: string;
}): string {
  return (
    (input.allowSim ? (input.liveValues ? input.live : input.probes) : input.frozen) +
    (input.requirePrediction ? input.predict : "") +
    (input.whyEnabled ? "" : input.whyOff)
  );
}

export function nextNamedVersions<T>(current: readonly T[], next: T, limit = 24): T[] {
  return [next, ...current].slice(0, limit);
}
