import { describe, expect, it, vi } from "vitest";
vi.mock("../lib/foldModule", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/foldModule")>();
  return { ...actual, saveDocToIdb: async (): Promise<boolean> => true };
});
import { emptyFoundryFloor } from "../lib/foundryFloor";
import { applyStudioFoldModule, applyStudioCoachAction } from "./studioFoldCoachActions";
import { createCircuitDoc, placeComponent } from "@signal-foundry/collab";
import { createAndSaveProject } from "../lib/projectStore";
import { foldSealToast } from "./studioFoldModule";

function baseBag(over: Record<string, unknown> = {}): Record<string, unknown> {
  const events: string[] = [];
  const project =
    typeof localStorage !== "undefined" ? createAndSaveProject("Fold Test Project") : null;
  const projectId = project?.id ?? "p1";
  const result = {
    childCircuitId: "child",
    childName: "Chip",
    origin: { x: 8, y: 8 },
    selectedIds: ["a"],
    componentCount: 1,
    childComponents: [],
    childWires: [],
    project: { circuits: [{ id: "main" }, { id: "child" }] },
  };
  return {
    localeId: () => "en",
    getBinding: () => {
        const binding = createCircuitDoc("test");
        placeComponent(binding, "C-INPUT", { x: 0, y: 0 }, { id: "a" as never });
        return binding;
      },
    getCollaborationController: () => ({ canMutate: () => true }),
    role: () => "owner",
    projectId,
    circuitId: "main",
    selectedIds: () => ["a"],
    projectLive: () => ({ circuits: [] }),
    activeMission: () => ({ id: "sf.boss" }),
    setProjectLive: () => {},
    dispatchDocumentCommand: (command: { type: string }) => events.push(`cmd:${command.type}`),
    circuitLibrary: () => ({}),
    setCircuitLibrary: () => {},
    loadCircuitSnapshot: async () => null,
    setSelectedIds: (ids: string[]) => events.push(`sel:${ids.join(",")}`),
    setTool: (tool: string) => events.push(tool),
    refresh: () => {},
    runSimSync: () => events.push("simsync"),
    setStatus: (status: string) => events.push(`status:${status}`),
    setNextUnlockToast: (toast: string | null) =>
      events.push(toast === null ? "toast-clear" : "toast"),
    track: (event: { type: string; count?: number }) =>
      events.push(`track:${event.type}:${event.count ?? ""}`),
    foundryFloor: () => emptyFoundryFloor(),
    patchFoundry: () => events.push("patch-foundry"),
    getArmFoundryModule: () => (id: string) => events.push(`arm:${id}`),
    bossPhase: () => "static",
    completedMissions: () => [],
    setPredictionLocked: () => {},
    setImplLevel: () => {},
    setInspectorTab: () => {},
    setRightOpen: () => {},
    setRightPanelOpen: () => {},
    completeMissionFoundry: () => {},
    grantAchievement: () => {},
    __events: events,
    ...over,
  };
}

describe("studioFoldCoachActions", () => {
  it("blocks folding without a binding", async () => {
    const bag = baseBag({ getBinding: () => undefined });
    await applyStudioFoldModule(bag as never);
    expect((bag as { __events: string[] }).__events).toEqual([]);
  });

  it("blocks viewers from folding", async () => {
    const bag = baseBag({ role: () => "viewer" });
    await applyStudioFoldModule(bag as never);
    expect((bag as { __events: string[] }).__events[0]).toContain("status:");
  });

  it("folds the selection into a sealed, armed chip", async () => {
    const bag = baseBag();
    await applyStudioFoldModule(bag as never);
    const events = (bag as { __events: string[] }).__events;
    expect(events).toContain("cmd:batch");
    expect(events.some((e) => e.startsWith("sel:") && e !== "sel:a")).toBe(true);
    expect(events).toContain("select");
    expect(events).toContain("patch-foundry");
    expect(events.some((e) => e.startsWith("arm:"))).toBe(true);
    expect(events.some((e) => e.startsWith("track:group_create:"))).toBe(true);
    expect(events.some((e) => e.startsWith("toast"))).toBe(true);
  });

  it("does nothing when no coach binding is present", () => {
    const bag = baseBag({ getBinding: () => undefined });
    applyStudioCoachAction(bag as never);
    expect((bag as { __events: string[] }).__events).toEqual([]);
  });

  it("seal toast copy names the chip", () => {
    expect(foldSealToast("en", "ALU")).toContain("ALU");
  });
});
