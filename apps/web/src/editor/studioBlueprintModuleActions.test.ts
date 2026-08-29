import { describe, expect, it } from "vitest";
import {
  createStudioBlueprintModuleActions,
  type StudioBlueprintModulePorts,
} from "./studioBlueprintModuleActions";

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
