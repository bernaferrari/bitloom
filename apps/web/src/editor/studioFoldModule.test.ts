import { describe, expect, it } from "vitest";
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
