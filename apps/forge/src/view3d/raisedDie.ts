import * as THREE from "three";
import { boardPackage } from "../render/boardPackage";

// Crop the chip's own decal onto the raised silicon. This keeps one texture
// per package, including when a user edits its mark and the lid disappears.
export function raisedDie(
  circuit: unknown,
  symbol: string,
  width: number,
  height: number,
  unit: number,
  decal: { w: number; h: number; pad: number },
  material: THREE.Material,
) {
  const die = boardPackage(circuit, symbol, width, height);
  if (!die) return;
  const w = 104 * die.scale,
    h = 72 * die.scale;
  const group = new THREE.Group();
  group.position.set(width * 0.5 * unit, 0, (die.y + h / 2) * unit);
  const base = new THREE.Mesh(
    new THREE.BoxGeometry((w + 2) * unit, 5 * unit, (h + 2) * unit),
    new THREE.MeshStandardMaterial({ color: 0x758398, metalness: 0.38, roughness: 0.4 }),
  );
  base.position.y = 2.5 * unit;
  group.add(base);
  const face = new THREE.PlaneGeometry(w * unit, h * unit).rotateX(-Math.PI / 2);
  const uv = face.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(
      i,
      (decal.pad + die.x + w * uv.getX(i)) / decal.w,
      1 - (decal.pad + die.y + h * (1 - uv.getY(i))) / decal.h,
    );
  }
  const top = new THREE.Mesh(face, material);
  top.position.y = 5.15 * unit;
  top.renderOrder = 7;
  group.add(top);
  return group;
}
