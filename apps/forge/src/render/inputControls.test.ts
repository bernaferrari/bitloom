import { describe, expect, it } from "vitest";
import { partGeom } from "../model/library";
import { rotateLocal } from "../model/geometry";
import { G, type Part, type Project, type Rot } from "../model/types";
import { inputActionAt, numberStepperBounds } from "./inputControls";

const project: Project = { id: "controls", name: "Controls", main: "main", updatedAt: 1, circuits: { main: { id: "main", name: "Main", parts: [], wires: [], notes: [] } } };
const number = (rot: Rot = 0, bits = 4): Part => ({ id: "n", kind: "number", x: 8, y: 12, rot, props: { bits } });

describe("live input controls", () => {
  it.each([0, 1, 2, 3] as Rot[])("keeps displayed values safe to select, and follows rotated steppers at rotation %s", (rot) => {
    for (const bits of [4, 8, 32]) {
      const part = number(rot, bits), g = partGeom(part, project);
      const at = (x: number, y: number) => {
        const local = rotateLocal({ x: x / G, y: y / G }, g.w, g.h, rot);
        return { x: part.x + local.x, y: part.y + local.y };
      };
      const bounds = numberStepperBounds(g.w * G, g.h * G);
      expect(inputActionAt(part, project, at(g.w * G / 2, g.h * G / 2))).toBeNull();
      expect(inputActionAt(part, project, at(bounds.x + bounds.width / 2, 5))).toBe(1);
      expect(inputActionAt(part, project, at(bounds.x + bounds.width / 2, 15))).toBe(-1);
      // The wire pin and housing perimeter do not operate either control.
      expect(inputActionAt(part, project, at(g.w * G, 10))).toBeNull();
      expect(inputActionAt(part, project, at(g.w * G - 9, 0))).toBeNull();
    }
  });

  it.each(["shiftKey", "altKey", "ctrlKey", "metaKey"] as const)("never operates any input with %s", (modifier) => {
    for (const kind of ["switch", "button", "number"]) {
      const part = { ...number(), kind };
      expect(inputActionAt(part, project, { x: 13, y: 12.5 }, { [modifier]: true })).toBeNull();
    }
  });

  it("retains immediate ordinary switches and momentary buttons", () => {
    expect(inputActionAt({ ...number(), kind: "switch" }, project, null)).toBe("toggle");
    expect(inputActionAt({ ...number(), kind: "button" }, project, null)).toBe("press");
    expect(inputActionAt(number(), project, null)).toBeNull();
  });
});
