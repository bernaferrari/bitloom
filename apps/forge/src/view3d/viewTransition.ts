import { Vector3 } from "three";

// Share an overhead frame while the schematic ink becomes the 3D material.
// A tiny positive Z keeps lookAt's up vector well defined at the pole.
export const SCHEMATIC_DIRECTION = new Vector3(0, 1, 0.0001).normalize();

const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** The tilt leads the turn. Run the same path backwards on the way to the schematic. */
export function boardTransition(from: Vector3, to: Vector3, progress: number, returning: boolean) {
  const t = returning ? 1 - progress : progress;
  const flat = returning ? to : from;
  const raised = returning ? from : to;
  const pitch = smooth((t - 0.12) / 0.88);
  const turn = smooth((t - 0.23) / 0.77);
  const start = Math.atan2(flat.x, flat.z);
  const delta = Math.atan2(raised.x, raised.z) - start;
  const azimuth = start + Math.atan2(Math.sin(delta), Math.cos(delta)) * turn;
  const tilt = (d: Vector3) => Math.atan2(Math.hypot(d.x, d.z), d.y);
  const polar = tilt(flat) * (1 - pitch) + tilt(raised) * pitch;
  return {
    direction: new Vector3().setFromSphericalCoords(1, polar, azimuth),
    amount: returning ? 1 - pitch : pitch,
    opacity: smooth(t / 0.22),
  };
}
