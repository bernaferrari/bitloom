import type { Vec } from "../model/types";
import type { PartInfo, Scene, WireInfo } from "./scene";

/**
 * What one board edit did, in the words the feedback layer needs. Pure: no DOM, safe in tests.
 *
 * - place:   one part (or a couple, e.g. a part with its wire) appeared.
 * - stamp:   many copies appeared together (Repeat ×N, paste, duplicate).
 * - remove:  parts were deleted.
 * - chip:    ⌘G: the selected parts became one chip.
 * - history: undo / redo (what moved, came back or went).
 * - connect: only wires were added (a wire was drawn).
 */
export type BuildChange =
  | { kind: "place" | "stamp"; added: PartInfo[] }
  | { kind: "remove"; removed: PartInfo[] }
  | { kind: "chip"; added: [PartInfo]; removed: PartInfo[] }
  | { kind: "history"; scene: Scene; added: PartInfo[]; removed: PartInfo[]; moved: PartInfo[] }
  | { kind: "connect"; wires: WireInfo[] };

/** Big edits (opening a huge paste, loading) get no motion: it would only cost frames. */
const MAX_ANIMATED = 40;
/** Hub terminals are rebuilt by the Workshop, not placed by the player. */
const playerPart = (p: PartInfo) => !p.part.id.startsWith("hub_");

export function buildChange(old: Scene, scene: Scene, history: "undo" | "redo" | null): BuildChange | null {
  const added = scene.parts.filter((p) => playerPart(p) && !old.partById.has(p.part.id));
  const removed = old.parts.filter((p) => playerPart(p) && !scene.partById.has(p.part.id));
  if (history) {
    const moved = scene.parts.filter((p) => {
      const was = old.partById.get(p.part.id);
      return !!was && (was.part.x !== p.part.x || was.part.y !== p.part.y || was.part.rot !== p.part.rot);
    });
    if (!added.length && !removed.length && !moved.length) return null;
    if (added.length + removed.length + moved.length > MAX_ANIMATED * 2) return null;
    return { kind: "history", scene, added, removed, moved };
  }
  if (added.length === 1 && added[0]!.part.kind === "chip" && removed.length >= 1) {
    return removed.length <= MAX_ANIMATED ? { kind: "chip", added: [added[0]!], removed } : null;
  }
  if (added.length && !removed.length) {
    if (added.length > MAX_ANIMATED) return null;
    return { kind: added.length >= 3 ? "stamp" : "place", added };
  }
  if (removed.length && !added.length) return removed.length <= MAX_ANIMATED ? { kind: "remove", removed } : null;
  if (!added.length && !removed.length) {
    const wires = scene.wires.filter((w) => !old.wireById.has(w.wire.id));
    // Drawing a wire adds one or two (a width adapter adds a pair); more is a bulk edit.
    if (wires.length && wires.length <= 4) return { kind: "connect", wires };
  }
  return null;
}

/** A quick cascade: ~26 ms apart, but the whole stamp never takes longer than ~260 ms to land. */
export function cascadeDelay(i: number, n: number): number {
  if (n <= 1) return 0;
  const step = Math.min(26, 260 / (n - 1));
  return Math.round(i * step);
}

/** The end of a new wire that the pointer let go of (the other end is where the drag began). */
export function snapEnd(w: WireInfo, up: { x: number; y: number } | null): Vec {
  const a = w.px[0]!;
  const b = w.px[w.px.length - 1]!;
  if (!up) return b;
  const da = (a.x - up.x) ** 2 + (a.y - up.y) ** 2;
  const db = (b.x - up.x) ** 2 + (b.y - up.y) ** 2;
  return da < db ? a : b;
}
