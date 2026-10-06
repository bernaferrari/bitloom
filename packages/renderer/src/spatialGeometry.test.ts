import { describe, expect, it } from "vitest";
import { buildSpatialGeometry } from "./spatialGeometry";
import { createSpatialCamera, createSpatialProjector } from "./spatialCamera";
import { pickSpatialGeometry } from "./spatialPicking";
import type { SpatialScene } from "./spatialTypes";

const scene: SpatialScene = {
  layers: [
    { id: "L0", name: "Logic", z: 0 },
    { id: "L1", name: "Control", z: 100 },
  ],
  components: [
    {
      id: "source",
      typeId: "C-INPUT",
      label: "A",
      x: 0,
      y: 0,
      width: 28,
      height: 28,
      layerId: "L0",
      value: "1",
      pins: [{ id: "y", x: 28, y: 14, value: "1" }],
    },
    {
      id: "target",
      typeId: "C-OUTPUT",
      label: "Y",
      x: 180,
      y: 0,
      width: 28,
      height: 28,
      layerId: "L1",
      pins: [{ id: "a", x: 180, y: 14 }],
    },
  ],
  wires: [
    {
      id: "wire",
      layerId: "L0",
      value: "1",
      points: [
        { x: 999, y: 999 },
        { x: 80, y: 14 },
        { x: 999, y: 999 },
      ],
      start: { componentId: "source", pinId: "y" },
      end: { componentId: "target", pinId: "a" },
    },
  ],
};
const viewport = { width: 800, height: 600 };

describe("spatial circuit geometry and picking", () => {
  it("uses semantic pins and real vertical layer leads instead of stale wire coordinates", () => {
    const geometry = buildSpatialGeometry(scene);
    expect(geometry.routes[0]!.points).toEqual([
      { x: 28, y: 14, z: 14 },
      { x: 80, y: 14, z: 14 },
      { x: 180, y: 14, z: 14 },
      { x: 180, y: 14, z: 114 },
    ]);
    expect(geometry.parts[1]!.pins[0]!.z).toBe(114);
    expect(geometry.floors.map((floor) => floor.layer.id)).toEqual(["L0", "L1"]);
    expect(scene.wires[0]!.points[0]).toEqual({ x: 999, y: 999 });
  });

  it("omits hidden layers and empty floors without losing the live value data", () => {
    const geometry = buildSpatialGeometry({
      ...scene,
      layers: [
        { id: "L0", name: "Logic" },
        { id: "L1", name: "Control", visible: false },
        { id: "L2", name: "Power" },
      ],
    });
    expect(geometry.parts.map((part) => part.component.id)).toEqual(["source"]);
    expect(geometry.floors.map((floor) => floor.layer.id)).toEqual(["L0"]);
    expect(geometry.routes[0]!.wire.value).toBe("1");
  });

  it("shows the active empty workplane at the circuit's extent while respecting hidden floors", () => {
    const selected: SpatialScene = {
      ...scene,
      activeLayerId: "L1",
      wires: [],
      components: [scene.components[0]!],
      layers: [...scene.layers, { id: "L2", name: "Power", z: 200 }],
    };
    const geometry = buildSpatialGeometry(selected);
    expect(geometry.floors.map((floor) => floor.layer.id)).toEqual(["L0", "L1"]);
    expect(geometry.floors[1]!.bounds).toEqual({
      min: { x: -48, y: -48, z: 97 },
      max: { x: 76, y: 76, z: 97 },
    });
    const hidden = buildSpatialGeometry({
      ...selected,
      layers: selected.layers.map((layer) =>
        layer.id === "L1" ? { ...layer, visible: false } : layer,
      ),
    });
    expect(hidden.floors.map((floor) => floor.layer.id)).toEqual(["L0"]);
    const power = buildSpatialGeometry({ ...selected, activeLayerId: "L2" });
    expect(power.floors.map((floor) => floor.layer.id)).toEqual(["L0", "L2"]);
  });

  it.each(["orthographic", "perspective"] as const)(
    "picks real pins, copper and parts at projected positions (%s)",
    (projection) => {
      const geometry = buildSpatialGeometry(scene);
      const camera = { ...createSpatialCamera(projection), target: { x: 100, y: 14, z: 50 } };
      const project = createSpatialProjector(camera, viewport);
      expect(
        pickSpatialGeometry(geometry, camera, viewport, project({ x: 28, y: 14, z: 14 }), 4),
      ).toEqual({ kind: "pin", componentId: "source", pinId: "y" });
      expect(
        pickSpatialGeometry(geometry, camera, viewport, project({ x: 100, y: 14, z: 14 }), 4),
      ).toEqual({ kind: "wire", wireId: "wire" });
      expect(
        pickSpatialGeometry(geometry, camera, viewport, project({ x: 194, y: 14, z: 114 }), 3),
      ).toEqual({ kind: "component", componentId: "target" });
      expect(pickSpatialGeometry(geometry, camera, viewport, { x: 1, y: 1 }, 3)).toBeNull();
    },
  );

  it("selects the near part when floors overlap in a top-down camera", () => {
    const geometry = buildSpatialGeometry({
      ...scene,
      wires: [],
      components: scene.components.map((part) => ({ ...part, x: 0, y: 0, pins: [] })),
    });
    const camera = {
      ...createSpatialCamera("perspective"),
      yaw: 0,
      pitch: Math.PI / 2,
      target: { x: 14, y: 14, z: 50 },
    };
    expect(pickSpatialGeometry(geometry, camera, viewport, { x: 400, y: 300 })).toEqual({
      kind: "component",
      componentId: "target",
    });
  });

  it("does not pick a hidden pin through a nearer part at a wide perspective angle", () => {
    const geometry = buildSpatialGeometry({
      layers: [
        { id: "L0", name: "Logic", z: 0 },
        { id: "L1", name: "Control", z: 300 },
      ],
      wires: [],
      components: [
        {
          id: "back",
          typeId: "C-INPUT",
          label: "Back",
          x: 1172,
          y: -14,
          width: 28,
          height: 28,
          pins: [{ id: "y", x: 1200, y: 0 }],
        },
        {
          id: "front",
          typeId: "C-NOT",
          label: "Front",
          layerId: "L1",
          x: 780,
          y: -40,
          width: 80,
          height: 80,
        },
      ],
    });
    const camera = {
      ...createSpatialCamera("perspective"),
      yaw: 0,
      pitch: Math.PI / 2,
      zoom: 0.35,
    };
    const screen = createSpatialProjector(camera, viewport)({ x: 1200, y: 0, z: 14 });
    expect(screen.x).toBeLessThan(viewport.width);
    expect(pickSpatialGeometry(geometry, camera, viewport, screen, 3)).toEqual({
      kind: "component",
      componentId: "front",
    });
  });
});

