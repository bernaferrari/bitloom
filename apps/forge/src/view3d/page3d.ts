/** The part of the page a circuit uses, in grid units. */
export interface PageBounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** The page lies just under the cables. It is endless, like the 2D canvas: there is always room to build. */
export const PAGE_Y = -0.001;
const MARGIN = 3;

/** Content bounds with a margin; an empty or unbounded circuit collapses to a small area at the origin. */
export function pageBounds(bounds: PageBounds): PageBounds {
  const finite = (value: number) => (Number.isFinite(value) ? value : 0);
  const [x0, x1, y0, y1] = [finite(bounds.x0), finite(bounds.x1), finite(bounds.y0), finite(bounds.y1)];
  return {
    x0: Math.min(x0, x1) - MARGIN,
    y0: Math.min(y0, y1) - MARGIN,
    x1: Math.max(x0, x1) + MARGIN,
    y1: Math.max(y0, y1) + MARGIN,
  };
}
