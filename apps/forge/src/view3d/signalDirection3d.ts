import * as THREE from "three";

/** Direction annotations seated in the cable surface. Never particles carrying a bit. */
export class SignalDirection3D {
  readonly mesh: THREE.InstancedMesh;
  private count = 0;
  private readonly pose = new THREE.Object3D();
  private readonly axis = new THREE.Vector3(1, 0, 0);
  private readonly direction = new THREE.Vector3();
  private readonly color = new THREE.Color();
  constructor(private readonly capacity = 96) {
    const geometry = new THREE.CapsuleGeometry(.0028, .009, 4, 12).rotateZ(-Math.PI / 2);
    this.mesh = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), capacity);
    this.mesh.name = "cable-direction-inlays";
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }
  begin() { this.count = 0; }
  append(x: number, y: number, z: number, dx: number, dy: number, dz: number, high: boolean) {
    if (this.count >= this.capacity) return false;
    this.direction.set(dx, dy, dz);
    if (this.direction.lengthSq() < 1e-12) return false;
    this.pose.position.set(x, y, z);
    this.pose.quaternion.setFromUnitVectors(this.axis, this.direction.normalize());
    this.pose.scale.set(1, .35, 1);
    this.pose.updateMatrix();
    this.mesh.setMatrixAt(this.count, this.pose.matrix);
    this.mesh.setColorAt(this.count++, this.color.set(high ? 0x153c36 : 0x14202c));
    return true;
  }
  finish(visible: boolean) {
    this.mesh.visible = visible;
    this.mesh.count = visible ? this.count : 0;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
  dispose() {
    this.mesh.removeFromParent(); this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose();
  }
}
