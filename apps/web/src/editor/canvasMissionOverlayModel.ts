import type { VizLens } from "../lib/productLenses";

export function predGateAttr(locked: boolean): "1" | "0" {
  return locked ? "1" : "0";
}

export function showMissionCoach(opts: {
  requirePrediction: boolean;
  predictionLocked: boolean;
  checkPassed: boolean;
  completed: boolean;
}): boolean {
  return opts.requirePrediction && !opts.predictionLocked && !opts.checkPassed && !opts.completed;
}

export function isEarlyVizLens(stage: number): boolean {
  return stage === 1 || stage === 2;
}

export function floorDefaultName(): "Logic" {
  return "Logic";
}

export function floorDefaultColor(): string {
  return "#38bdf8";
}

export function floorZLabel(z: number | undefined): string {
  return `z=${z ?? 0}`;
}

export function isActiveLens(current: VizLens, id: VizLens): boolean {
  return current === id;
}
