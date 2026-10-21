export interface SelectionBounds { x: number; y: number; w: number; h: number }

/** Reused while projecting geometry and labels; the public reporter copies only changed bounds. */
export class SelectionBoundsAccumulator {
  private bounds: SelectionBounds = { x: 0, y: 0, w: 0, h: 0 };
  private present = false;
  reset() { this.present = false; }
  include(x: number, y: number, w = 0, h = 0) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(w) || !Number.isFinite(h)) return;
    const left = Math.min(x, x + w), top = Math.min(y, y + h);
    const right = Math.max(x, x + w), bottom = Math.max(y, y + h);
    if (!this.present) { this.bounds.x = left; this.bounds.y = top; this.bounds.w = right - left; this.bounds.h = bottom - top; this.present = true; return; }
    const x0 = Math.min(this.bounds.x, left), y0 = Math.min(this.bounds.y, top);
    const x1 = Math.max(this.bounds.x + this.bounds.w, right), y1 = Math.max(this.bounds.y + this.bounds.h, bottom);
    this.bounds.x = x0; this.bounds.y = y0; this.bounds.w = x1 - x0; this.bounds.h = y1 - y0;
  }
  get value() { return this.present ? this.bounds : null; }
}

/** Outward pixel rounding keeps objects covered without publishing idle/subpixel camera churn. */
export class SelectionBoundsReporter {
  private previous: SelectionBounds | null | undefined;
  private callback: ((bounds: SelectionBounds | null) => void) | undefined;
  publish(bounds: SelectionBounds | null, callback: ((bounds: SelectionBounds | null) => void) | undefined) {
    if (!callback) { this.callback = undefined; return; }
    const x = bounds ? Math.floor(bounds.x) : 0, y = bounds ? Math.floor(bounds.y) : 0;
    const w = bounds ? Math.ceil(bounds.x + bounds.w) - x : 0, h = bounds ? Math.ceil(bounds.y + bounds.h) - y : 0;
    const same = bounds ? this.previous && this.previous.x === x && this.previous.y === y && this.previous.w === w && this.previous.h === h : this.previous === null;
    if (same && callback === this.callback) return;
    this.callback = callback;
    this.previous = bounds ? { x, y, w, h } : null;
    callback(this.previous);
  }
}

/** Body explanations duplicate an open Inspector; operational port/wire feedback remains separate. */
export function bodyExplanationVisible(part: string, explainedParts?: readonly string[]) {
  return !explainedParts?.includes(part);
}
