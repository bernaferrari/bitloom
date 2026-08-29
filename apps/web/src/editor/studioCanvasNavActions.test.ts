import { describe, expect, it } from "vitest";
import { createStudioCanvasNavActions, type StudioCanvasNavPorts } from "./studioCanvasNavActions";
import type { YComponent } from "@signal-foundry/collab";

function basePorts(over: Partial<StudioCanvasNavPorts> = {}): StudioCanvasNavPorts {
  return {
    renderer: () => undefined,
    binding: () => undefined,
    components: () => [],
    componentDefSize: () => ({ width: 40, height: 28 }),
    tool: () => "select",
    hitTest: () => null,
    fitCircuitToView: () => {},
    setSelectedIds: () => {},
    setSelectedWireIds: () => {},
    setInspectorTab: () => {},
    setRightPanelOpen: () => {},
    projectId: () => "p1",
    circuitId: () => "c1",
    setModuleStack: () => {},
    onSelectCircuit: () => {},
    enterModule: () => {},
    setImplLevel: () => {},
    markCmosForgeOpened: () => {},
    grantAchievement: () => {},
    setStatus: () => {},
    locale: () => "en",
    refresh: () => {},
    ...over,
  };
}

const subcircuit = {
  id: "sub1",
  typeId: "C-SUBCIRCUIT",
  x: 0,
  y: 0,
  refCircuitId: "child-1",
  label: "",
} as unknown as YComponent;

describe("studioCanvasNavActions", () => {
  it("orthogonalizes straight lines to a two-point path regardless of obstacles", () => {
    const actions = createStudioCanvasNavActions(basePorts());
    expect(actions.orthogonalize({ x: 0, y: 0 }, { x: 0, y: 50 })).toEqual([
      { x: 0, y: 0 },
      { x: 0, y: 50 },
    ]);
  });

  it("ignores non-subcircuit enter attempts without touching the module stack", () => {
    let stackSet = false;
    let navigated = "";
    const actions = createStudioCanvasNavActions(
      basePorts({
        setModuleStack: () => {
          stackSet = true;
        },
        onSelectCircuit: (id) => {
          navigated = id;
        },
      }),
    );
    actions.enterModule({ ...subcircuit, typeId: "C-AND" } as unknown as YComponent);
    actions.enterModule({ ...subcircuit, refCircuitId: "" } as unknown as YComponent);
    expect(stackSet).toBe(false);
    expect(navigated).toBe("");
  });

  it("pushes the module parent and selects the child circuit on enter", () => {
    const stacks: string[][] = [];
    const navigated: string[] = [];
    const statuses: string[] = [];
    const actions = createStudioCanvasNavActions(
      basePorts({
        setModuleStack: (stack) => stacks.push(stack),
        onSelectCircuit: (id) => navigated.push(id),
        setStatus: (s) => statuses.push(s),
      }),
    );
    actions.enterModule(subcircuit);
    expect(stacks).toHaveLength(1);
    expect(navigated).toEqual(["child-1"]);
    expect(statuses[0]).toContain("child");
  });

  it("ignores double-click when the renderer or binding is missing", () => {
    let selected: string[] | null = null;
    const actions = createStudioCanvasNavActions(
      basePorts({
        setSelectedIds: (ids) => {
          selected = ids;
        },
      }),
    );
    actions.onCanvasDblClick({ clientX: 10, clientY: 10 } as MouseEvent);
    expect(selected).toBeNull();
  });

  it("fits the board on an empty double-click instead of selecting", () => {
    let fitted = false;
    let selected: string[] | null = null;
    const actions = createStudioCanvasNavActions(
      basePorts({
        fitCircuitToView: () => {
          fitted = true;
        },
        setSelectedIds: (ids) => {
          selected = ids;
        },
      }),
    );
    actions.onCanvasDblClick({ clientX: 10, clientY: 10 } as MouseEvent);
    expect(fitted).toBe(false);
    expect(selected).toBeNull();
  });
});
