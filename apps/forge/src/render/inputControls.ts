import { partGeom } from "../model/library";
import { rotateLocal, rotatedSize } from "../model/geometry";
import { G, type Part, type Project, type Rot, type Vec } from "../model/types";
import type {WordSignal} from "./wordSignal";
import { signalDisplay } from "./signalPresentation";

/** A connected chip boundary observes its parent net; absent or unknown inputs stay X. */
export function drivenInputDisplay(value: WordSignal | undefined, width: number) {
  return signalDisplay(value?.v ?? 0, value?.u ?? (width >= 32 ? 0xffffffff : 2 ** width - 1), width,value);
}

export interface InputModifiers {
  shiftKey?: boolean;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
}

export type InputAction = "toggle" | "press" | 1 | -1;

/** Selection, duplication and camera modifiers never operate a live input. */
export function inputSelectionModifier(event: InputModifiers) {
  return !!(event.shiftKey || event.altKey || event.ctrlKey || event.metaKey);
}

/** The whole inset stepper column is interactive; the value area remains safe to select. */
export function numberStepperBounds(width: number, height: number) {
  return { x: width - 18, y: 1, width: 15, height: height - 2, middle: height / 2 };
}

/** Resolve an input control at its real, rotated body position. Point is in circuit grid units. */
export function inputActionAt(part: Part, project: Project, point: Vec | null, event: InputModifiers = {}): InputAction | null {
  if (inputSelectionModifier(event)) return null;
  if (part.kind === "switch") return "toggle";
  if (part.kind === "button") return "press";
  if (part.kind !== "number" || !point) return null;
  const g = partGeom(part, project);
  const size = rotatedSize(g.w, g.h, part.rot);
  const local = rotateLocal({ x: point.x - part.x, y: point.y - part.y }, size.w, size.h, ((4 - part.rot) % 4) as Rot);
  const x = local.x * G, y = local.y * G;
  const bounds = numberStepperBounds(g.w * G, g.h * G);
  if (x < bounds.x || x > bounds.x + bounds.width || y < bounds.y || y > bounds.y + bounds.height) return null;
  return y < bounds.middle ? 1 : -1;
}
