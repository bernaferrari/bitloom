export function labCoachRvMode(decodeLane: boolean): "lanes" | "funct" {
  return decodeLane ? "lanes" : "funct";
}

export function labCoachRvLaneOn(s: number, lane: 0 | 1): boolean {
  return s === lane;
}

export function labCoachRvNibble(v: number): number {
  return v & 15;
}

export function labCoachHsBit(on: boolean): 0 | 1 {
  return on ? 1 : 0;
}

export function labCoachHsPhaseTitle(phase: string): string {
  return `Handshake · ${phase.toUpperCase()}`;
}
