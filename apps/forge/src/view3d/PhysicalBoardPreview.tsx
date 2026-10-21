import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { deriveBoardGeometry, type BoardDocument } from "@signal-foundry/project-model";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { realizationIsCurrent } from "../model/nandPackage";
import { packageText } from "../ui/packageCopy";
import "./physicalBoard.css";

/** Physical millimetres and actual layers; this view does not turn logical wires into copper. */
export function PhysicalBoardPreview({ board }: { board: BoardDocument }) {
  const host = useRef<HTMLDivElement>(null);
  const locale = useStore(editor, (state) => state.locale);
  const project = useStore(editor, (state) => state.project);
  const [top, setTop] = useState(false);
  const [exploded, setExploded] = useState(false);
  const current = project.nandRealization && realizationIsCurrent(project, project.nandRealization);
  const text = (key: Parameters<typeof packageText>[1]) => packageText(locale, key);
  useEffect(() => {
    const element = host.current!;
    const geometry = deriveBoardGeometry(board);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x0b1016, 1);
    element.append(renderer.domElement);
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute("aria-label", text("diagram"));
    const scene = new THREE.Scene();
    // Board coordinates follow the 2D editor (Y down). Convert once into a Z-up world.
    const boardGroup = new THREE.Group(); boardGroup.scale.y = -1; scene.add(boardGroup);
    const camera = new THREE.PerspectiveCamera(35, 1, .1, 1000);
    camera.up.set(0, top ? 1 : 0, top ? 0 : 1);
    camera.position.set(24, top ? 20.001 : -50, top ? 100 : 80);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(24, 20, 0);
    controls.enableDamping = false;
    controls.enableRotate = !top;
    if (top) { controls.mouseButtons.LEFT = THREE.MOUSE.PAN; controls.touches.ONE = THREE.TOUCH.PAN; }
    controls.minDistance = 20; controls.maxDistance = 250;
    controls.maxPolarAngle = Math.PI * .92;
    controls.update();
    scene.add(new THREE.HemisphereLight(0xd8e6ff, 0x38453e, 2.5));
    const light = new THREE.DirectionalLight(0xffefdb, 3); light.position.set(-20, -20, 80); scene.add(light);
    const meshes: THREE.Mesh[] = [];
    const material = (color: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, metalness, roughness: metalness ? .38 : .7 });
    const substrate = material(0x20574b);
    const topCopper = material(0xd6aa61, .65), bottomCopper = material(0x79abc1, .5);
    const bodyMaterial = material(0x26313b), holeMaterial = material(0x0a1919);
    const add = (shape: THREE.BufferGeometry, finish: THREE.Material, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(shape, finish); mesh.position.set(x, y, z); boardGroup.add(mesh); meshes.push(mesh); return mesh;
    };
    const bottomZ = exploded ? -6 : 0;
    const topZ = geometry.thicknessMm + (exploded ? 6 : 0);
    const boardShape = new THREE.Shape(board.outlineMm.map((point) => new THREE.Vector2(point.x, point.y)));
    for (const pad of geometry.pads) if (pad.drillDiameterMm) {
      const hole = new THREE.Path(); hole.absarc(pad.positionMm.x, pad.positionMm.y, pad.drillDiameterMm / 2, 0, Math.PI * 2, true); boardShape.holes.push(hole);
    }
    const laminate = new THREE.ExtrudeGeometry(boardShape, { depth: geometry.thicknessMm, bevelEnabled: false });
    add(laminate, substrate, 0, 0, 0);
    const zFor = (layer: string) => layer === board.stackup[0]!.id ? topZ : bottomZ;
    const outward = (layer: string) => layer === board.stackup[0]!.id ? 1 : -1;
    for (const track of geometry.tracks) {
      const copper = track.copperLayerId === board.stackup[0]!.id ? topCopper : bottomCopper;
      for (let i = 1; i < track.pointsMm.length; i++) {
        const a = track.pointsMm[i - 1]!, b = track.pointsMm[i]!;
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        const segment = add(new THREE.BoxGeometry(length + track.widthMm, track.widthMm, .05), copper, (a.x + b.x) / 2, (a.y + b.y) / 2, zFor(track.copperLayerId) + outward(track.copperLayerId) * .03);
        segment.rotation.z = Math.atan2(b.y - a.y, b.x - a.x);
      }
    }
    for (const pad of geometry.pads) {
      for (const layer of pad.copperLayerIds) {
        const shape = pad.shape === "rect" ? new THREE.BoxGeometry(pad.sizeMm.x, pad.sizeMm.y, .08) : new THREE.CylinderGeometry(pad.sizeMm.x / 2, pad.sizeMm.x / 2, .08, 24).rotateX(Math.PI / 2);
        const mesh = add(shape, layer === board.stackup[0]!.id ? topCopper : bottomCopper,
          pad.positionMm.x, pad.positionMm.y, zFor(layer) + outward(layer) * .05);
        mesh.rotation.z = pad.rotationDeg * Math.PI / 180;
        mesh.userData.packagePin = pad.packagePin;
        if (pad.drillDiameterMm) {
          const hole = add(new THREE.CircleGeometry(pad.drillDiameterMm / 2, 20), holeMaterial, pad.positionMm.x, pad.positionMm.y, zFor(layer) + outward(layer) * .1);
          if (outward(layer) < 0) hole.rotation.x = Math.PI;
        }
      }
      if (pad.drillDiameterMm) {
        const barrel = new THREE.CylinderGeometry(pad.drillDiameterMm / 2 + .06, pad.drillDiameterMm / 2 + .06, topZ - bottomZ, 16, 1, true).rotateX(Math.PI / 2);
        add(barrel, topCopper, pad.positionMm.x, pad.positionMm.y, (topZ + bottomZ) / 2);
      }
    }
    for (const body of geometry.bodies) {
      if (body.kind !== "package-envelope") continue;
      const mesh = add(new THREE.BoxGeometry(body.widthMm, body.depthMm, body.heightMm), bodyMaterial,
        body.positionMm.x, body.positionMm.y, topZ + body.heightMm / 2 + .5);
      mesh.rotation.z = body.rotationDeg * Math.PI / 180;
      const notch = add(new THREE.CylinderGeometry(.7, .7, .1, 20).rotateX(Math.PI / 2), holeMaterial,
        body.positionMm.x, body.positionMm.y - body.depthMm / 2 + 1.3, topZ + body.heightMm + .6);
      notch.userData.deviceId = body.deviceId;
    }
    const resize = () => {
      const width = element.clientWidth, height = element.clientHeight;
      renderer.setSize(width, height); camera.aspect = width / Math.max(1, height); camera.updateProjectionMatrix();
      // Fit the complete millimetre model at every aspect ratio, including portrait touch screens.
      const sphere = new THREE.Box3().setFromObject(scene).getBoundingSphere(new THREE.Sphere());
      const angle = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.min(1, camera.aspect));
      const distance = sphere.radius / Math.sin(angle) * 1.12;
      controls.target.copy(sphere.center);
      camera.position.copy(sphere.center).add(new THREE.Vector3(0, top ? 0 : -.65, top ? 1 : .8).normalize().multiplyScalar(distance));
      controls.update(); render();
    };
    const render = () => renderer.render(scene, camera);
    controls.addEventListener("change", render);
    const observer = new ResizeObserver(resize); observer.observe(element); resize();
    return () => {
      observer.disconnect(); controls.dispose();
      for (const mesh of meshes) mesh.geometry.dispose();
      for (const finish of [substrate, topCopper, bottomCopper, bodyMaterial, holeMaterial]) finish.dispose();
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [board, top, exploded, locale]);
  return <div className="cs-physical-board">
    <div ref={host} className="cs-physical-board-canvas" />
    <div className="cs-physical-board-controls" role="group" aria-label={text("view")}>
      <strong>SN74HC00N · 48 × 40 mm</strong>
      <div><button type="button" className="btn" aria-pressed={top} onClick={() => setTop(!top)}>{text("topView")}</button>
        <button type="button" className="btn" aria-pressed={exploded} onClick={() => setExploded(!exploded)}>{text("separate")}</button></div>
      <p>{text(current ? "physicalHint" : "stale")}</p>
    </div>
  </div>;
}
