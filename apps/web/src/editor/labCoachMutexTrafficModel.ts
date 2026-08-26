import type { LabCoachTabId } from "../lib/labCoachPolicy";
import type { MutexLamps } from "../lib/mutexCoach";

export function showMutexCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "mutex" && !!snap;
}

export function showTrafficMutex(isTraffic: boolean, trafficSnap: unknown): boolean {
  return isTraffic && !!trafficSnap;
}

export function mutexBugVisible(kind: string): boolean {
  return kind !== "one";
}

export function lampChip(key: string, value: 0 | 1): string {
  return `${key.toUpperCase()}=${value}`;
}

export function trafficPhaseLine(phaseLabel: string, q1: 0 | 1, q0: 0 | 1): string {
  return `${phaseLabel} · Q=${q1}${q0}`;
}

export function multiHotLamps(): MutexLamps {
  return { g: 1, y: 1, r: 0 };
}

export function lampOnClass(on: boolean): string {
  return on ? "cs-chip cs-chip--xs cs-chip--on" : "cs-chip cs-chip--xs";
}

export function lampToggleLabel(prefix: string, key: string): string {
  return `${prefix} ${key.toUpperCase()}`;
}
