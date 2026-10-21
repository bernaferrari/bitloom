import { routeWire } from "./geometry";
import type { PinDir } from "./library";
import type { Vec } from "./types";
import { feedbackRoute, type WireBody } from "./feedbackRoute";

interface DraftPin {
  pos: Vec;
  dir: Vec;
  spec: { dir: PinDir };
}

/** The draft shares the committed wire's electrical ordering, independently of drag origin. */
export function wireDraftPoints(start: DraftPin, cursor: Vec, target?: DraftPin, body?: WireBody): Vec[] {
  if (target) {
    const [output, input] = start.spec.dir === "out" ? [start, target] : [target, start];
    return body ? feedbackRoute(output.pos, output.dir, input.pos, input.dir, body) : routeWire(output.pos, output.dir, input.pos, input.dir);
  }
  const back = { x: -start.dir.x, y: -start.dir.y };
  const endDir = Math.abs(cursor.x - start.pos.x) > Math.abs(cursor.y - start.pos.y)
    ? { x: Math.sign(start.pos.x - cursor.x) || back.x, y: 0 }
    : { x: 0, y: Math.sign(start.pos.y - cursor.y) || back.y };
  return start.spec.dir === "out"
    ? routeWire(start.pos, start.dir, cursor, endDir)
    : routeWire(cursor, endDir, start.pos, start.dir);
}
