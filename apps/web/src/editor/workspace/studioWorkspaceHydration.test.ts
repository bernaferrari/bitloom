import { describe, expect, it, vi } from "vitest";
import type { Mission } from "../../lib/missions";
import type { OnboardState } from "../../lib/onboardingChecklist";
import type { NamedVersion, YComponent } from "@signal-foundry/collab";
import {
  restoreStudioWorkspace,
  type StudioWorkspaceHydrationPorts,
} from "./studioWorkspaceHydration";

const mission = (overrides: Partial<Mission> = {}): Mission =>
  ({
    id: "m1",
    title: "First light",
    kind: "combinational",
    scaffold: "living",
    seed: "first-light",
    ...overrides,
  }) as Mission;

function ports(
  overrides: Partial<StudioWorkspaceHydrationPorts> = {},
): StudioWorkspaceHydrationPorts {
  const components: YComponent[] = [];
  const storage = new Map<string, string>();
  const queue: Array<() => void> = [];
  const delayed: Array<() => void> = [];
  const base: StudioWorkspaceHydrationPorts = {
    projectId: "p1",
    circuitId: "c1",
    loaded: false,
    mission: { loadedMission: mission(), seed: null },
    sessionStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => {
        storage.set(key, value);
      },
      removeItem: (key) => {
        storage.delete(key);
      },
      clear: () => storage.clear(),
      key: (index) => [...storage.keys()][index] ?? null,
      get length() {
        return storage.size;
      },
    } as Storage,
    listComponents: () => components,
    activeMission: () => mission(),
    setInspectorTab: vi.fn(),
    setOnboard: vi.fn<(state: OnboardState) => void>(),
    applyStarterSeed: vi.fn(),
    resolveMissionSeed: (active) => active.seed,
    recommendedPlaceType: () => null,
    choosePlaceType: vi.fn(),
    tool: () => "select",
    setTool: vi.fn(),
    ensureContractFrame: vi.fn(),
    requiresPrediction: () => false,
    setSeededEmpty: vi.fn(),
    refresh: vi.fn(),
    fitCircuitToView: vi.fn(),
    runSimulation: vi.fn(),
    readVersions: () => null,
    setVersions: vi.fn<(versions: NamedVersion[]) => void>(),
    queueMicrotask: (task) => queue.push(task),
    schedule: (task) => delayed.push(task),
  };
  const result = { ...base, ...overrides };
  (
    result as {
      __components?: YComponent[];
      __queue?: Array<() => void>;
      __delayed?: Array<() => void>;
    }
  ).__components = components;
  (result as { __queue?: Array<() => void> }).__queue = queue;
  (result as { __delayed?: Array<() => void> }).__delayed = delayed;
  return result;
}

describe("restoreStudioWorkspace", () => {
  it("keeps an unhydrated empty board empty", () => {
    const p = ports({ mission: { loadedMission: mission({ seed: undefined }), seed: null } });
    restoreStudioWorkspace(p);
    expect(p.setSeededEmpty).toHaveBeenCalledWith(false);
    expect(p.runSimulation).not.toHaveBeenCalled();
    expect(p.refresh).toHaveBeenCalledTimes(1);
  });

  it("applies a seed, clears its launch markers, and settles the camera twice", () => {
    const p = ports({ mission: { loadedMission: mission(), seed: "seed-a" } });
    restoreStudioWorkspace(p);
    expect(p.applyStarterSeed).toHaveBeenCalledWith("seed-a");
    expect(p.sessionStorage?.getItem("cs:seed:p1")).toBeNull();
    const queue = (p as unknown as { __queue: Array<() => void> }).__queue;
    const delayed = (p as unknown as { __delayed: Array<() => void> }).__delayed;
    queue.shift()?.();
    delayed.shift()?.();
    expect(p.fitCircuitToView).toHaveBeenCalledWith(72);
    expect(p.ensureContractFrame).toHaveBeenCalledTimes(2);
  });

  it("restores a non-empty board and parses valid versions without coupling to Solid", () => {
    const version = { id: "v1", name: "Checkpoint" } as NamedVersion;
    const p = ports({
      loaded: true,
      listComponents: () => [{ id: "part", typeId: "C-AND" } as YComponent],
      readVersions: () => JSON.stringify([version]),
    });
    restoreStudioWorkspace(p);
    const queue = (p as unknown as { __queue: Array<() => void> }).__queue;
    queue.shift()?.();
    expect(p.setSeededEmpty).toHaveBeenCalledWith(true);
    expect(p.runSimulation).toHaveBeenCalledOnce();
    expect(p.setVersions).toHaveBeenCalledWith([version]);
  });

  it("does not run queued camera or framing work after the mount is stale", () => {
    let active = true;
    const p = ports({ isActive: () => active });
    restoreStudioWorkspace(p);
    active = false;
    const queue = (p as unknown as { __queue: Array<() => void> }).__queue;
    const delayed = (p as unknown as { __delayed: Array<() => void> }).__delayed;
    queue.shift()?.();
    delayed.shift()?.();
    expect(p.fitCircuitToView).not.toHaveBeenCalled();
    expect(p.ensureContractFrame).not.toHaveBeenCalled();
    expect(p.refresh).toHaveBeenCalledOnce();
  });
});
