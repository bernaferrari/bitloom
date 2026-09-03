import { describe, expect, it, vi } from "vitest";
import { createSemanticStudioActions } from "./semanticStudioActions";

const input = (id: string, x: number, y: number) => ({
  id,
  typeId: "C-INPUT",
  x,
  y,
  rotation: 0 as const,
  label: id,
});

function ports(overrides: Partial<Parameters<typeof createSemanticStudioActions>[0]> = {}) {
  return {
    canInsert: () => true,
    insertionCenter: () => ({ x: 100, y: 100 }),
    palette: () => [
      {
        typeId: "C-AND",
        name: "AND",
        family: "gates",
        width: 60,
        height: 40,
        pins: [],
        description: "",
      },
    ],
    components: () => [],
    componentSize: () => ({ w: 40, h: 28 }),
    activeLayerId: () => "L0",
    placeComponent: vi.fn(() => "new-component"),
    addWire: vi.fn(),
    pinWorld: () => [],
    route: (from: { x: number; y: number }, to: { x: number; y: number }) => [from, to],
    onPlaced: vi.fn(),
    onInsertDenied: vi.fn(),
    onInserted: vi.fn(),
    onConnectionRejected: vi.fn(),
    onConnected: vi.fn(),
    ...overrides,
  };
}

describe("semantic studio actions", () => {
  it("places semantic requests through the active layer and records the request", () => {
    const actionPorts = ports();
    createSemanticStudioActions(actionPorts).place({ typeId: "C-AND", position: { x: 20, y: 40 } });
    expect(actionPorts.placeComponent).toHaveBeenCalledWith("C-AND", { x: 20, y: 40 }, "L0");
    expect(actionPorts.onPlaced).toHaveBeenCalledOnce();
  });

  it("rejects direct placement requests outside the workspace palette", () => {
    const actionPorts = ports();
    createSemanticStudioActions(actionPorts).place({
      typeId: "C-NOT",
      position: { x: 20, y: 40 },
    });
    expect(actionPorts.placeComponent).not.toHaveBeenCalled();
    expect(actionPorts.onPlaced).not.toHaveBeenCalled();
    expect(actionPorts.onInsertDenied).toHaveBeenCalledWith("unavailable");
  });

  it("protects viewers and places palette items at a collision-free point", () => {
    const denied = ports({ canInsert: () => false });
    createSemanticStudioActions(denied).insert("C-AND");
    expect(denied.onInsertDenied).toHaveBeenCalledOnce();

    const actionPorts = ports({ components: () => [input("existing", 70, 80)] });
    createSemanticStudioActions(actionPorts).insert("C-AND");
    expect(actionPorts.placeComponent).toHaveBeenCalledWith(
      "C-AND",
      expect.not.objectContaining({ x: 70, y: 80 }),
      "L0",
    );
    expect(actionPorts.onInserted).toHaveBeenCalledWith(
      expect.objectContaining({ id: "new-component" }),
    );
  });

  it("normalizes valid semantic connections and reports invalid ones", () => {
    const actionPorts = ports({
      components: () => [input("source", 0, 0), { ...input("sink", 120, 0), typeId: "C-OUTPUT" }],
      pinWorld: (component) =>
        component.typeId === "C-INPUT"
          ? [{ id: "out", x: component.x + 20, y: component.y, dir: "out" as const, width: 1 }]
          : [{ id: "in", x: component.x, y: component.y, dir: "in" as const, width: 1 }],
    });
    const actions = createSemanticStudioActions(actionPorts);
    actions.connect({
      from: { componentIndex: 1, pinId: "in" },
      to: { componentIndex: 0, pinId: "out" },
    });
    expect(actionPorts.addWire).toHaveBeenCalledWith(
      [
        { x: 20, y: 0 },
        { x: 120, y: 0 },
      ],
      expect.objectContaining({
        start: { componentId: "source", pinId: "out", role: "source" },
        end: { componentId: "sink", pinId: "in", role: "target" },
      }),
    );
    expect(actionPorts.onConnected).toHaveBeenCalledOnce();

    actions.connect({
      from: { componentIndex: 0, pinId: "missing" },
      to: { componentIndex: 1, pinId: "in" },
    });
    expect(actionPorts.addWire).toHaveBeenCalledTimes(1);
  });
});
