/**
 * Post-clear auto-advance — Steam flow: one beat ends, next starts without menu hunting.
 */

export const CLEAR_AUTO_ADVANCE_MS = 2800;

export function shouldAutoAdvanceClear(opts: {
  stayOnClear: boolean;
  nextId?: string | null;
  spineDone?: boolean;
}): boolean {
  if (opts.stayOnClear) return false;
  if (!opts.nextId) return false;
  if (opts.spineDone && !opts.nextId) return false;
  return true;
}

export function clearAdvanceLabel(secondsLeft: number, base: string): string {
  if (secondsLeft <= 0) return base;
  return `${base} · ${secondsLeft}`;
}
