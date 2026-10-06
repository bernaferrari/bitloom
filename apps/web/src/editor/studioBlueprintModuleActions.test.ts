import { describe, expect, it, vi } from "vitest";
import {
  createStudioBlueprintModuleActions,
  type StudioBlueprintModulePorts,
} from "./studioBlueprintModuleActions";

import { createCircuitDoc, placeComponent, snapshotCircuit } from "@signal-foundry/collab";
import { listBlueprints, saveBlueprint, type Blueprint } from "../lib/blueprints";

const stubBinding = {} as NonNullable<
  StudioBlueprintModulePorts["binding"] extends () => infer B ? B : never
>;

function basePorts(over: Partial<StudioBlueprintModulePorts> = {}): StudioBlueprintModulePorts {
  return {
    binding: () => undefined,
    canMutate: () => false,
    selectedIds: () => [],
    circuitLibrary: () => ({}),
    blueprints: () => [],
    setBlueprints: () => {},
    setSelectedIds: () => {},
    setBlueprintStamp: () => {},
    setTool: () => {},
    setStatus: () => {},
    locale: () => "en",
    track: () => {},
    dispatchDocumentCommand: () => null,
    refresh: () => {},
    runSim: () => {},
    ...over,
  };
}

describe("studioBlueprintModuleActions", () => {
  it("does not save without a binding", () => {
    let savedStatus = "";
    const actions = createStudioBlueprintModuleActions(
      basePorts({
        setStatus: (s) => {
          savedStatus = s;
        },
      }),
    );
    actions.saveBlueprint();
    expect(savedStatus).toBe("");
  });

  it("reports an empty selection instead of saving", () => {
    const statuses: string[] = [];
    const actions = createStudioBlueprintModuleActions(
      basePorts({
        binding: () => stubBinding,
        selectedIds: () => [],
        setStatus: (s) => statuses.push(s),
      }),
    );
    actions.saveBlueprint();
    expect(statuses).toHaveLength(1);
    expect(statuses[0]).not.toBe("");
  });

  it.each(["en", "pt-BR"] as const)(
    "reports unavailable storage in %s without replacing the saved list or armed pattern",
    (locale) => {
      localStorage.clear();
      const old: Blueprint = {
        id: "existing",
        name: "Previous pattern",
        createdAt: "2026-01-01",
        components: [],
        wires: [],
      };
      saveBlueprint(old);
      const binding = createCircuitDoc("storage-failure" as never, "Main");
      const source = placeComponent(binding, "C-INPUT", { x: 0, y: 0 }, { label: "A" });
      const before = snapshotCircuit(binding);
      const setStatus = vi.fn();
      const setBlueprints = vi.fn();
      const setBlueprintStamp = vi.fn();
      const setTool = vi.fn();
      const track = vi.fn();
      const write = vi.spyOn(localStorage, "setItem").mockImplementation(() => {
        throw new Error("QuotaExceededError: site storage denied");
      });
      try {
        createStudioBlueprintModuleActions(
          basePorts({
            binding: () => binding,
            selectedIds: () => [source],
            blueprints: () => [old],
            locale: () => locale,
            setStatus,
            setBlueprints,
            setBlueprintStamp,
            setTool,
            track,
          }),
        ).saveBlueprint();
        expect(setStatus).toHaveBeenCalledExactlyOnceWith(
          locale === "pt-BR"
            ? "Não foi possível salvar o blueprint. Libere espaço ou permita o armazenamento deste site e tente novamente."
            : "Could not save the blueprint. Free some space or allow storage for this site, then try again.",
        );
        expect(setBlueprints).not.toHaveBeenCalled();
        expect(setBlueprintStamp).not.toHaveBeenCalled();
        expect(setTool).not.toHaveBeenCalled();
        expect(track).not.toHaveBeenCalled();
        expect(listBlueprints()).toEqual([old]);
        expect(snapshotCircuit(binding)).toEqual(before);
      } finally {
        write.mockRestore();
        binding.doc.destroy();
        localStorage.clear();
      }
    },
  );

  it("does not place without mutation rights", () => {
    let dispatched = false;
    let tool = "";
    const actions = createStudioBlueprintModuleActions(
      basePorts({
        binding: () => stubBinding,
        canMutate: () => false,
        dispatchDocumentCommand: () => {
          dispatched = true;
        },
        setTool: (t) => {
          tool = t;
        },
      }),
    );
    actions.placeBlueprint(
      {
        id: "bp1",
        name: "n",
        createdAt: "",
        components: [{ typeId: "C-AND", x: 0, y: 0, rotation: 0 }],
        wires: [],
      },
      { x: 5, y: 5 },
    );
    expect(dispatched).toBe(false);
    expect(tool).toBe("");
  });

  it("dispatches a generated placement and arms the select tool on place", async () => {
    let dispatched = false;
    let tool = "";
    let simRan = false;
    const actions = createStudioBlueprintModuleActions(
      basePorts({
        binding: () => stubBinding,
        canMutate: () => true,
        dispatchDocumentCommand: () => {
          dispatched = true;
        },
        setTool: (t) => {
          tool = t;
        },
        runSim: () => {
          simRan = true;
        },
      }),
    );
    actions.placeBlueprint(
      {
        id: "bp1",
        name: "gate",
        createdAt: "",
        components: [{ typeId: "C-AND", x: 3, y: 7, rotation: 0 }],
        wires: [{ points: [0, 0, 10, 10] }],
      },
      { x: 4, y: 6 },
    );
    await Promise.resolve();
    expect(dispatched).toBe(true);
    expect(tool).toBe("select");
    expect(simRan).toBe(true);
  });
});
