export function labCoachDockVisible(allowed: boolean, tabCount: number): boolean {
  return allowed && tabCount > 0;
}

export function labCoachShowApply(
  onApplyBoard: (() => void) | undefined,
  missionId: string | null | undefined,
): boolean {
  return !!onApplyBoard && !!missionId;
}
