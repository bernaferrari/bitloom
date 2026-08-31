import { createEffect, createSignal, onCleanup, onMount } from "solid-js";
import { CLEAR_AUTO_ADVANCE_MS, shouldAutoAdvanceClear } from "../lib/clearAdvance";
import type { MissionClearedState } from "./boardOverlayModels";

export function defaultStayOnClear(storage: Pick<Storage, "getItem"> | null): boolean {
  // Reading a result is part of the lesson. Auto-advance remains available as
  // an explicit preference, but a new learner should never lose a completion
  // card before choosing what happens next.
  return storage?.getItem("circuit-studio.stayOnClear") !== "0";
}

export type StudioClearAdvancePorts = Readonly<{
  clearedToast: () => MissionClearedState | null;
  setClearedToast: (next: MissionClearedState | null) => void;
  stayOnClear: () => boolean;
  /** Deferred mission open — wired after openMissionById exists via clearAdvanceApi. */
  openDeferred: (id: string, opts?: { forceSeed?: boolean }) => void;
}>;

export interface StudioClearAdvanceActions {
  clearAdvanceLeft: () => number;
  runClearAdvance(nextId: string): void;
  startClearAdvance(nextId: string | undefined): void;
  clearClearAdvance(): void;
}

/**
 * Post-clear auto-advance timer (verbatim move of the App wiring block):
 * counts down to the next lab, honors stay-on-clear, and advances on Enter.
 */
export function createStudioClearAdvanceActions(
  p: StudioClearAdvancePorts,
): StudioClearAdvanceActions {
  const [clearAdvanceLeft, setClearAdvanceLeft] = createSignal(0);
  let clearAdvanceTimer: ReturnType<typeof setInterval> | undefined;
  let clearAdvanceDeadline = 0;

  const clearClearAdvance = () => {
    if (clearAdvanceTimer) {
      clearInterval(clearAdvanceTimer);
      clearAdvanceTimer = undefined;
    }
    clearAdvanceDeadline = 0;
    setClearAdvanceLeft(0);
  };

  const runClearAdvance = (nextId: string) => {
    clearClearAdvance();
    p.setClearedToast(null);
    p.openDeferred(nextId, { forceSeed: true });
  };

  const startClearAdvance = (nextId: string | undefined) => {
    clearClearAdvance();
    if (!shouldAutoAdvanceClear({ stayOnClear: p.stayOnClear(), nextId: nextId ?? null })) return;
    if (!nextId) return;
    clearAdvanceDeadline = Date.now() + CLEAR_AUTO_ADVANCE_MS;
    setClearAdvanceLeft(Math.ceil(CLEAR_AUTO_ADVANCE_MS / 1000));
    clearAdvanceTimer = setInterval(() => {
      const leftMs = clearAdvanceDeadline - Date.now();
      if (leftMs <= 0) {
        const toast = p.clearedToast();
        const id = toast?.nextId ?? nextId;
        clearClearAdvance();
        if (id) runClearAdvance(id);
        return;
      }
      setClearAdvanceLeft(Math.max(1, Math.ceil(leftMs / 1000)));
    }, 200);
  };

  createEffect(() => {
    const t = p.clearedToast();
    const stay = p.stayOnClear();
    if (!t?.nextId || stay) {
      clearClearAdvance();
      return;
    }
    startClearAdvance(t.nextId);
  });

  onCleanup(() => clearClearAdvance());

  // clear-advance-enter: Enter skips the countdown (Steam flow beat-to-beat).
  if (typeof window !== "undefined") {
    onMount(() => {
      const onClearEnter = (e: KeyboardEvent) => {
        if (e.key !== "Enter" || e.repeat) return;
        const toast = p.clearedToast();
        if (!toast?.nextId) return;
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement)?.isContentEditable)
          return;
        e.preventDefault();
        runClearAdvance(toast.nextId);
      };
      window.addEventListener("keydown", onClearEnter);
      onCleanup(() => window.removeEventListener("keydown", onClearEnter));
    });
  }

  return { clearAdvanceLeft, runClearAdvance, startClearAdvance, clearClearAdvance };
}
