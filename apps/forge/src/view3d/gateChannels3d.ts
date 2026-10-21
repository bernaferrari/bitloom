import * as THREE from "three";
import type { TrackPoint } from "./packets";
import { conductorJointFrame, conductorJointGeometry, conductorSegmentFrame, conductorSegmentGeometry } from "./conductor3d";

export interface GateChannelPath { points: readonly TrackPoint[]; color: string }
const CAP = 16 * 9 * 36;
const SCALE = .1;

/** Exposed copper paths, including the real vertical access leads. Shared geometry, two draws. */
export class GateChannels3D {
  readonly group = new THREE.Group();
  private readonly material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5, metalness: .25 });
  private readonly shafts = new THREE.InstancedMesh(conductorSegmentGeometry(), this.material, CAP);
  private readonly joints = new THREE.InstancedMesh(conductorJointGeometry(), this.material, CAP);
  private readonly color = new THREE.Color();

  constructor() {
    this.group.name = "exposed-gate-channels";
    for (const mesh of [this.shafts, this.joints]) {
      mesh.count = 0; mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.group.add(mesh);
    }
  }

  sync(paths: readonly GateChannelPath[]) {
    let shafts = 0, joints = 0;
    for (const path of paths) {
      this.color.set(path.color);
      for (let i = 0; i < path.points.length && joints < CAP; i++) {
        const point = path.points[i]!;
        this.joints.setMatrixAt(joints, conductorJointFrame(point, (point.h ?? 0) * SCALE, .12, SCALE));
        this.joints.setColorAt(joints++, this.color);
        if (!i || shafts >= CAP) continue;
        const previous = path.points[i - 1]!;
        if (Math.hypot(point.x - previous.x, point.y - previous.y, (point.h ?? 0) - (previous.h ?? 0)) < 1e-8) continue;
        this.shafts.setMatrixAt(shafts, conductorSegmentFrame(previous, point, (previous.h ?? 0) * SCALE, .12, SCALE, (point.h ?? 0) * SCALE));
        this.shafts.setColorAt(shafts++, this.color);
      }
    }
    for (const [mesh, count] of [[this.shafts, shafts], [this.joints, joints]] as const) {
      mesh.count = count; mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  dispose() {
    for (const mesh of [this.shafts, this.joints]) { mesh.geometry.dispose(); mesh.dispose(); }
    this.material.dispose(); this.group.removeFromParent(); this.group.clear();
  }
}
