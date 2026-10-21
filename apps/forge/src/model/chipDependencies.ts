import type { Circuit } from "./types";

/** True when a chip contains the target, directly or transitively; placing it there would recurse. */
export function dependsOn(circuits: Readonly<Record<string, Circuit>>, id: string, target: string): boolean {
  const pending = [id];
  const seen = new Set<string>();
  while (pending.length) {
    const current = pending.pop()!;
    if (current === target) return true;
    if (seen.has(current)) continue;
    seen.add(current);
    for (const part of circuits[current]?.parts ?? [])
      if (part.kind === "chip") pending.push(String(part.props.circuit));
  }
  return false;
}
