import { createPackedLogicValue, type ComponentId } from "@signal-foundry/core";
import type { YComponent } from "@signal-foundry/collab";
import { describe, expect, it } from "vitest";
import {
  createInspectorPropertiesProps,
  packedBusInputDrives,
  packedInputValueFor,
  inspectorInputToggleLabel,
  inspectorIsForgeType,
  inspectorIsPackedBus,
  inspectorPackedWidth,
  inspectorLockLabel,
  inspectorPreferredComponent,
  inspectorTypeShort,
  inspectorVariants,
  type InspectorPropertiesController,
} from "./inspectorPropertiesModel";

function controller(
  overrides: Partial<InspectorPropertiesController> = {},
): InspectorPropertiesController {
  const component = {
    id: "component-1" as ComponentId,
    typeId: "C-CODE",
    x: 0,
    y: 0,
    rotation: 0,
    label: "block",
  } as YComponent;
  return {
    locale: "en",
    state: {
      selected: component,
      selectedCount: 1,
      components: [component],
      wireCount: 0,
      simRunning: false,
      probes: [],
      implementationLevel: "behavioral",
      inputDrives: {},
      packedInputDrives: {},
    },
    onOpenSupport: () => undefined,
    onSelectComponent: () => undefined,
    onOpenQuest: () => undefined,
    onAlign: () => undefined,
    onDistribute: () => undefined,
    onGroup: () => undefined,
    onUngroup: () => undefined,
    onRotate: () => undefined,
    onFlip: () => undefined,
    onSnapToGrid: () => undefined,
    onBringToFront: () => undefined,
    onSendToBack: () => undefined,
    updateComponent: () => undefined,
    moveComponent: () => undefined,
    onImplementationLevelChange: () => undefined,
    onElaboratePlace: () => undefined,
    onMinispecPlace: () => undefined,
    onCodeToCircuit: () => undefined,
    onAluBitPlace: () => undefined,
    onToggleInput: () => undefined,
    onRunSimulation: () => undefined,
    onOpenSubcircuit: () => undefined,
    onOpenCode: () => undefined,
    setStatus: () => undefined,
    ...overrides,
  };
}

describe("inspector properties controller", () => {
  it("maps simple edits through the injected update boundary", () => {
    const updates: unknown[] = [];
    const props = createInspectorPropertiesProps(
      controller({
        updateComponent: (id, fields) => updates.push([id, fields]),
      }),
    );

    props.onLabelChange("component-1" as ComponentId, "Input block");
    props.onVariantChange("component-1" as ComponentId, "compact");
    props.onLockChange("component-1" as ComponentId, true);

    expect(updates).toEqual([
      ["component-1", { label: "Input block" }],
      ["component-1", { variant: "compact" }],
      ["component-1", { locked: true }],
    ]);
  });

  it("updates packed input values and schedules simulation", async () => {
    const updates: unknown[] = [];
    let runs = 0;
    const props = createInspectorPropertiesProps(
      controller({
        updateComponent: (id, fields) => updates.push([id, fields]),
        onRunSimulation: () => {
          runs += 1;
        },
      }),
    );

    props.onPackedInputChange("component-1" as ComponentId, createPackedLogicValue(["1", "X"]));
    await Promise.resolve();

    expect(updates).toEqual([["component-1", { inputValue: "1X" }]]);
    expect(runs).toBe(2);
  });

  it("indexes packed values for bus inputs only", () => {
    const drives = packedBusInputDrives([
      { id: "bus" as ComponentId, typeId: "C-BUS4-INPUT", inputValue: "1010" },
      { id: "and" as ComponentId, typeId: "C-AND", inputValue: "1" },
    ]);
    expect(Object.keys(drives)).toEqual(["bus"]);
    expect(packedInputValueFor({ typeId: "C-BUS4-INPUT", inputValue: "1010" }).bits.join("")).toBe(
      "1010",
    );
    expect(inspectorIsForgeType("C-NAND")).toBe(true);
    expect(inspectorIsForgeType("C-INPUT")).toBe(false);
    expect(inspectorIsPackedBus("C-BUS8-INPUT")).toBe(true);
    expect(inspectorPackedWidth("C-BUS4-INPUT")).toBe(4);
    expect(inspectorInputToggleLabel("0")).toBe("0 → 1");
    expect(inspectorTypeShort("C-AND")).toBe("AND");
    expect(inspectorPreferredComponent([{ typeId: "C-LED" }, { typeId: "C-AND" }])?.typeId).toBe(
      "C-AND",
    );
    expect(inspectorVariants([{ id: "a", name: "A" }])).toEqual([]);
    expect(
      inspectorVariants([
        { id: "a", name: "A" },
        { id: "b", name: "B" },
      ]),
    ).toHaveLength(2);
    expect(inspectorLockLabel(true, "on", "off")).toBe("on");
  });
});
