export function labCoachSrKind(isJk: boolean): "jk" | "sr" {
  return isJk ? "jk" : "sr";
}

export function labCoachJkArmNote(): string {
  return "J=K=1 toggle armed";
}

export const MUTEX_LAMP_KEYS = ["g", "y", "r"] as const;
export type MutexLampKey = (typeof MUTEX_LAMP_KEYS)[number];

export function labCoachRomActiveAttr(active: boolean | undefined): "1" | "0" {
  return active ? "1" : "0";
}

export function labCoachRomXorNote(): string {
  return "Loaded A XOR B LUT";
}

export function labCoachRingTitle(title: string | undefined): string {
  return title || "Ring";
}

export function labCoachRingHotLabel(oneHot: boolean, popcount: number): string {
  return oneHot ? "one-hot" : `pop ${popcount}`;
}

export function labCoachRingOneHotAttr(oneHot: boolean | undefined): "1" | "0" {
  return oneHot ? "1" : "0";
}

export function labCoachRingPosedgeNote(): string {
  return "Posedge";
}

export function labCoachRingSeedNote(): string {
  return "Seeded one-hot 100";
}

export function labCoachSeqMatches(d: 0 | 1, q: 0 | 1): boolean {
  return d === q;
}

export function labCoachSeqToggle(v: 0 | 1): 0 | 1 {
  return v ? 0 : 1;
}

export function labCoachMutexLegalNote(): string {
  return "Legal one-hot walk";
}

export function labCoachMutexMultiNote(): string {
  return "Multi-hot bug";
}

export function labCoachTrafficNextNote(): string {
  return "Next traffic phase";
}

export function labCoachMutexBugLabel(): string {
  return "bug";
}
