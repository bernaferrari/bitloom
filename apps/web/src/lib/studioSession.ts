import type { MissionCheck } from "./missions";

export type StudioSession = {
  missionId: string | null;
  check: MissionCheck | null;
  completedIds: string[];
  predictionLocked: boolean;
  prediction?: Record<string, "0" | "1">;
  blueprintMode: boolean;
  cmosForgeOpened: boolean;
  __id?: number;
};

declare global {
  // eslint-disable-next-line no-var
  var __csSessionData: StudioSession | undefined;
  // eslint-disable-next-line no-var
  var __csSessionSeq: number | undefined;
}

function data(): StudioSession {
  if (!globalThis.__csSessionData) {
    globalThis.__csSessionSeq = (globalThis.__csSessionSeq ?? 0) + 1;
    globalThis.__csSessionData = {
      missionId: null,
      check: null,
      completedIds: [],
      predictionLocked: false,
      blueprintMode: false,
      cmosForgeOpened: false,
      __id: globalThis.__csSessionSeq,
    };
  }
  return globalThis.__csSessionData;
}

export function getStudioSession(): StudioSession {
  return data();
}

export function resetStudioSession(): void {
  globalThis.__csSessionData = {
    missionId: null,
    check: null,
    completedIds: [],
    predictionLocked: false,
    blueprintMode: false,
    cmosForgeOpened: false,
    __id: (globalThis.__csSessionSeq = (globalThis.__csSessionSeq ?? 0) + 1),
  };
  try {
    document.documentElement.dataset.sessionMid = "";
    document.documentElement.dataset.sessionOk = "0";
    document.documentElement.dataset.cmosOpen = "0";
    window.dispatchEvent(
      new CustomEvent("cs:session", { detail: { ...globalThis.__csSessionData } }),
    );
  } catch {
    /* */
  }
}

export function patchSession(p: Partial<StudioSession>) {
  const d = data();
  Object.assign(d, p);
  try {
    (window as any).__csLastCheck = d.check;
    document.documentElement.dataset.sessionMid = d.missionId ?? "";
    document.documentElement.dataset.sessionOk = d.check?.ok ? "1" : "0";
    document.documentElement.dataset.sessionId = String(d.__id ?? 0);
    document.documentElement.dataset.sessionPatch = String(
      (Number(document.documentElement.dataset.sessionPatch || "0") || 0) + 1,
    );
    window.dispatchEvent(new CustomEvent("cs:session", { detail: { ...d } }));
  } catch {
    /* ignore */
  }
}

export function markCmosForgeOpened(): void {
  patchSession({ cmosForgeOpened: true });
  try {
    document.documentElement.dataset.cmosOpen = "1";
  } catch {
    /* */
  }
}

export function hasCmosForgeOpened(): boolean {
  if (data().cmosForgeOpened) return true;
  try {
    return document.documentElement.dataset.cmosOpen === "1";
  } catch {
    return false;
  }
}
