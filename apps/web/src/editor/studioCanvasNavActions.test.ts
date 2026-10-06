import { describe, expect, it, vi } from "vitest";
import { createStudioCanvasNavActions, type StudioCanvasNavPorts } from "./studioCanvasNavActions";
import {
  createCircuitDoc,
  listComponents,
  placeComponent,
  snapshotCircuit,
  type YComponent,
} from "@signal-foundry/collab";

function basePorts(over: Partial<StudioCanvasNavPorts> = {}): StudioCanvasNavPorts {
  return {
    renderer: () => undefined,
    binding: () => undefined,
    components: () => [],
    componentDefSize: () => ({ width: 40, height: 28 }),
    tool: () => "select",
    hitTest: () => null,
    fitCircuitToView: () => {},
    onCanToggleInput: () => true,
    onToggleInput: () => {},
    setSelectedIds: () => {},
    setSelectedWireIds: () => {},
    setInspectorTab: () => {},
    setRightPanelOpen: () => {},
    projectId: () => "p1",
    circuitId: () => "c1",
    setModuleStack: () => {},
    onSelectCircuit: () => {},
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

function inputCanvas(typeId = "C-INPUT", variant?: string) {
  const binding = createCircuitDoc("native-input");
  const id = placeComponent(binding, typeId, { x: 203, y: 187 }, variant ? { variant } : {});
  let allowed = true;
  let tool = "select";
  let value = "0";
  const toggle = vi.fn(() => {
    value = value === "0" ? "1" : "0";
  });
  const select = vi.fn();
  const openProperties = vi.fn();
  const actions = createStudioCanvasNavActions(
    basePorts({
      renderer: () => ({
        clientToScreen: (x, y) => ({ x, y }),
        getCamera: () => ({ x: 0, y: 0, zoom: 1 }),
      }),
      binding: () => binding,
      components: () => listComponents(binding),
      hitTest: () => id,
      tool: () => tool,
      onCanToggleInput: () => allowed,
      onToggleInput: toggle,
      setSelectedIds: select,
      setRightPanelOpen: openProperties,
    }),
  );
  return {
    actions,
    binding,
    id,
    toggle,
    select,
    openProperties,
    value: () => value,
    allow: (next: boolean) => {
      allowed = next;
    },
    tool: (next: string) => {
      tool = next;
    },
  };
}

function doubleClick(overrides: Partial<MouseEvent> = {}): MouseEvent {
  return {
    clientX: 217,
    clientY: 201,
    detail: 2,
    button: 0,
    shiftKey: false,
    altKey: false,
    metaKey: false,
    ctrlKey: false,
    defaultPrevented: false,
    ...overrides,
  } as MouseEvent;
}

describe("studioCanvasNavActions", () => {
  it.each(["C-INPUT", "C-BUS1-INPUT", "C-BUS4-INPUT", "C-BUS8-INPUT"])(
    "activates %s once per native double-click without opening properties or changing its pose",
    (typeId) => {
      const editor = inputCanvas(typeId);
      const before = snapshotCircuit(editor.binding);
      editor.actions.onCanvasDblClick(doubleClick());
      expect(editor.toggle).toHaveBeenCalledExactlyOnceWith(editor.id);
      expect(editor.value()).toBe("1");
      editor.actions.onCanvasDblClick(doubleClick());
      expect(editor.toggle).toHaveBeenCalledTimes(2);
      expect(editor.value()).toBe("0");
      expect(editor.select).not.toHaveBeenCalled();
      expect(editor.openProperties).not.toHaveBeenCalled();
      expect(snapshotCircuit(editor.binding)).toEqual(before);
      editor.binding.doc.destroy();
    },
  );

  it.each(["shiftKey", "altKey", "metaKey", "ctrlKey", "defaultPrevented"] as const)(
    "leaves selection and input unchanged when a double-click has %s",
    (modifier) => {
      const editor = inputCanvas();
      editor.actions.onCanvasDblClick(doubleClick({ [modifier]: true }));
      expect(editor.toggle).not.toHaveBeenCalled();
      expect(editor.select).not.toHaveBeenCalled();
      expect(editor.openProperties).not.toHaveBeenCalled();
      editor.binding.doc.destroy();
    },
  );

  it("reads live activation permission on every double-click and keeps inspection available", () => {
    const editor = inputCanvas();
    editor.allow(false);
    editor.actions.onCanvasDblClick(doubleClick());
    expect(editor.toggle).not.toHaveBeenCalled();
    expect(editor.select).toHaveBeenLastCalledWith([editor.id]);
    expect(editor.openProperties).toHaveBeenLastCalledWith(true);
    editor.allow(true);
    editor.actions.onCanvasDblClick(doubleClick());
    expect(editor.value()).toBe("1");
    editor.allow(false);
    editor.actions.onCanvasDblClick(doubleClick());
    expect(editor.toggle).toHaveBeenCalledTimes(1);
    expect(editor.value()).toBe("1");
    editor.binding.doc.destroy();
  });

  it.each(["switch", "button"])(
    "does not add a third activation to an immediate %s input",
    (variant) => {
      const editor = inputCanvas("C-INPUT", variant);
      editor.actions.onCanvasDblClick(doubleClick());
      expect(editor.toggle).not.toHaveBeenCalled();
      expect(editor.openProperties).toHaveBeenCalledWith(true);
      editor.binding.doc.destroy();
    },
  );

  it.each(["pan", "wire", "place"])(
    "does not activate inputs while the %s tool is active",
    (tool) => {
      const editor = inputCanvas();
      editor.tool(tool);
      editor.actions.onCanvasDblClick(doubleClick());
      expect(editor.toggle).not.toHaveBeenCalled();
      editor.binding.doc.destroy();
    },
  );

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
