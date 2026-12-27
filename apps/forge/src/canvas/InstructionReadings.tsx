import type { Ref } from "react";
import type { Vec, Part } from "../model/types";

export function InstructionReadings({
  signals,
  values,
  repair,
  ref,
  parts,
}: {
  signals?: boolean;
  parts?: readonly Part[];
  repair?: readonly Vec[];
  values: Map<string, string>;
  ref: Ref<HTMLDivElement>;
}) {
  return (
    <div
      data-transfer-values=""
      data-board-signals={signals ? "" : undefined}
      ref={ref}
      aria-hidden="true"
    >
      {repair && (
        <svg data-repair-path="" width="100%" height="100%">
          <polyline
            fill="none"
            stroke="currentColor"
            strokeDasharray="5 6"
            strokeLinecap="round"
            strokeWidth="2.5"
          />
          <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M-6 -6L6 6M-6 6L6 -6" stroke="var(--canvas)" strokeWidth="9" />
            <path d="M-5 -5L5 5M-5 5L5 -5" />
          </g>
        </svg>
      )}
      {parts?.map(
        (part) =>
          part.label && (
            <span
              key={"label-" + part.id}
              data-transfer-part={part.id}
              data-below={part.kind === "mux" && part.rot === 2 ? "" : undefined}
            >
              {part.label}
            </span>
          ),
      )}
      {Array.from(values, ([id, value]) => (
        <span key={id} data-transfer={id}>
          <i />
          <b>{value}</b>
        </span>
      ))}
    </div>
  );
}

// Mount labels on a long section, clear of the terminals and other cables.
// Skip a label at low zoom rather than squeezing text into a junction.
export function placeReadings(
  layer: HTMLDivElement,
  routes: ReadonlyMap<string, readonly Vec[]>,
  partAnchor?: (id: string, below: boolean) => Vec | undefined,
  occupied: { x: number; y: number; width: number }[] = [],
) {
  for (const child of layer.children) {
    if (child instanceof SVGElement) continue;
    const label = child as HTMLElement;
    if (label.dataset.transferPart) {
      const below = label.hasAttribute("data-below");
      const base = partAnchor?.(label.dataset.transferPart, below);
      const width = 3 + (label.textContent?.length ?? 0) * 3.6;
      const anchor =
        base &&
        [0, 16, 26]
          .map((gap) => ({ x: base.x, y: base.y + (below ? gap : -gap) }))
          .find(
            ({ x, y }) =>
              !obstructed(routes, undefined, x, y, width) &&
              !occupied.some((r) => Math.abs(r.x - x) < width + r.width && Math.abs(r.y - y) < 18),
          );
      label.hidden = !anchor;
      if (anchor) {
        occupied.push({ ...anchor, width });
        label.style.transform = `translate(${Math.round(anchor.x)}px,${Math.round(anchor.y)}px) translate(-50%,-50%)`;
      }
      continue;
    }
    const points = routes.get(label.dataset.transfer!) ?? [];
    const width = 4 + (label.textContent?.length ?? 0) * 4;
    let best = 0,
      x = 0,
      y = 0,
      angle = 0,
      tx = 0,
      ty = 0;
    for (let i = 1; i < points.length; i++) {
      const p = points[i - 1]!,
        q = points[i]!;
      const dx = q.x - p.x,
        dy = q.y - p.y;
      const length = Math.hypot(dx, dy);
      const cx = (p.x + q.x) / 2,
        cy = (p.y + q.y) / 2;
      if (length < Math.max(32, width * 2 + 6) || length <= best) continue;
      const vertical = Math.abs(dy) > Math.abs(dx);
      // Two register outputs often run alongside each other. Prefer the
      // outside of each lane if the space between them is occupied.
      for (const side of [1, -1]) {
        const ox = vertical ? side * (width + 9) : 0,
          oy = vertical ? 0 : -15 * side;
        if (
          occupied.some(
            (r) => Math.abs(r.x - cx - ox) < width + r.width && Math.abs(r.y - cy - oy) < 21,
          )
        )
          continue;
        if (obstructed(routes, points, cx + ox, cy + oy, width)) continue;
        tx = ox;
        ty = oy;
        x = cx;
        y = cy;
        best = length;
        angle = Math.atan2(dy, dx);
        break;
      }
    }
    label.hidden = !best;
    if (!best) continue;
    occupied.push({ x: x + tx, y: y + ty, width });
    label.style.setProperty("--offset-x", tx + "px");
    label.style.setProperty("--offset-y", ty + "px");
    label.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
    label.style.setProperty("--direction", angle + "rad");
  }
}

function obstructed(
  routes: ReadonlyMap<string, readonly Vec[]>,
  own: readonly Vec[] | undefined,
  x: number,
  y: number,
  half: number,
) {
  for (const points of routes.values()) {
    if (points === own) continue;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1]!,
        b = points[i]!;
      if (
        x >= Math.min(a.x, b.x) - half &&
        x <= Math.max(a.x, b.x) + half &&
        y >= Math.min(a.y, b.y) - 11 &&
        y <= Math.max(a.y, b.y) + 11
      )
        return true;
    }
  }
  return false;
}

export function placeRepair(
  layer: HTMLElement,
  points: readonly Vec[],
  project: (point: Vec) => Vec,
) {
  const preview = layer.querySelector("svg");
  if (!preview || points.length < 2) return;
  const screen = points.map(project);
  preview
    .querySelector("polyline")!
    .setAttribute("points", screen.map((p) => p.x + "," + p.y).join(" "));
  let best = -1;
  for (let i = 1; i < screen.length; i++) {
    const a = screen[i - 1]!,
      b = screen[i]!;
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (length <= best) continue;
    best = length;
    preview
      .querySelector("g")!
      .setAttribute("transform", "translate(" + (a.x + b.x) / 2 + " " + (a.y + b.y) / 2 + ")");
  }
}
