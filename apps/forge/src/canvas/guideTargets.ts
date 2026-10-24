import { useEffect } from "react";
import { createStore } from "../state/store";

/**
 * Pins a tutorial guide is pointing at (world units). The board leaves their loose-plug marker out,
 * so the dashed "drop here" ring is the one cue on that pin.
 */
export const guideTargets = createStore<{ points: readonly { x: number; y: number }[] }>({ points: [] });

export function useGuideTarget(point: { x: number; y: number } | null | undefined) {
  const x = point?.x;
  const y = point?.y;
  useEffect(() => {
    if (x === undefined || y === undefined) return;
    const mine = { x, y };
    guideTargets.set((s) => ({ points: [...s.points, mine] }));
    return () => guideTargets.set((s) => ({ points: s.points.filter((p) => p !== mine) }));
  }, [x, y]);
}

export function nearGuideTarget(points: readonly { x: number; y: number }[], x: number, y: number) {
  return points.some((p) => Math.abs(p.x - x) < 1 && Math.abs(p.y - y) < 1);
}
