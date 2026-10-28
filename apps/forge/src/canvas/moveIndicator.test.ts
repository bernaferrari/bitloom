import { describe, expect, it } from "vitest";
import { placedPins } from "../model/geometry";
import type { Part, Project } from "../model/types";
import { activeCircuit, beginGesture, editor, endGesture, engine, live, loadProject, redo, undo } from "../state/editor";
import { buildScene } from "./scene";
import { applyIndicatorAttachment, planIndicatorAttachment } from "./moveIndicator";

function fixture(kind = "led", width = 1): Project {
  return { id: "moving-observer", name: "Moving observer", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [],
    parts: [
      { id: "source", kind: width === 1 ? "switch" : "number", x: 0, y: 0, rot: 0, props: { bits: width } },
      { id: "end", kind: "probe", x: 30, y: 0, rot: 0, props: { bits: width } },
      { id: "moving", kind, x: 16, y: 12, rot: 0, props: { bits: width } },
    ],
    wires: [{ id: "trunk", from: { part: "source", pin: "o" }, to: { part: "end", pin: "i" } }],
  } } };
}
function plan(project: Project) {
  const circuit = project.circuits.main!;
  const part = circuit.parts.find((part) => part.id === "moving")!;
  return planIndicatorAttachment(circuit, project, part, { x: 16, y: 1 }, 0.5, buildScene(circuit, project));
}

describe("moving an existing indicator onto a signal", () => {
  it.each([["led", 1], ["probe", 8], ["hex", 4]] as const)("attaches %s at its existing %i-bit width without changing the trunk", (kind, width) => {
    const project = fixture(kind, width), circuit = project.circuits.main!, before = structuredClone(project);
    const attachment = plan(project)!;
    expect(attachment).not.toBeNull();
    expect(attachment.part.props).toBe(circuit.parts[2]!.props);
    const pin = placedPins(attachment.part, project)[0]!;
    expect(pin.pos.x).toBe(attachment.point.x);
    expect(pin.dir).toEqual({ x: 0, y: 1 });
    const applied = applyIndicatorAttachment(circuit, attachment, "branch");
    expect(applied.wires[0]).toBe(circuit.wires[0]);
    expect(applied.wires[1]).toMatchObject({ from: { part: "source", pin: "o" }, to: { part: "moving", pin: "i" } });
    expect(project).toEqual(before);
  });

  it("never changes the source of a connected indicator", () => {
    const project = fixture(), circuit = project.circuits.main!;
    circuit.wires.push({ id: "existing", from: { part: "source", pin: "o" }, to: { part: "moving", pin: "i" } });
    expect(plan(project)).toBeNull();
  });

  it("does not silently resize an existing display or attach unsupported multi-input parts", () => {
    const project = fixture("probe", 8);
    project.circuits.main!.parts[2]!.props = { bits: 4 };
    expect(plan(project)).toBeNull();
    for (const kind of ["seg7", "and", "switch"]) expect(plan(fixture(kind))).toBeNull();
  });

  it("rejects a stale preview when a source, width, or connection changes", () => {
    const project = fixture(), circuit = project.circuits.main!, attachment = plan(project)!;
    const disconnected = { ...circuit, wires: [] };
    expect(applyIndicatorAttachment(disconnected, attachment, "branch")).toBe(disconnected);
    const resized = { ...circuit, parts: circuit.parts.map((part) => part.id === "source" ? { ...part, props: { bits: 8 } } : part) };
    expect(applyIndicatorAttachment(resized, attachment, "branch")).toBe(resized);
    const connected = { ...circuit, wires: [...circuit.wires, { id: "other", from: { part: "source", pin: "o" }, to: { part: "moving", pin: "i" } }] };
    expect(applyIndicatorAttachment(connected, attachment, "branch")).toBe(connected);
  });

  it("moves and attaches within one gesture, preserving live signal behavior through Undo and Redo", () => {
    loadProject(fixture(), { fit: false });
    engine.setInput("source", 1);
    const before = editor.get().project, circuit = activeCircuit(), attachment = plan(before)!;
    beginGesture();
    live((current) => ({ ...current, parts: current.parts.map((part): Part => part.id === "moving" ? { ...part, x: 16, y: 1 } : part) }));
    live((current) => applyIndicatorAttachment(current, attachment, "branch"));
    endGesture();
    const after = editor.get().project;
    expect(editor.get().past).toHaveLength(1);
    expect(activeCircuit().wires[0]).toBe(circuit.wires[0]);
    for (const id of ["end", "moving"]) expect(engine.value(engine.netAt(id, "i", "in"), 1)).toMatchObject({ v: 1, u: 0 });
    undo(); expect(editor.get().project).toBe(before);
    redo(); expect(editor.get().project).toBe(after);
  });
});