describe("spatial crossing identity", () => {
  const crossing: SpatialScene = {
    layers: scene.layers,
    components: [],
    wires: [
      {
        id: "a",
        layerId: "L0",
        points: [
          { x: 0, y: 50 },
          { x: 100, y: 50 },
        ],
      },
      {
        id: "b",
        layerId: "L1",
        points: [
          { x: 50, y: 0 },
          { x: 50, y: 100 },
        ],
      },
    ],
  };
  it("uses the actual floor elevations rather than flattening crossings into false bridges", () => {
    const geometry = buildSpatialGeometry(crossing);
    expect(geometry.crossings.gaps.size).toBe(0);
    expect(geometry.routes.map((route) => route.points[0]!.z)).toEqual([14, 114]);
    const sameFloor = buildSpatialGeometry({
      ...crossing,
      wires: crossing.wires.map((wire) => ({ ...wire, layerId: "L0" })),
    });
    expect([...sameFloor.crossings.gaps.values()]).toEqual([[{ x: 50, y: 50, z: 14 }]]);
  });
  it("places only saved junctions on their provided floor and respects visibility", () => {
    const junction = { id: "j", x: 50, y: 50, layerId: "L1", wireIds: ["a", "b"] };
    expect(buildSpatialGeometry({ ...crossing, junctions: [junction] }).junctions).toEqual([
      { ...junction, z: 114 },
    ]);
    expect(
      buildSpatialGeometry({ ...crossing, junctions: [{ ...junction, layerHidden: true }] })
        .junctions,
    ).toEqual([]);
  });
  it("draws declared cross-floor junction leads while leaving unrelated routes untouched", () => {
    const junction = { id: "j", x: 50, y: 50, layerId: "L0", wireIds: ["a", "b"] };
    const geometry = buildSpatialGeometry({ ...crossing, junctions: [junction] });
    expect(geometry.routes).toHaveLength(3);
    expect(geometry.routes[2]!.wire.id).toBe("b");
    expect(geometry.routes[2]!.points).toEqual([
      { x: 50, y: 50, z: 114 },
      { x: 50, y: 50, z: 14 },
    ]);
    const unrelated = buildSpatialGeometry({
      ...crossing,
      junctions: [{ ...junction, wireIds: ["a", "other"] }],
    });
    expect(unrelated.routes).toHaveLength(2);
    expect(crossing.wires[1]!.points).toEqual([
      { x: 50, y: 0 },
      { x: 50, y: 100 },
    ]);
  });
});
