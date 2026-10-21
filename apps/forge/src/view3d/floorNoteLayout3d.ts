import * as THREE from "three";
import type { LogicDeckBounds } from "./logicDeck3d";

export const FLOOR_NOTE_MAX_FONT_PX = 20;
const screenDistance = (p: THREE.Vector3, q: THREE.Vector3) => Math.hypot(p.x - q.x, p.y - q.y);
export interface FloorNotePlane {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  width: number;
  height: number;
  fontHeight: number;
  scale: number;
  id: string;
  text: string;
}

/** Logical annotation extents belong to the overview/deck, independent of close-up text scaling. */
export function includeFloorNoteBounds(bounds: LogicDeckBounds, notes: readonly Pick<FloorNotePlane, "x" | "y" | "width" | "height">[]): LogicDeckBounds {
  const expanded = { ...bounds };
  for (const note of notes) {
    expanded.x0 = Math.min(expanded.x0, note.x);
    expanded.y0 = Math.min(expanded.y0, note.y);
    expanded.x1 = Math.max(expanded.x1, note.x + note.width);
    expanded.y1 = Math.max(expanded.y1, note.y + note.height);
  }
  return expanded;
}

/** Semantic zoom keeps contextual writing quieter than the circuit being inspected. */
export class FloorNoteLayout3D {
  private camera!: THREE.Camera;
  private width = 0;
  private height = 0;
  private readonly corners = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] as const;

  setCamera(camera: THREE.Camera, width: number, height: number) {
    this.camera = camera;
    this.width = width;
    this.height = height;
    camera.updateMatrixWorld();
  }

  /** Measure the real projected plane at its own depth, including perspective and tilt. */
  fontPixels(note: FloorNotePlane, scale = note.scale) {
    const [a, b, c, d] = this.corners;
    const right = note.x + note.width * scale, bottom = note.y + note.height * scale;
    const level = note.mesh.position.y;
    a.set(note.x, level, note.y).applyMatrix4(this.camera.matrixWorldInverse);
    b.set(right, level, note.y).applyMatrix4(this.camera.matrixWorldInverse);
    c.set(right, level, bottom).applyMatrix4(this.camera.matrixWorldInverse);
    d.set(note.x, level, bottom).applyMatrix4(this.camera.matrixWorldInverse);
    const near = (this.camera as THREE.PerspectiveCamera).near;
    const far = (this.camera as THREE.PerspectiveCamera).far;
    const minimumDepth = Math.min(-a.z, -b.z, -c.z, -d.z);
    const maximumDepth = Math.max(-a.z, -b.z, -c.z, -d.z);
    if (maximumDepth < near || minimumDepth > far) return 0;
    const projection = this.camera.projectionMatrix;
    if (projection.elements[11] === -1 && minimumDepth < near) {
      // A partly visible plane can cross the near clip even when no complete edge
      // is projectable. Bound the local projection derivative over the visible
      // viewport instead of treating the note as small and restoring full size.
      const pixelsPerWorld = Math.max(
        (Math.abs(projection.elements[0]!) + 1) * this.width,
        (Math.abs(projection.elements[5]!) + 1) * this.height,
      ) / (2 * Math.max(near, 1e-6));
      return note.fontHeight * scale * pixelsPerWorld;
    }
    for (const point of this.corners) {
      point.applyMatrix4(projection);
      if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return 0;
      point.x *= this.width / 2;
      point.y *= this.height / 2;
    }
    return Math.max(
      screenDistance(a, b) * note.fontHeight / note.width,
      screenDistance(d, c) * note.fontHeight / note.width,
      screenDistance(a, d) * note.fontHeight / note.height,
      screenDistance(b, c) * note.fontHeight / note.height,
    );
  }

  layout(note: FloorNotePlane) {
    let scale = 1;
    // Perspective changes slightly as the plane contracts toward its fixed anchor.
    // A bounded refinement keeps the cap accurate without textures or new vectors per frame.
    for (let step = 0; step < 4; step++) {
      const pixels = this.fontPixels(note, scale);
      if (pixels <= FLOOR_NOTE_MAX_FONT_PX + .01) break;
      scale *= FLOOR_NOTE_MAX_FONT_PX / pixels;
    }
    if (Math.abs(note.scale - scale) < 1e-6) return;
    note.scale = scale;
    note.mesh.scale.set(note.width * scale, 1, note.height * scale);
    note.mesh.position.x = note.x + note.width * scale / 2;
    note.mesh.position.z = note.y + note.height * scale / 2;
  }
}
