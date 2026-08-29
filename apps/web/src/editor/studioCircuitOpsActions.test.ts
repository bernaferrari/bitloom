import { describe, expect, it } from "vitest";
import { createStudioExportMediaActions } from "./studioCircuitOpsActions";
import type { StudioExportMediaPorts } from "./studioCircuitOpsActions";

function basePorts(over: Partial<StudioExportMediaPorts> = {}): StudioExportMediaPorts {
  return {
    locale: () => "en",
    projectName: "Proj",
    circuitName: "Circ",
    binding: () => undefined,
    canMutate: () => false,
    listComponents: () => [],
    listWires: () => [],
    writeClipboard: async () => {},
    setStatus: () => {},
    track: () => {},
    canvas: () => null,
    downloadUrl: () => {},
    getDesktopBridge: () => null,
    restoreSnapshot: () => {},
    refresh: () => {},
    dispatch: (() => null) as never,
    layerId: () => "L0",
    simRunning: () => false,
    setSimRunning: () => {},
    runSim: () => {},
    buildNetlist: () => null,
    researchProg: () => ({ unlocked: [], researched: [] }) as never,
    setResearchProg: () => {},
    grantAchievement: () => {},
    ...over,
  };
}

describe("studioExportMediaActions", () => {
  it("skips png export without a canvas", () => {
    let downloaded = false;
    const actions = createStudioExportMediaActions(
      basePorts({
        downloadUrl: () => {
          downloaded = true;
        },
      }),
    );
    actions.exportPng();
    expect(downloaded).toBe(false);
  });

  it("does not place circuit ops without a binding", () => {
    let dispatched = false;
    const actions = createStudioExportMediaActions(
      basePorts({
        dispatch: (() => {
          dispatched = true;
          return null;
        }) as never,
      }),
    );
    actions.placeCircuitOps([] as never);
    expect(dispatched).toBe(false);
  });

  it("exports fsm bluespec to the clipboard", async () => {
    let copied = "";
    const actions = createStudioExportMediaActions(
      basePorts({
        writeClipboard: async (text) => {
          copied = text;
        },
      }),
    );
    await actions.exportFsmBluespec("traffic");
    expect(copied.length).toBeGreaterThan(0);
  });
});
