import { describe, expect, it } from "vitest";
import {
  CLASSROOM_ALLOWED_COMPONENTS_META_KEY,
  encodeClassroomAllowedComponents,
} from "../lib/experience";
import { workspaceAllowsComponentType, workspaceCommandAllowed } from "./classroomCommandPolicy";

const classroom = {
  experience: "classroom",
  [CLASSROOM_ALLOWED_COMPONENTS_META_KEY]: encodeClassroomAllowedComponents([
    "C-INPUT",
    "C-NOT",
    "C-OUTPUT",
  ]),
};

describe("Classroom command policy", () => {
  it("allows assignment parts and rejects an unsupported direct placement", () => {
    expect(
      workspaceCommandAllowed(
        { type: "component.place", typeId: "C-NOT", position: { x: 0, y: 0 } },
        classroom,
      ),
    ).toBe(true);
    expect(
      workspaceCommandAllowed(
        { type: "component.place", typeId: "C-AND", position: { x: 0, y: 0 } },
        classroom,
      ),
    ).toBe(false);
  });

  it("rejects an entire generated batch when any placed part is unsupported", () => {
    expect(
      workspaceCommandAllowed(
        {
          type: "batch",
          commands: [
            { type: "component.delete", id: "old" as never },
            {
              type: "component.place",
              typeId: "C-SUBCIRCUIT",
              position: { x: 0, y: 0 },
            },
          ],
        },
        classroom,
      ),
    ).toBe(false);
  });

  it("fails closed for malformed Classroom policy but leaves Studio unrestricted", () => {
    const place = { type: "component.place", typeId: "C-AND", position: { x: 0, y: 0 } } as const;
    expect(workspaceCommandAllowed(place, { experience: "classroom" })).toBe(false);
    expect(workspaceCommandAllowed(place, { experience: "studio" })).toBe(true);
    expect(workspaceAllowsComponentType("C-SUBCIRCUIT", classroom)).toBe(false);
    expect(workspaceAllowsComponentType("C-SUBCIRCUIT", { experience: "studio" })).toBe(true);
  });
});
