import { describe, expect, it } from "vitest";
import { createPackedLogicValue, type ComponentId, type WireId } from "@signal-foundry/core";
import type { YComponent, YGroup, YJunction, YWire } from "@signal-foundry/collab";
import { buildStudioScene, type SceneBuildInput } from "./sceneModel";

function makeInput(overrides: Partial<SceneBuildInput> = {}): SceneBuildInput {
  const component: YComponent = {
    id: "c1" as ComponentId,
    typeId: "C-AND",
    x: 20,
    y: 20,
    rotation: 0,
    label: "AND",
  };
  const wire: YWire = {
    id: "w1" as WireId,
    points: [20, 34, 80, 34],
  };
  const geometry = {
    width: 40,
    height: 28,
    pins: [
      { id: "a", direction: "in" as const },
      { id: "out", direction: "out" as const },
    ],
  };
  return {
    components: [component],
    wires: [wire],
    groups: [] as YGroup[],
    camera: { x: 0, y: 0, zoom: 1 },
    viewport: { width: 800, height: 600 },
    selectedIds: ["c1"],
    selectedWireIds: ["w1"],
    selectedGroupId: null,
    hoverId: null,
    drag: null,
    values: { n1: "1" },
    pinMap: { "c1.out": "n1" },
    inputDrives: {},
    layers: [{ id: "L0", visible: true }],
    activeLayerId: "L0",
    ghostOtherLayers: true,
    showGrid: true,
    showLabels: true,
    showPinNames: false,
    showValues: true,
    animateFlow: false,
    highlightPorts: false,
    tool: "select",
    placeType: "C-AND",
    cursorWorld: { x: 100, y: 100 },
    wireDraft: null,
    wirePreviewPoints: null,
    wireConnectionPreview: null,
    wireFlash: null,
    wireOriginActive: false,
    magnetEnabled: true,
    magnet: null,
    guidesEnabled: true,
    guides: [],
    timedSimulation: false,
    wireFlow: {},
    simulationTimePs: 0,
    proposalComponents: [],
    scopeHistory: new Map(),
    getComponentSize: () => ({ w: 40, h: 28 }),
    getComponentGeometry: () => geometry,
    getWorldPins: () => [
      { id: "a", dir: "in" as const, width: 1, x: 20, y: 34 },
      { id: "out", dir: "out" as const, width: 1, x: 60, y: 34 },
    ],
    getNearestPin: () => ({ compId: "c1", pinId: "out", x: 60, y: 34 }),
    getPackedInputValue: () => createPackedLogicValue(["0"]),
    getComponentLabel: (value) => value.label,
    getProposalLabel: (_typeId, label) => label ?? "proposal",
    getPlaceLabel: (typeId) => typeId.replace(/^C-/, ""),
    getWirePreviewRadius: () => 26,
    getWirePreviewReason: () => undefined,
    snapPoint: (point) => ({ x: Math.round(point.x / 10) * 10, y: Math.round(point.y / 10) * 10 }),
    orthogonalize: (start, end) => [start, { x: end.x, y: start.y }, end],
    ...overrides,
  };
}

describe("buildStudioScene", () => {
  it.each(["0000", "0001", "1010", "1111", "X001", "Z000"])("renders measured hex bits %s without inventing zero", (bits) => {
    const input = makeInput();
    const component = { ...input.components[0]!, typeId: "C-HEXDIG" };
    const nodes = ["n3", "n2", "n1", "n0"];
    const result = buildStudioScene({ ...input, components: [component],
      pinMap: Object.fromEntries(nodes.map((node, index) => [`${component.id}.d${3 - index}`, node])),
      values: Object.fromEntries(nodes.map((node, index) => [node, bits[index]!])),
    });
    expect(result.scene.components[0]?.hexDigit).toBe(/^[01]+$/.test(bits) ? Number.parseInt(bits, 2).toString(16).toUpperCase() : "X");
  });
  it("builds selected components, values, wires, and bounds from one document snapshot", () => {
    const result = buildStudioScene(makeInput());

    expect(result.scene.components).toHaveLength(1);
    expect(result.scene.components[0]).toMatchObject({ id: "c1", selected: true, value: "1" });
    expect(result.scene.components[0]?.pins?.[1]).toMatchObject({ id: "out", value: "1" });
    expect(result.scene.wires[0]).toMatchObject({ id: "w1", selected: true, value: "1" });
    expect(result.selectionBounds).toEqual({ x: 20, y: 20, w: 40, h: 28 });
    expect(result.scene.selectionBounds).toEqual(result.selectionBounds);
    expect(result.scene.wireHandles).toHaveLength(1);
  });

  it("keeps direct wire previews zoom-stable while the selection tool remains active", () => {
    const result = buildStudioScene(
      makeInput({
        tool: "select",
        cursorWorld: { x: 60, y: 34 },
        wireDraft: [{ x: 20, y: 34 }],
        wireOriginActive: true,
        wireConnectionPreview: { valid: true, reason: "connected" },
      }),
    );

    expect(result.nextMagnet).toEqual({ x: 60, y: 34 });
    expect(result.scene.preview).toMatchObject({
      kind: "wire",
      valid: true,
      reason: "connected",
      points: [
        { x: 20, y: 34 },
        { x: 60, y: 34 },
        { x: 60, y: 34 },
      ],
    });
  });

  it("renders a snapped component ghost while click-to-place is armed", () => {
    const result = buildStudioScene(
      makeInput({
        tool: "place",
        placeType: "C-NOT",
        cursorWorld: { x: 103, y: 97 },
      }),
    );

    expect(result.scene.preview).toMatchObject({
      kind: "component",
      typeId: "C-NOT",
      x: 100,
      y: 100,
      label: "NOT",
    });
  });

  it("centers the armed placement ghost before the pointer enters the canvas", () => {
    const result = buildStudioScene(
      makeInput({
        tool: "place",
        placeType: "C-AND",
        cursorWorld: { x: Number.NaN, y: Number.NaN },
      }),
    );

    expect(result.scene.preview).toMatchObject({
      kind: "component",
      typeId: "C-AND",
      x: 380,
      y: 280,
    });
  });

  it("keeps alignment and smart-spacing preview guides on the retained scene", () => {
    const result = buildStudioScene(
      makeInput({
        guidesEnabled: true,
        guides: [
          { kind: "y", value: 20 },
          { kind: "line", x1: 20, y1: 34, x2: 60, y2: 34 },
        ],
      }),
    );
    expect(result.scene.guides).toEqual([
      { kind: "y", value: 20 },
      { kind: "line", x1: 20, y1: 34, x2: 60, y2: 34 },
    ]);
  });

  it("carries explicit persisted junctions into the retained scene", () => {
    const result = buildStudioScene(
      makeInput({
        junctions: [{ id: "j1", x: 50, y: 34, wireIds: ["w1"] } as YJunction],
      }),
    );

    expect(result.scene.junctions).toEqual([{ id: "j1", x: 50, y: 34, selected: true }]);
  });

  it("does not render hidden inactive layers unless ghosting is enabled", () => {
    const hidden = makeInput({
      activeLayerId: "L1",
      ghostOtherLayers: false,
      layers: [
        { id: "L0", visible: true },
        { id: "L1", visible: true },
      ],
    });
    const result = buildStudioScene(hidden);
    expect(result.scene.components).toHaveLength(0);
    expect(result.scene.wires).toHaveLength(0);
  });
});
