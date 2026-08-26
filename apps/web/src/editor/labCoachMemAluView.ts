export function labCoachPinLabel(name: string, value: unknown): string {
  return `${name}=${value}`;
}

export function labCoachShowAluCout(op: number): boolean {
  return op === 3;
}

export function labCoachAluLaneClass(on: boolean): string {
  return on ? "cs-chip cs-chip--xs cs-chip--on" : "cs-chip cs-chip--xs";
}

export function labCoachAluLaneIndex(i: number): 0 | 1 | 2 | 3 {
  return i as 0 | 1 | 2 | 3;
}
