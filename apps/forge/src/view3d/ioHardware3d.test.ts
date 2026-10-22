import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { lightAppearance } from "../render/lightAppearance";
import { createIOHardware3D, type IOHardwareResources } from "./ioHardware3d";

function resources() {
  const geometries = new Map<string, THREE.BufferGeometry>();
  const materials = new Map<string, THREE.Material>();
  const textures = new Map<string, THREE.Texture>();
  const callbacks: IOHardwareResources = {
    cachedGeo(key, make) { let value = geometries.get(key); if (!value) geometries.set(key, value = make()); return value; },
    shared<T extends THREE.Material>(key: string, make: () => T): T {
      let value = materials.get(key); if (!value) { value = make(); value.userData.shared = true; materials.set(key, value); } return value as T;
    },
    label(text, color) { const key = `${text}:${color}`; let texture = textures.get(key); if (!texture) { texture = new THREE.Texture(); texture.name = key; textures.set(key, texture); } return texture; },
  };
  return { callbacks, geometries, materials, textures };
}

const signals = [{ v: 0, u: 0 }, { v: 1, u: 0 }, { v: 0, u: 1 }] as const;

describe("physical input and indicator hardware", () => {
  it.each(["led", "switch", "button"] as const)("keeps %s within the existing footprint in every real signal state", (kind) => {
    const { callbacks } = resources(), w = kind === "led" ? 0.2 : 0.4, h = 0.2;
    const hardware = createIOHardware3D({ kind, w, h }, callbacks);
    expect(hardware.footprint).toEqual({ w, h });
    for (const signal of signals) {
      hardware.update(signal); hardware.group.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(hardware.group, true);
      expect(bounds.min.x).toBeGreaterThanOrEqual(-0.000001);
      expect(bounds.min.y).toBeGreaterThanOrEqual(-0.000001);
      expect(bounds.min.z).toBeGreaterThanOrEqual(-0.000001);
      expect(bounds.max.x).toBeLessThanOrEqual(w + 0.000001);
      expect(bounds.max.z).toBeLessThanOrEqual(h + 0.000001);
      expect(bounds.max.y).toBeLessThanOrEqual(hardware.topHeight + 0.000001);
      expect(hardware.controlTop.y).toBeLessThanOrEqual(hardware.topHeight);
      const actualSurface = hardware.group.getObjectByName(`io-${kind}-value`)!.getWorldPosition(new THREE.Vector3());
      expect(actualSurface.distanceTo(hardware.controlTop)).toBeLessThan(0.000001);
      const ray = new THREE.Raycaster(new THREE.Vector3(hardware.controlTop.x, 1, hardware.controlTop.z), new THREE.Vector3(0, -1, 0));
      expect(ray.intersectObjects(hardware.pickables, false).length).toBeGreaterThan(0);
    }
  });

  it("prints an exact 0, 1 or X directly on the actual diffused LED lens", () => {
    const { callbacks } = resources(), hardware = createIOHardware3D({ kind: "led", w: 0.2, h: 0.2, color: "#ff5a5f" }, callbacks);
    const lens = hardware.group.getObjectByName("io-led-lens") as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
    const value = hardware.group.getObjectByName("io-led-value") as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
    for (const signal of signals) {
      hardware.update(signal);
      const expected = lightAppearance(signal, "#ff5a5f");
      expect(value.material.map?.name).toBe(`${expected.text}:${expected.ink}`);
      expect(lens.material.color.getHexString()).toBe(expected.lens.slice(1));
      expect(value.position.y - lens.position.y).toBeGreaterThan(0);
      expect(value.userData.noShadow).toBe(true);
    }
    hardware.update(signals[0]); expect(lens.material.emissiveIntensity).toBe(0);
    hardware.update(signals[1]); expect(lens.material.emissiveIntensity).toBeGreaterThan(0);
  });

  it("makes a real aperture around the inset lens instead of painting a target onto a solid cap", () => {
    const hardware = createIOHardware3D({ kind: "led", w: 0.2, h: 0.2 }, resources().callbacks);
    hardware.group.updateMatrixWorld(true);
    const shoulder = hardware.group.getObjectByName("io-led-shoulder")!;
    const ray = new THREE.Raycaster(new THREE.Vector3(0.1, 1, 0.1), new THREE.Vector3(0, -1, 0));
    expect(ray.intersectObject(shoulder, false)).toHaveLength(0);
    expect(ray.intersectObject(hardware.group.getObjectByName("io-led-lens")!, false).length).toBeGreaterThan(0);
  });

  it("gives the rocker opposite physical detents, attached 0/1 marks and a neutral unknown state", () => {
    const hardware = createIOHardware3D({ kind: "switch", w: 0.4, h: 0.2 }, resources().callbacks);
    const rocker = hardware.group.getObjectByName("io-switch-rocker")!;
    const marks = hardware.group.getObjectByName("io-switch-marks")!;
    expect(marks.parent).toBe(rocker);
    hardware.update(signals[0]); const low = rocker.rotation.z;
    hardware.update(signals[1]); expect(rocker.rotation.z).toBe(-low);
    expect(low).toBeGreaterThan(0);
    hardware.update(signals[2]); expect(rocker.rotation.z).toBe(0);
    expect(hardware.group.userData.state).toBe("unknown");
  });

  it("depresses the matching momentary cap only while the observed signal is high", () => {
    const hardware = createIOHardware3D({ kind: "button", w: 0.4, h: 0.2 }, resources().callbacks);
    const cap = hardware.group.getObjectByName("io-button-plunger")!;
    hardware.update(signals[0]); const released = cap.position.y;
    hardware.update(signals[1]); expect(cap.position.y).toBeLessThan(released);
    hardware.update(signals[2]); expect(cap.position.y).toBe(released);
  });

  it.each(["switch", "button"] as const)("shows a parent-driven %s as a passive inset readout", (kind) => {
    const hardware = createIOHardware3D({ kind, w: 0.4, h: 0.2, driven: true }, resources().callbacks);
    expect(hardware.group.getObjectByName("io-switch-rocker")).toBeUndefined();
    expect(hardware.group.getObjectByName("io-button-plunger")).toBeUndefined();
    const value = hardware.group.getObjectByName(`io-${kind}-value`) as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
    for (const signal of signals) { hardware.update(signal); expect(value.material.map?.name).toBe(`${lightAppearance(signal).text}:${lightAppearance(signal).ink}`); }
    expect(hardware.topHeight).toBeLessThan(0.1);
  });

  it("shares neutral geometry, finishes and glyph textures without creating resources during state updates", () => {
    const cache = resources();
    const a = createIOHardware3D({ kind: "led", w: 0.2, h: 0.2 }, cache.callbacks);
    const b = createIOHardware3D({ kind: "led", w: 0.2, h: 0.2 }, cache.callbacks);
    const lensA = a.group.getObjectByName("io-led-lens") as THREE.Mesh;
    const lensB = b.group.getObjectByName("io-led-lens") as THREE.Mesh;
    expect(lensA.geometry).toBe(lensB.geometry);
    expect(lensA.material).not.toBe(lensB.material);
    a.update(signals[1]); b.update(signals[0]);
    expect((lensA.material as THREE.MeshStandardMaterial).color.getHex()).not.toBe((lensB.material as THREE.MeshStandardMaterial).color.getHex());
    const before = [cache.geometries.size, cache.materials.size, cache.textures.size];
    const uuids = a.pickables.map((mesh) => mesh.uuid);
    for (let i = 0; i < 100; i++) { a.update(signals[i % 3]!); b.update(signals[(i + 1) % 3]!); }
    expect([cache.geometries.size, cache.materials.size, cache.textures.size]).toEqual(before);
    expect(a.pickables.map((mesh) => mesh.uuid)).toEqual(uuids);
    a.group.traverse((object) => {
      expect(object).not.toBeInstanceOf(THREE.Light);
      if (object instanceof THREE.Mesh) expect((object.material as THREE.MeshPhysicalMaterial).transmission ?? 0).toBe(0);
    });
    expect(a.pickables.length).toBeLessThanOrEqual(6);
  });
});

it.each(["led", "switch", "button"] as const)("opens a genuine recessed cable entrance in the %s housing", kind => {
  const owned = resources(), w = kind === "led" ? .2 : .4;
  const view = createIOHardware3D({ kind, w, h: .2 }, owned.callbacks);
  view.group.updateMatrixWorld(true);
  const outward = kind === "led" ? -1 : 1, x = kind === "led" ? 0 : w;
  const ray = (height: number) => new THREE.Raycaster(new THREE.Vector3(x + outward * .03, height, .1), new THREE.Vector3(-outward, 0, 0), 0, .12).intersectObject(view.group, true);
  expect(ray(.009)).toHaveLength(0);
  expect(ray(.045).length).toBeGreaterThan(0);
  owned.geometries.forEach(geometry => geometry.dispose());
  owned.materials.forEach(material => material.dispose());
  owned.textures.forEach(texture => texture.dispose());
  view.ownedMaterials.forEach(material => material.dispose());
});
