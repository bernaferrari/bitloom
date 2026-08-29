import { describe, expect, it } from "vitest";
import { createStudioExportWrappers } from "./studioExportWrappers";
import type { StudioExportWrapperPorts } from "./studioExportWrappers";

function basePorts(over: Partial<StudioExportWrapperPorts> = {}): StudioExportWrapperPorts {
  return {
    locale: () => "en",
    projectName: "Proj",
    circuitName: "Circ",
    binding: () => undefined,
    role: () => "owner",
    canMutate: () => false,
    setStatus: () => {},
    track: () => {},
    listComponents: () => [],
    listWires: () => [],
    dispatchGenerated: () => {},
    refresh: () => {},
    fitCircuitToView: () => {},
    runSim: () => {},
    buildNetlist: () => null,
    rendererScene: () => null,
    downloadBlob: () => {},
    writeClipboard: async () => {},
    setSeededEmpty: () => {},
    choosePlaceType: () => {},
    setInputDrives: (() => {}) as never,
    inputDrives: () => ({}),
    setInspectorTab: () => {},
    setSelectedIds: () => {},
    setRightPanelOpen: () => {},
    seedDemo: () => {},
    ...over,
  };
}

describe("studioExportWrappers", () => {
  it("skips starter seeds without a binding", async () => {
    let dispatched = false;
    const actions = createStudioExportWrappers(
      basePorts({
        canMutate: () => true,
        dispatchGenerated: (command) => {
          void command;
          dispatched = true;
        },
      }),
    );
    actions.applyStarterSeed("store-fwd");
    expect(dispatched).toBe(false);
  });

  it("skips starlark runs for viewers without a binding", async () => {
    let dispatched = false;
    const actions = createStudioExportWrappers(
      basePorts({
        role: () => "viewer",
        canMutate: () => true,
        dispatchGenerated: (command) => {
          void command;
          dispatched = true;
        },
      }),
    );
    await actions.runStarlarkSource('place("C-AND", 0, 0)');
    expect(dispatched).toBe(false);
  });

  it("exports blif only when a netlist builds", async () => {
    let copied = "";
    const actions = createStudioExportWrappers(
      basePorts({
        writeClipboard: async (text) => {
          copied = text;
        },
      }),
    );
    await actions.exportBlif();
    expect(copied).toBe("");
  });

  it("does not download an svg scene when the renderer is absent", () => {
    let downloaded = false;
    const actions = createStudioExportWrappers(
      basePorts({
        downloadBlob: () => {
          downloaded = true;
        },
      }),
    );
    actions.exportSvg();
    expect(downloaded).toBe(false);
  });
});
