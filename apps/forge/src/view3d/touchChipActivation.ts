export interface TouchPoint { pointerId: number; clientX: number; clientY: number; timeStamp: number }
export interface TouchContext { project: object; location: string }
export const DOUBLE_TAP_MS = 500;
const TAP_TRAVEL_PX = 5;
const REPEAT_RADIUS_PX = 24;
type Tap = TouchPoint & { id: string; context: TouchContext; second: boolean };
const distance = (a: Pick<TouchPoint, "clientX" | "clientY">, b: Pick<TouchPoint, "clientX" | "clientY">) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
const sameContext = (a: TouchContext, b: TouchContext) => a.project === b.project && a.location === b.location;
const copyPoint = (point: TouchPoint): TouchPoint => ({ pointerId: point.pointerId, clientX: point.clientX, clientY: point.clientY, timeStamp: point.timeStamp });

/** Chip activation uses input timestamps, independent of rendering latency and mouse synthesis. */
export class TouchChipActivation {
  private pending: Tap | null = null;
  private active: Tap | null = null;
  private compatibility: TouchPoint | null = null;
  get hasPending() { return !!this.pending; }
  cancel() { this.pending = this.active = null; }
  /** A null hit is empty canvas after a layout change; false is another kind of target. */
  begin(point: TouchPoint, hit: string | null | false, context: TouchContext): string | null {
    const previous = this.pending;
    const gap = previous ? point.timeStamp - previous.timeStamp : Infinity;
    const second = !!previous && sameContext(previous.context, context) && gap >= 0 && gap <= DOUBLE_TAP_MS && distance(previous, point) <= REPEAT_RADIUS_PX && (hit === null || hit === previous.id);
    this.cancel();
    const id = second ? previous!.id : typeof hit === "string" ? hit : null;
    if (id) this.active = { ...copyPoint(point), id, context, second };
    return id;
  }
  move(point: TouchPoint) { if (this.active?.pointerId === point.pointerId && distance(this.active, point) > TAP_TRAVEL_PX) this.cancel(); }
  end(point: TouchPoint, context: TouchContext): string | null {
    const tap = this.active;
    this.cancel();
    if (!tap || tap.pointerId !== point.pointerId || !sameContext(tap.context, context) || distance(tap, point) > TAP_TRAVEL_PX || point.timeStamp < tap.timeStamp || point.timeStamp - tap.timeStamp > DOUBLE_TAP_MS) return null;
    this.compatibility = copyPoint(point);
    if (tap.second) return tap.id;
    this.pending = { ...tap, ...copyPoint(point) };
    return null;
  }
  suppressMouse(point: Pick<TouchPoint, "clientX" | "clientY" | "timeStamp">) {
    const previous = this.compatibility;
    return !!previous && point.timeStamp >= previous.timeStamp && point.timeStamp - previous.timeStamp <= DOUBLE_TAP_MS && distance(previous, point) <= REPEAT_RADIUS_PX;
  }
}
