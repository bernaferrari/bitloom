export function labCoachRvHeading(title: string, op: string): string {
  return `${title} · ${op}`;
}

export function labCoachRvFunctHeading(op: string): string {
  return `RV · ${op}`;
}

export function labCoachPinLabel(name: string, value: unknown): string {
  return `${name}=${value}`;
}

export function labCoachRvLaneClass(on: boolean): string {
  return on ? "cs-chip cs-chip--xs cs-chip--on" : "cs-chip cs-chip--xs";
}

export function labCoachRvLaneName(lane: 0 | 1): "xor" | "or" {
  return lane === 0 ? "xor" : "or";
}

export function labCoachBranchLabel(): "branch" {
  return "branch";
}
