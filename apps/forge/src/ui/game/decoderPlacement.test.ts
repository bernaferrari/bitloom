import { afterEach, describe, expect, it } from "vitest";
import { heldLanding, placeFromQuickAdd, placeHeldFree } from "../../canvas/place";
import { levelById } from "../../game/levels";
import { buildLevelProject } from "../../game/runner";
import { partGeom } from "../../model/library";
import { activeCircuit, addPart, editor, loadProject } from "../../state/editor";
import { footprint } from "./placing";

const before = editor.get();
afterEach(() => editor.set(before));

function open(id: string) {
  loadProject(buildLevelProject(levelById(id)!), { fit: false });
  editor.set({ placing: { kind: "decoder", rot: 0 }, sound: false });
}

describe("the opcode decoder", () => {
  it("previews the full footprint and places all sixteen instruction lines", () => {
    open("decode");
    const landing = heldLanding(0, 0)!;
    expect(landing.props.sel).toBe(4);
    const id = placeHeldFree(0, 0);
    const decoder = activeCircuit().parts.find((p) => p.id === id)!;
    const geom = partGeom(decoder, editor.get().project);
    expect(geom.h).toBe(landing.h);
    expect(geom.pins.filter((p) => p.dir === "out")).toHaveLength(16);
    expect(geom.pins[0]?.width).toBe(4);
  });

  it("connects a decoder dropped from the OP wire in one edit", () => {
    open("decode");
    placeFromQuickAdd(
      { wx: 0, wy: 0, sx: 0, sy: 0, from: { part: "io_OP", pin: "o", dir: "out" } },
      "decoder",
    );
    expect(activeCircuit().wires[0]?.to.pin).toBe("s");
    expect(activeCircuit().parts.at(-1)?.props.sel).toBe(4);
  });

  it("respects explicit settings and keeps the register file decoder at two bits", () => {
    open("decode");
    addPart("decoder", 0, 0, { sel: 1 });
    expect(activeCircuit().parts.at(-1)?.props.sel).toBe(1);
    open("regfile8");
    expect(footprint("decoder").pins[0]?.width).toBe(2);
  });
});
