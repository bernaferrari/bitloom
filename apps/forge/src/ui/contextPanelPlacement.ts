import type { ScreenBox } from "../canvas/signalLayout";

export type PanelCorner = "top-right" | "top-left" | "bottom-right" | "bottom-left";
export type ContextPanelPlacement = ScreenBox & { corner: PanelCorner };
const CORNERS: readonly PanelCorner[] = ["top-right", "top-left", "bottom-right", "bottom-left"];
const EDGE = 12;
const CLEARANCE = 48;
const RETAINED_CLEARANCE = 32;
const MIN_HEIGHT = 180;

function intersectionArea(a: ScreenBox, b: ScreenBox) {
  return Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
    Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
}
function padded(box: ScreenBox, gap: number): ScreenBox {
  return { x: box.x - gap, y: box.y - gap, w: box.w + gap * 2, h: box.h + gap * 2 };
}

/** Keep the inspected object readable without moving the camera. Cards scroll only when necessary. */
export function contextPanelPlacement({ width, height, contentHeight, selection, previous, bottomInset = 96, reserved = [] }: {
  width: number;
  height: number;
  contentHeight: number;
  selection?: ScreenBox | null;
  previous?: ContextPanelPlacement | null;
  bottomInset?: number;
  reserved?: readonly ScreenBox[];
}): ContextPanelPlacement {
  const w = Math.max(0, Math.min(320, width - EDGE * 2));
  const bottom = Math.max(EDGE, height - bottomInset);
  const maxHeight = Math.max(0, bottom - EDGE);
  // A phone's card spans the full width: keep it to under half the screen (it scrolls) so the board
  // and the selected part stay in view above or below it.
  const phoneCap = width < 600 && selection?.w && selection.h ? Math.max(MIN_HEIGHT, Math.round(height * 0.42)) : Infinity;
  const h = Math.min(Math.max(0, contentHeight), maxHeight, phoneCap);
  const candidate = (corner: PanelCorner, cardHeight = h): ContextPanelPlacement => ({
    corner, w, h: cardHeight,
    x: corner.endsWith("right") ? Math.max(EDGE, width - EDGE - w) : EDGE,
    y: corner.startsWith("top") ? EDGE : bottom - cardHeight,
  });
  const obstacles = reserved.filter((box) => box.w > 0 && box.h > 0).map((box) => padded(box, 8));
  const obstruction = (card: ScreenBox) => obstacles.reduce((area, box) => area + intersectionArea(card, box), 0);
  const selected = selection?.w && selection.h ? padded(selection, CLEARANCE) : null;
  if (!selected && !obstacles.length) return candidate(previous?.corner ?? "top-right");
  // A small projection change should not make an otherwise safe card jump between sides.
  if (previous) {
    const retained = candidate(previous.corner);
    if (!obstruction(retained) && (!selected || !intersectionArea(retained, padded(selection!, RETAINED_CLEARANCE)))) return retained;
  }
  const fullCards = CORNERS.map((corner) => candidate(corner));
  const clear = fullCards.find((card) => !obstruction(card) && (!selected || !intersectionArea(card, selected)));
  if (clear) return clear;

  // Wide wires and large displays can span both sides. Use the space above/below, keeping details scrollable.
  const clipped = (corner: PanelCorner, blockers: ScreenBox[]) => {
    const full = candidate(corner);
    const intersecting = blockers.filter((box) => intersectionArea(full, box));
    const room = Math.min(h, ...intersecting.map((box) => corner.startsWith("top") ? box.y - EDGE : bottom - (box.y + box.h)));
    return candidate(corner, Math.min(h, Math.max(0, room)));
  };
  const minimum = Math.min(obstacles.length ? 64 : MIN_HEIGHT, maxHeight);
  const shorter = CORNERS.flatMap((corner) => {
    const card = clipped(corner, [...obstacles, ...(selected ? [selected] : [])]);
    return card.h >= minimum && !obstruction(card) && (!selected || !intersectionArea(card, selected)) ? [card] : [];
  }).sort((a, b) => b.h - a.h);
  if (shorter.length) return shorter[0]!;

  // A lesson's real controls stay reachable even when the selected object fills the free canvas.
  if (obstacles.length) {
    const taskSafe = [...fullCards, ...CORNERS.map((corner) => clipped(corner, obstacles))]
      .filter((card) => card.h >= minimum && !obstruction(card))
      .sort((a, b) => b.h - a.h || Number(b.corner === previous?.corner) - Number(a.corner === previous?.corner));
    if (taskSafe.length) return taskSafe[0]!;
  }

  // A selection filling nearly the whole viewport has no free corner; keep the smallest overlap.
  return fullCards.sort((a, b) => obstruction(a) - obstruction(b) || (selected ? intersectionArea(a, selected) - intersectionArea(b, selected) : 0) ||
    Number(b.corner === previous?.corner) - Number(a.corner === previous?.corner))[0]!;
}
