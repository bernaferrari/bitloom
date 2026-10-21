import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { FLOOR_NOTE_MAX_FONT_PX, FloorNoteLayout3D, includeFloorNoteBounds, type FloorNotePlane } from "./floorNoteLayout3d";

function note(x = 0, y = 0): FloorNotePlane {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial());
  mesh.scale.set(1.4, 1, .295);
  mesh.position.set(x + .7, .0026, y + .1475);
  return { mesh, x, y, width: 1.4, height: .295, fontHeight: .085, scale: 1, id: "note", text: "Try AND instead of XOR.\nKeep experimenting." };
}
function ortho(span: number) {
  const camera = new THREE.OrthographicCamera(-span, span, span * .65, -span * .65, .01, 100);
  camera.position.set(0, 3, 3); camera.lookAt(0, 0, 0);
  return camera;
}

describe("quiet floor-note typography", () => {
  it("includes annotations below the circuit without changing part bounds or inventing an origin for note-only designs", () => {
    const parts = { x0: 0, y0: 0, x1: 26, y1: 9 };
    expect(includeFloorNoteBounds(parts, [{ x: 0, y: 13.2, width: 14, height: 2.95 }])).toEqual({ x0: 0, y0: 0, x1: 26, y1: 16.15 });
    expect(parts.y1).toBe(9);
    expect(includeFloorNoteBounds({ x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }, [{ x: 40, y: 30.2, width: 14, height: 4.225 }])).toEqual({ x0: 40, y0: 30.2, x1: 54, y1: 34.425 });
  });
  it.each([[1440, 900], [800, 1280]])("caps close-up writing at %s×%s while preserving the logical anchor and complete texture", (width, height) => {
    const annotation = note(), layout = new FloorNoteLayout3D();
    const texture = new THREE.Texture(); annotation.mesh.material = new THREE.MeshBasicMaterial({ map: texture });
    layout.setCamera(ortho(1), width!, height!);
    const before = layout.fontPixels(annotation);
    expect(before).toBeGreaterThan(FLOOR_NOTE_MAX_FONT_PX);
    layout.layout(annotation);
    expect(annotation.scale).toBeLessThan(1);
    expect(layout.fontPixels(annotation)).toBeLessThanOrEqual(FLOOR_NOTE_MAX_FONT_PX + .01);
    expect(annotation.mesh.position.x - annotation.mesh.scale.x / 2).toBeCloseTo(annotation.x);
    expect(annotation.mesh.position.z - annotation.mesh.scale.z / 2).toBeCloseTo(annotation.y);
    expect(annotation.mesh.visible).toBe(true);
    expect((annotation.mesh.material as THREE.MeshBasicMaterial).map).toBe(texture);
    expect(annotation.text).toContain("Keep experimenting.");
    annotation.mesh.geometry.dispose(); texture.dispose();
  });

  it("uses each plane's real perspective depth rather than the orbit-target distance", () => {
    const camera = new THREE.PerspectiveCamera(38, 1.6, .01, 100);
    camera.position.set(0, 2, 4); camera.lookAt(0, 0, 0);
    const near = note(-.7, 1.5), far = note(-.7, -2), layout = new FloorNoteLayout3D();
    layout.setCamera(camera, 1440, 900);
    expect(layout.fontPixels(near)).toBeGreaterThan(layout.fontPixels(far));
    layout.layout(near); layout.layout(far);
    expect(near.scale).toBeLessThan(far.scale);
    expect(layout.fontPixels(near)).toBeLessThanOrEqual(FLOOR_NOTE_MAX_FONT_PX + .01);
    expect(layout.fontPixels(far)).toBeLessThanOrEqual(FLOOR_NOTE_MAX_FONT_PX + .01);
    near.mesh.geometry.dispose(); far.mesh.geometry.dispose();
  });

  it("restores the original overview size and avoids unchanged transform writes", () => {
    const annotation = note(), layout = new FloorNoteLayout3D();
    layout.setCamera(ortho(1), 1440, 900); layout.layout(annotation);
    const scale = vi.spyOn(annotation.mesh.scale, "set");
    layout.layout(annotation);
    expect(scale).not.toHaveBeenCalled();
    layout.setCamera(ortho(10), 1440, 900); layout.layout(annotation);
    expect(annotation.scale).toBe(1);
    expect(annotation.mesh.scale.x).toBe(1.4);
    expect(annotation.mesh.scale.z).toBe(.295);
    expect(annotation.mesh.position.y).toBe(.0026);
    annotation.mesh.geometry.dispose();
  });

  it("keeps a partly visible near-plane crossing note quiet instead of restoring giant typography", () => {
    const camera = new THREE.PerspectiveCamera(38, 1.6, .5, 100);
    camera.position.set(0, .1, .4); camera.lookAt(0, 0, -1);
    const annotation = note(-.7, -.15), layout = new FloorNoteLayout3D();
    layout.setCamera(camera, 1440, 900);
    const start = new THREE.Vector3(annotation.x, .0026, annotation.y).applyMatrix4(camera.matrixWorldInverse);
    const end = new THREE.Vector3(annotation.x, .0026, annotation.y + annotation.height).applyMatrix4(camera.matrixWorldInverse);
    expect(-start.z).toBeGreaterThan(camera.near);
    expect(-end.z).toBeLessThan(camera.near);
    expect(layout.fontPixels(annotation)).toBeGreaterThan(FLOOR_NOTE_MAX_FONT_PX);
    layout.layout(annotation);
    expect(annotation.scale).toBeLessThan(.2);
    expect(layout.fontPixels(annotation)).toBeGreaterThan(0);
    expect(layout.fontPixels(annotation)).toBeLessThanOrEqual(FLOOR_NOTE_MAX_FONT_PX + .01);
    expect(annotation.mesh.position.x - annotation.mesh.scale.x / 2).toBeCloseTo(annotation.x);
    layout.setCamera(ortho(10), 1440, 900); layout.layout(annotation);
    expect(annotation.scale).toBe(1);
    annotation.mesh.geometry.dispose();
  });
});
