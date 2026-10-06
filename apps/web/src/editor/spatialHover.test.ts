import { describe, expect, it } from "vitest";
import type { SpatialScene } from "@signal-foundry/renderer/spatial";
import {
  describeSpatialPick,
  sameSpatialPick,
  spatialHoverGeometryKey,
  withSpatialHover,
} from "./spatialHover";

const scene: SpatialScene = {
  components: [
    {
      id: "input",
      typeId: "C-INPUT",
      label: "A",
      x: 0,
      y: 0,
      width: 28,
      height: 28,
      selected: true,
      pins: [{ id: "y", name: "Y", dir: "out", x: 28, y: 14, value: "1" }],
    },
    {
      id: "gate",
      typeId: "C-AND",
      label: "Enable",
      x: 100,
      y: 0,
      width: 40,
      height: 28,
      hovered: true,
      pins: [{ id: "a", dir: "in", x: 100, y: 8, bitWidth: 8, magnet: true }],
    },
  ],
  wires: [
    {
      id: "wire",
      points: [
        { x: 28, y: 14 },
        { x: 100, y: 8 },
      ],
      value: "X",
      bitWidth: 8,
    },
  ],
  layers: [{ id: "L0", name: "Logic" }],
};

const editable = { canMovePart: () => true, canConnectPins: true, canToggleInput: true };
const readonly = { canMovePart: () => false, canConnectPins: false, canToggleInput: false };
const lockedActions = { ...editable, canMovePart: () => false };

describe("spatial hover", () => {
  it("highlights only the actual pin without changing selection or the source scene", () => {
    const original = structuredClone(scene);
    const next = withSpatialHover(scene, { kind: "pin", componentId: "input", pinId: "y" });
    expect(next.components[0]).toMatchObject({
      selected: true,
      hovered: true,
      pins: [{ magnet: true }],
    });
    expect(next.components[1]).toMatchObject({ hovered: false, pins: [{ magnet: false }] });
    expect(scene).toEqual(original);
    const cleared = withSpatialHover(next, null);
    expect(
      cleared.components.every((part) => !part.hovered && part.pins?.every((pin) => !pin.magnet)),
    ).toBe(true);
    expect(withSpatialHover(cleared, null)).toBe(cleared);
  });

  it("describes measured pin direction, width and signal without selecting it", () => {
    expect(
      describeSpatialPick(scene, { kind: "pin", componentId: "input", pinId: "y" }, "en", editable),
    ).toMatchObject({ title: "A · Y", detail: "Output · 1-bit · High (1)", cursor: "crosshair" });
    expect(
      describeSpatialPick(
        scene,
        { kind: "pin", componentId: "gate", pinId: "a" },
        "pt-BR",
        readonly,
      ),
    ).toMatchObject({
      title: "Enable · a",
      detail: "Entrada · 8-bit · Sem valor de sinal",
      cursor: "pointer",
    });
    expect(
      describeSpatialPick(scene, { kind: "wire", wireId: "wire" }, "en", editable),
    ).toMatchObject({ detail: "8-bit · Unknown (X)" });
  });

  it("uses the correct input activation and readonly or locked move affordance", () => {
    const hit = { kind: "component", componentId: "input" } as const;
    expect(describeSpatialPick(scene, hit, "en", editable)).toMatchObject({
      detail: "Drag to move · double-click to toggle",
      cursor: "grab",
    });
    expect(describeSpatialPick(scene, hit, "en", readonly)).toMatchObject({
      detail: "double-click to inspect",
      cursor: "pointer",
    });
    const locked = { ...scene, components: [{ ...scene.components[0]!, locked: true }] };
    expect(describeSpatialPick(locked, hit, "en", lockedActions)).toMatchObject({
      detail: "Locked · double-click to toggle",
      cursor: "pointer",
    });
    expect(
      describeSpatialPick(
        locked,
        { kind: "pin", componentId: "input", pinId: "deleted" },
        "en",
        lockedActions,
      ),
    ).toBeNull();
    expect(
      describeSpatialPick(
        locked,
        { kind: "component", componentId: "deleted" },
        "en",
        lockedActions,
      ),
    ).toBeNull();
  });

  it("keeps simulation updates readable but invalidates moved, hidden or deleted targets", () => {
    const hit = { kind: "pin", componentId: "input", pinId: "y" } as const;
    const initial = spatialHoverGeometryKey(scene, hit, scene.layers);
    const simulated = {
      ...scene,
      components: scene.components.map((part) => ({
        ...part,
        pins: part.pins?.map((pin) => ({ ...pin, value: "0" })),
      })),
    };
    expect(spatialHoverGeometryKey(simulated, hit, scene.layers)).toBe(initial);
    expect(describeSpatialPick(simulated, hit, "en", editable)?.detail).toContain("Low (0)");
    const moved = {
      ...scene,
      components: scene.components.map((part) => ({ ...part, x: part.x + 8 })),
    };
    expect(spatialHoverGeometryKey(moved, hit, scene.layers)).not.toBe(initial);
    expect(
      spatialHoverGeometryKey(scene, hit, [{ id: "L0", name: "Logic", visible: false }]),
    ).toBeNull();
    expect(spatialHoverGeometryKey({ ...scene, components: [] }, hit, scene.layers)).toBeNull();
    expect(spatialHoverGeometryKey(scene, hit, [{ id: "L0", name: "Logic", z: 100 }])).not.toBe(
      initial,
    );
  });

  it("treats repeated hits as stable while distinguishing pins, bodies and wires", () => {
    expect(
      sameSpatialPick(
        { kind: "pin", componentId: "input", pinId: "y" },
        { kind: "pin", componentId: "input", pinId: "y" },
      ),
    ).toBe(true);
    expect(
      sameSpatialPick(
        { kind: "pin", componentId: "input", pinId: "y" },
        { kind: "component", componentId: "input" },
      ),
    ).toBe(false);
    expect(
      sameSpatialPick({ kind: "wire", wireId: "wire" }, { kind: "wire", wireId: "other" }),
    ).toBe(false);
    expect(sameSpatialPick(null, null)).toBe(true);
  });
});
