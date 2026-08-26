import type { LabCoachSeqMemPanelsProps } from "./labCoachSeqMemTypes";

export function mutexSrPanelKeys(): readonly (keyof LabCoachSeqMemPanelsProps)[] {
  return [
    "tab",
    "locale",
    "missionId",
    "faceLiving",
    "status",
    "mutexSnap",
    "trafficSnap",
    "isTrafficMutex",
    "mutexLamps",
    "trafQ1",
    "trafQ0",
    "setMutexLamps",
    "setTrafQ1",
    "setTrafQ0",
    "priSnap",
    "priIn",
    "setPriIn",
    "srSnap",
    "srLatchSnap",
    "jkSnap",
    "srIsJk",
    "srS",
    "srR",
    "srQ",
    "jkJ",
    "jkK",
    "jkQ",
    "setSrS",
    "setSrR",
    "setSrQ",
    "setJkJ",
    "setJkK",
    "setJkQ",
  ];
}

export function romRingPanelKeys(): readonly (keyof LabCoachSeqMemPanelsProps)[] {
  return [
    "tab",
    "locale",
    "missionId",
    "faceLiving",
    "status",
    "romSnap",
    "romA",
    "romB",
    "romMem",
    "setRomA",
    "setRomB",
    "setRomMem",
    "ringSnap",
    "ringQ",
    "ringSi",
    "setRingQ",
    "setRingSi",
  ];
}

export function fpCpiSeqPanelKeys(): readonly (keyof LabCoachSeqMemPanelsProps)[] {
  return [
    "tab",
    "locale",
    "faceLiving",
    "status",
    "fpSnap",
    "fpCaseId",
    "setFpCaseId",
    "cpiSnap",
    "cpiScenario",
    "setCpiScenario",
    "seqQ",
    "seqD",
    "setSeqQ",
    "setSeqD",
  ];
}

export function pickPanelProps<K extends keyof LabCoachSeqMemPanelsProps>(
  p: LabCoachSeqMemPanelsProps,
  keys: readonly K[],
): Pick<LabCoachSeqMemPanelsProps, K> {
  const next = {} as Pick<LabCoachSeqMemPanelsProps, K>;
  for (const key of keys) next[key] = p[key];
  return next;
}
