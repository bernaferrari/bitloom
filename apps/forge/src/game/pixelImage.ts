import type { Frame } from "./consoleHardware";
import type { Level } from "./levels";
export const SIDE = 16;

/** Pixel colours of a shader level's answer (expected or got), indexed y·16 + x. */
export function imageOf(cases: Frame[], out: string, which: "expected" | "got"): (number | null)[] {
  const img: (number | null)[] = Array.from({ length: SIDE * SIDE }, () => null);
  for (const c of cases) {
    const x = c.inputs.X;
    const y = c.inputs.Y;
    const v = c[which][out];
    if (typeof x !== "number" || typeof y !== "number") continue;
    img[y * SIDE + x] = typeof v === "number" ? v : null;
  }
  return img;
}

export function targetOf(level: Level): number[] {
  if (level.frame) return level.frame.image;
  return Array.from(
    { length: SIDE * SIDE },
    (_, i) => level.fn!([i % SIDE, Math.floor(i / SIDE)])[0]!,
  );
}
