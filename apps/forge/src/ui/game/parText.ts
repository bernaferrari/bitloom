import type { Level } from "../../game/levels";
import { scoreKind } from "../../game/score";
import { referenceMeasure } from "../../game/typicalScores";
import { formatPs } from "../../sim/timing";

type T = (key: string, vars?: Record<string, string | number>) => string;

/** "2 gates" / "1 gate" in the player's language. */
export const gatesText = (t: T, n: number) => (n === 1 ? t("game.gatesOne") : t("game.gatesMany", { n }));

/**
 * A puzzle's par as one mono line: our reference design's gates and time ("2 gates · 48 ps"),
 * else par in the puzzle's own unit ("3 steps"). Null for the first wire, CPUs and the GPU.
 */
export function parText(level: Level, t: T, scoredOnly=false): string | null {
  if (level.id === "wire" || level.cpu || level.frame || level.par <= 0) return null;
  const ref = scoredOnly ? undefined : referenceMeasure(level);
  if (ref) return `${gatesText(t, ref.gates)} · ${formatPs(ref.ps)}`;
  const kind = scoreKind(level);
  if (kind === "gates") return gatesText(t, level.par);
  if (kind === "delay") return level.par === 1 ? t("game.stepsOne") : t("game.stepsMany", { n: level.par });
  return String(level.par);
}
