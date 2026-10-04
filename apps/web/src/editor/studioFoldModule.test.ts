import { describe, expect, it, vi } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  foldModuleName,
  foldSealStatus,
  foldSealToast,
  runStudioFoldModule,
  type StudioFoldModulePorts,
} from "./studioFoldModule";

function stubPorts(overrides: Partial<StudioFoldModulePorts> = {}): StudioFoldModulePorts {
  return {
    locale: "en",
    canMutate: () => true,
    role: () => "owner",
    selectedIds: () => ["a"],
    circuitCount: () => 2,
    foldSelection: async () => ({
      project: { circuits: [] } as never,
      childCircuitId: "child",
      childName: "Chip",
      origin: { x: 8, y: 8 },
      selectedIds: ["a"],
      componentCount: 1,
      childComponents: [],
      childWires: [],
    }),
    setProjectLive: () => undefined,
    createSubcircuitId: () => "sub-1",
    dispatchBatch: () => undefined,
    refreshChildLibrary: async () => undefined,
    childHasIoPorts: () => false,
    promotePorts: () => ({ portIds: [] }),
    setSelectedIds: () => undefined,
    setTool: () => undefined,
    refresh: () => undefined,
    runSimSync: () => undefined,
    setStatus: () => undefined,
    celebrateSeal: () => undefined,
    trackFold: () => undefined,
    registerFold: () => undefined,
    armStamp: () => undefined,
    ...overrides,
  };
}

describe("studio fold module", () => {
  it("keeps the parent circuit intact until its child library is ready", async () => {
    let release!: () => void;
    const ready = new Promise<void>((resolve) => {
      release = resolve;
    });
    const setProjectLive = vi.fn();
    const dispatchBatch = vi.fn();
    const refreshChildLibrary = vi.fn(() => ready);
    const folding = runStudioFoldModule(
      stubPorts({
        refreshChildLibrary,
        setProjectLive,
        dispatchBatch,
      }),
    );
    await vi.waitFor(() => expect(refreshChildLibrary).toHaveBeenCalledOnce());
    expect(setProjectLive).not.toHaveBeenCalled();
    expect(dispatchBatch).not.toHaveBeenCalled();
    release();
    await folding;
    expect(setProjectLive).toHaveBeenCalledOnce();
    expect(dispatchBatch).toHaveBeenCalledOnce();
  });

  it("preserves the parent when its child library cannot load", async () => {
    const dispatchBatch = vi.fn();
    const setProjectLive = vi.fn();
    const setStatus = vi.fn();
    await runStudioFoldModule(
      stubPorts({
        refreshChildLibrary: vi.fn().mockRejectedValue(new Error("child unavailable")),
        dispatchBatch,
        setProjectLive,
        setStatus,
      }),
    );
    expect(setProjectLive).not.toHaveBeenCalled();
    expect(dispatchBatch).not.toHaveBeenCalled();
    expect(setStatus).toHaveBeenCalledWith(t("status.couldNotFold", "en"));
  });

  it("ignores repeated Make Chip actions while the same sheet is being saved", async () => {
    let release!: () => void;
    const saved = new Promise<void>((resolve) => {
      release = resolve;
    });
    const foldSelection = vi.fn(async () => {
      await saved;
      return null;
    });
    const ports = stubPorts({ operationKey: "project/main", foldSelection });
    const first = runStudioFoldModule(ports);
    await runStudioFoldModule(ports);
    expect(foldSelection).toHaveBeenCalledTimes(1);
    release();
    await first;
    await runStudioFoldModule(ports);
    expect(foldSelection).toHaveBeenCalledTimes(2);
  });

  it("reports a failed chip save and allows retrying it", async () => {
    const setStatus = vi.fn();
    const ports = stubPorts({
      operationKey: "project/retry",
      foldSelection: vi.fn().mockRejectedValue(new Error("storage failed")),
      setStatus,
    });
    await runStudioFoldModule(ports);
    await runStudioFoldModule(ports);
    expect(ports.foldSelection).toHaveBeenCalledTimes(2);
    expect(setStatus).toHaveBeenCalledWith(t("status.couldNotFold", "en"));
  });
  it("names and seals a folded chip", () => {
    expect(foldModuleName("en", 3)).toBe(t("status.moduleName", "en").replace("{n}", "3"));
    expect(foldSealStatus("en", "ALU", 2)).toContain("ALU");
    expect(foldSealToast("en", "ALU")).toContain("ALU");
  });

  it("blocks viewers and empty selections", async () => {
    const events: string[] = [];
    await runStudioFoldModule(
      stubPorts({
        role: () => "viewer",
        setStatus: (message) => events.push(message),
      }),
    );
    await runStudioFoldModule(
      stubPorts({
        selectedIds: () => [],
        setStatus: (message) => events.push(message),
      }),
    );
    expect(events).toEqual([t("banner.viewerStatus", "en"), t("status.selectPartsFold", "en")]);
  });

  it("seals, selects, and arms the folded chip", async () => {
    const events: string[] = [];
    await runStudioFoldModule(
      stubPorts({
        setSelectedIds: (ids) => events.push(`sel:${ids.join(",")}`),
        setTool: (tool) => events.push(tool),
        armStamp: (result) => events.push(`arm:${result.childCircuitId}`),
        trackFold: (count) => events.push(`track:${count}`),
      }),
    );
    expect(events).toEqual(["sel:sub-1", "select", "track:1", "arm:child"]);
  });
});
