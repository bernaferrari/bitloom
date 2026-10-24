import type { Level } from "../../game/levels";

/** Stars for a solved puzzle from its score (lower is better): 3 at our best, 2 close to it, else 1. */
export function starCount(level: Level, best: number): number {
  if (best <= level.par) return 3;
  if (best <= Math.ceil(level.par * 1.5) + 1) return 2;
  return 1;
}

/** Three small stars, `n` of them filled. The same stars on the Puzzle map and on a solved puzzle. */
export function Stars({ n, className = "cs-map-stars", size = 11, label }: { n: number; className?: string; size?: number; label?: string }) {
  return (
    <span className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {[0, 1, 2].map((i) => (
        <svg key={i} viewBox="0 0 12 12" width={size} height={size} data-on={i < n || undefined} aria-hidden="true">
          <path d="M6 .8l1.6 3.3 3.6.5-2.6 2.5.6 3.6L6 9l-3.2 1.7.6-3.6L.8 4.6l3.6-.5z" />
        </svg>
      ))}
    </span>
  );
}
