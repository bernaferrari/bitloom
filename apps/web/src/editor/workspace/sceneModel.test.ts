import { describe, expect, it, vi } from "vitest";
import { createPackedLogicValue, type ComponentId, type WireId } from "@signal-foundry/core";
import type { YComponent, YGroup, YJunction, YWire } from "@signal-foundry/collab";
import { buildStudioScene, type SceneBuildInput } from "./sceneModel";
import {
  componentGeometry,
  componentSize,
  componentWorldPins,
} from "../document/componentGeometry";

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
    points: [60, 34, 80, 34],
    start: { componentId: component.id, pinId: "out", role: "source" },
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
  it("lets independent projections include offscreen parts and wires while keeping 2D culling enabled", () => {
    const input = makeInput();
    const components = Array.from({ length: 1_000 }, (_, index) => ({
      ...input.components[0]!,
      id: `part${index}` as ComponentId,
      x: index === 0 ? 20 : 100_000 + index * 64,
    }));
    const wires = [
      input.wires[0]!,
      { id: "offscreen" as WireId, points: [100_000, 34, 100_064, 34] },
    ];
    const flat = buildStudioScene({ ...input, components, wires }).scene;
    const complete = buildStudioScene({ ...input, components, wires, cullViewport: false }).scene;
    expect(flat.components).toHaveLength(1);
    expect(flat.wires).toHaveLength(1);
    expect(complete.components).toHaveLength(1_000);
    expect(complete.components.at(-1)?.id).toBe("part999");
    expect(complete.wires.map((wire) => wire.id)).toEqual(["w1", "offscreen"]);
    expect(input.camera).toEqual({ x: 0, y: 0, zoom: 1 });
  });

  it.each(["0000", "0001", "1010", "1111", "X001", "Z000"])(
    "renders measured hex bits %s without inventing zero",
    (bits) => {
      const input = makeInput();
      const component = { ...input.components[0]!, typeId: "C-HEXDIG" };
      const nodes = ["n3", "n2", "n1", "n0"];
      const result = buildStudioScene({
        ...input,
        components: [component],
        pinMap: Object.fromEntries(
          nodes.map((node, index) => [`${component.id}.d${3 - index}`, node]),
        ),
        values: Object.fromEntries(nodes.map((node, index) => [node, bits[index]!])),
      });
      expect(result.scene.components[0]?.hexDigit).toBe(
        /^[01]+$/.test(bits) ? Number.parseInt(bits, 2).toString(16).toUpperCase() : "X",
      );
    },
  );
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

  it("reads persisted wire endpoints across inactive floors regardless of endpoint role", () => {
    const components: YComponent[] = [
      {
        id: "source" as ComponentId,
        typeId: "C-XOR",
        label: "XOR",
        x: 160,
        y: 20,
        rotation: 0,
        layerId: "L1",
      },
      {
        id: "sink" as ComponentId,
        typeId: "C-OUTPUT",
        label: "SUM",
        x: 320,
        y: 20,
        rotation: 0,
        layerId: "L2",
      },
      {
        id: "packed" as ComponentId,
        typeId: "C-BUS8-INPUT",
        label: "Bus",
        x: 480,
        y: 20,
        rotation: 0,
        layerId: "L2",
      },
    ];
    const wires: YWire[] = [
      {
        id: "sum" as WireId,
        layerId: "L1",
        points: [208, 40, 320, 40],
        start: { componentId: components[0]!.id, pinId: "y", role: "source" },
        end: { componentId: components[1]!.id, pinId: "a", role: "target" },
      },
      {
        id: "reverse" as WireId,
        layerId: "L1",
        points: [320, 40, 208, 40],
        start: { componentId: components[1]!.id, pinId: "a", role: "target" },
        end: { componentId: components[0]!.id, pinId: "y", role: "source" },
      },
      {
        id: "target-only" as WireId,
        layerId: "L1",
        points: [260, 40, 320, 40],
        end: { componentId: components[1]!.id, pinId: "a", role: "target" },
      },
      {
        id: "bus" as WireId,
        layerId: "L2",
        bitWidth: 8,
        points: [552, 36, 600, 36],
        start: { componentId: components[2]!.id, pinId: "y", role: "source" },
      },
    ];
    const input = makeInput({
      components,
      wires,
      layers: ["L0", "L1", "L2"].map((id) => ({ id, visible: true })),
      pinMap: { "source.y": "sum", "sink.a": "sum", "packed.y": "packed" },
      values: { sum: "1", packed: "10100110" },
      getComponentSize: componentSize,
      getComponentGeometry: (part) => componentGeometry(part, {}),
      getWorldPins: (part) => componentWorldPins(part, {}),
      getNearestPin: () => null,
    });
    for (const activeLayerId of ["L0", "L1", "L2"])
      expect(
        buildStudioScene({ ...input, activeLayerId }).scene.wires.map((wire) => wire.value),
      ).toEqual(["1", "1", "1", "10100110"]);
  });

  it("does not borrow nearby pin values for invalid or unmapped saved endpoint identities", () => {
    const input = makeInput();
    const wires: YWire[] = [
      {
        ...input.wires[0]!,
        id: "missing-part" as WireId,
        start: { componentId: "missing" as ComponentId, pinId: "out", role: "source" },
      },
      {
        ...input.wires[0]!,
        id: "missing-pin" as WireId,
        start: { componentId: input.components[0]!.id, pinId: "deleted", role: "source" },
      },
      {
        ...input.wires[0]!,
        id: "unmapped" as WireId,
        start: { componentId: input.components[0]!.id, pinId: "a", role: "target" },
      },
    ];
    const result = buildStudioScene({
      ...input,
      wires,
      pinMap: { ...input.pinMap, "missing.out": "n1", "c1.deleted": "n1" },
    }).scene;
    expect(result.wires.map((wire) => wire.value)).toEqual([undefined, undefined, undefined]);
  });

  it("keeps offscreen endpoint readings without evaluating every culled part's pins", () => {
    const components: YComponent[] = Array.from({ length: 1_000 }, (_, index) => ({
      id: `part${index}` as ComponentId,
      typeId: "C-AND",
      label: "AND",
      rotation: 0,
      x: index === 0 ? 20 : 100_000 + index * 64,
      y: 20,
    }));
    const source = components.at(-1)!;
    const getWorldPins = vi.fn((part: YComponent) => componentWorldPins(part, {}));
    const scene = buildStudioScene(
      makeInput({
        components,
        wires: [
          {
            id: "visible-route" as WireId,
            points: [source.x + 48, 40, 120, 40],
            start: { componentId: source.id, pinId: "y", role: "source" },
          },
        ],
        pinMap: { [`${source.id}.y`]: "signal" },
        values: { signal: "1" },
        getComponentSize: componentSize,
        getComponentGeometry: (part) => componentGeometry(part, {}),
        getWorldPins,
      }),
    ).scene;
    expect(scene.components.map((part) => part.id)).toEqual(["part0"]);
    expect(scene.wires[0]?.value).toBe("1");
    expect(getWorldPins).toHaveBeenCalledTimes(2);
  });

  it("indexes exact legacy terminals on their own floor without near-pin guesses or repeated geometry scans", () => {
    const components: YComponent[] = [
      {
        id: "active" as ComponentId,
        typeId: "C-INPUT",
        label: "A",
        x: 20,
        y: 20,
        rotation: 0,
        layerId: "L0",
      },
      {
        id: "inactive" as ComponentId,
        typeId: "C-INPUT",
        label: "B",
        x: 20,
        y: 20,
        rotation: 0,
        layerId: "L1",
      },
      {
        id: "other" as ComponentId,
        typeId: "C-INPUT",
        label: "C",
        x: 120,
        y: 20,
        rotation: 0,
        layerId: "L1",
      },
    ];
    const getWorldPins = vi.fn((part: YComponent) => componentWorldPins(part, {}));
    const wires: YWire[] = [
      ...Array.from({ length: 120 }, (_, index) => ({
        id: `legacy${index}` as WireId,
        layerId: "L1",
        points: [0, 34, 48, 34],
      })),
      { id: "near-only" as WireId, layerId: "L1", points: [49, 34, 80, 34] },
      { id: "conflicting" as WireId, layerId: "L1", points: [48, 34, 148, 34] },
    ];
    const scene = buildStudioScene(
      makeInput({
        components,
        wires,
        layers: [
          { id: "L0", visible: true },
          { id: "L1", visible: true },
        ],
        pinMap: { "active.y": "low", "inactive.y": "high", "other.y": "low" },
        values: { low: "0", high: "1" },
        getComponentSize: componentSize,
        getComponentGeometry: (part) => componentGeometry(part, {}),
        getWorldPins,
      }),
    ).scene;
    expect(scene.wires.slice(0, 120).every((wire) => wire.value === "1")).toBe(true);
    expect(scene.wires.slice(120).map((wire) => wire.value)).toEqual([undefined, undefined]);
    expect(getWorldPins).toHaveBeenCalledTimes(components.length);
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

    expect(result.scene.junctions).toEqual([{ id: "j1", x: 50, y: 34, selected: true, wireIds: ["w1"], layerId: "L0", layerHidden: false }]);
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

  it("distinguishes visible inactive floors from hidden references and retains real packed pin widths", () => {
    const components: YComponent[] = ["L0", "L1", "L2"].map((layerId, index) => ({
      id: `mux${index}` as ComponentId,
      typeId: "C-BUS8-MUX",
      x: index * 160,
      y: 20,
      rotation: 0,
      label: `MUX ${index}`,
      layerId,
    }));
    const wires: YWire[] = components.map((part, index) => ({
      id: `bus${index}` as WireId,
      layerId: part.layerId!,
      bitWidth: 8,
      points: [part.x + 84, part.y + 28, part.x + 128, part.y + 28],
    }));
    const input = makeInput({
      components,
      wires,
      layers: [
        { id: "L0", visible: true },
        { id: "L1", visible: true },
        { id: "L2", visible: false },
      ],
      activeLayerId: "L0",
      ghostOtherLayers: true,
      pinMap: { "mux1.a": "bus-a", "mux1.s": "select" },
      values: { "bus-a": "10100110", select: "0" },
      getComponentSize: componentSize,
      getComponentGeometry: (part) => componentGeometry(part, {}),
      getWorldPins: (part) => componentWorldPins(part, {}),
      getNearestPin: () => null,
    });
    const references = buildStudioScene(input).scene;
    const active = references.components.find((part) => part.id === "mux0")!;
    const inactive = references.components.find((part) => part.id === "mux1")!;
    const hidden = references.components.find((part) => part.id === "mux2")!;
    expect(active.layerDim).toBe(false);
    expect(active.layerHidden).toBeUndefined();
    expect(inactive.layerDim).toBe(true);
    expect(inactive.layerHidden).toBeUndefined();
    expect(hidden).toMatchObject({ layerDim: true, layerHidden: true });
    expect(inactive.pins?.find((pin) => pin.id === "a")).toMatchObject({
      bitWidth: 8,
      dir: "in",
      name: "A[7:0]",
      value: "10100110",
    });
    expect(inactive.pins?.find((pin) => pin.id === "s")?.bitWidth).toBeUndefined();
    expect(inactive.pins?.find((pin) => pin.id === "s")?.value).toBe("0");
    expect(inactive.pins?.find((pin) => pin.id === "b")?.value).toBeUndefined();
    expect(references.wires[0]).toMatchObject({ layerDim: false, bitWidth: 8 });
    expect(references.wires[0]?.layerHidden).toBeUndefined();
    expect(references.wires[1]).toMatchObject({ layerDim: true, bitWidth: 8 });
    expect(references.wires[1]?.layerHidden).toBeUndefined();
    expect(references.wires[2]).toMatchObject({ layerDim: true, layerHidden: true, bitWidth: 8 });

    const focused = buildStudioScene({ ...input, ghostOtherLayers: false }).scene;
    expect(focused.components.map((part) => part.id)).toEqual(["mux0"]);
    expect(focused.wires.map((wire) => wire.id)).toEqual(["bus0"]);
    expect(focused.components[0]?.pins?.find((pin) => pin.id === "a")?.bitWidth).toBe(8);
  });
});
