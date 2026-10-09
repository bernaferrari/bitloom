import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Circuit, Part, Project, Vec } from "../model/types";
import { LIBRARY, mask, partGeom, propsOf } from "../model/library";
import { partBounds, polylineLength, pointAlong, routeCircuit } from "../model/geometry";
import type { Engine } from "../sim/engine";
import { GATE_HUE, formatValue } from "../render/PartBody";
import { ORDERS, readHub } from "../game/hub";
import { dies, ghost } from "../game/ghost";
import { currentOrder } from "../ui/Hub";
import { editor } from "../state/editor";
import { partLabel, tx } from "../i18n";
import { Batches, S, type Batch, blobTexture, emitMaterial, extrude, floorTexture, labelTexture, roundedRectShape, tagTexture } from "./three-util";
import { DEFAULT_FLOW, PacketFlow, makeTrack, packetColor, sampleTrack, type Track } from "./packets";
import { hubLayout, isHubOut, laneOf, orderForTerminals, unionRect, type HubLayout, type TerminalBox } from "./workshopLayout";
import { buildDies3D, buildGhost3D, buildHub3D, type Hub3D } from "./workshop3d";

export type Mode3D = "iso" | "3d" | "pcb";

interface Props {
  project: Project;
  circuitId: string;
  engine: Engine;
  mode: Mode3D;
  interactive?: boolean;
  autoRotate?: boolean;
  /** >1 frames the circuit tighter. */
  zoom?: number;
  onStats?: (bom: [string, number][]) => void;
}

/* ---------- Helpers ---------- */

const GATES = new Set(["and", "or", "nand", "nor", "xor", "xnor", "not", "buf"]);
const BODY = new THREE.Color(0x1b2131);
const tmpColor = new THREE.Color();
const tmpColor2 = new THREE.Color();

/** Gate outlines in local schematic units (y down), converted to a shape with y negated. */
function gateShape(kind: string, W: number, H: number) {
  const s = new THREE.Shape();
  const bubble = kind === "nand" || kind === "nor" || kind === "xnor" || kind === "not";
  const bw = bubble ? W - 0.07 : W;
  if (kind === "and" || kind === "nand") {
    const r = H / 2;
    s.moveTo(0, 0);
    s.lineTo(bw - r, 0);
    s.absarc(bw - r, -r, r, Math.PI / 2, -Math.PI / 2, true);
    s.lineTo(0, -H);
    s.lineTo(0, 0);
  } else if (kind === "or" || kind === "nor" || kind === "xor" || kind === "xnor") {
    const inset = kind.includes("xor") || kind === "xnor" ? 0.05 : 0;
    s.moveTo(inset, 0);
    s.bezierCurveTo(bw * 0.45, 0, bw * 0.8, -H * 0.12, bw, -H / 2);
    s.bezierCurveTo(bw * 0.8, -H * 0.88, bw * 0.45, -H, inset, -H);
    s.quadraticCurveTo(inset + bw * 0.24, -H / 2, inset, 0);
  } else {
    const a = Math.min(H / 2, 0.09);
    s.moveTo(0.02, -H / 2 + a);
    s.lineTo(bw, -H / 2);
    s.lineTo(0.02, -H / 2 - a);
    s.lineTo(0.02, -H / 2 + a);
  }
  return s;
}


const PKG_PINS: Record<string, number> = {
  "74HC00": 14,
  "74HC02": 14,
  "74HC04": 14,
  "74HC08": 14,
  "74HC32": 14,
  "74HC86": 14,
  "74HC266": 14,
  "74HC125": 14,
  "74HC74": 14,
  "74HC157": 16,
  "74HC139": 16,
  "74HC138": 16,
  "74HC283": 16,
  "74HC85": 16,
  "74HC161": 16,
  "74HC574": 20,
  "62256": 28,
  "28C256": 28,
};

const RGB3 = [
  [6, 7, 10],
  [59, 130, 246],
  [34, 197, 94],
  [34, 211, 238],
  [239, 68, 68],
  [217, 70, 239],
  [250, 204, 21],
  [248, 250, 252],
];

const REF: Record<string, string> = { screen: "LCD", switch: "SW", button: "SW", number: "SW", clock: "X", led: "D", probe: "DS", hex: "DS", seg7: "DS", const: "R" };

/* ---------- Scene ---------- */

interface Dyn {
  wires: { mesh: THREE.Mesh; net: number; width: number; pts: Vec[]; len: number; to: number }[];
  leds: { mat: THREE.MeshStandardMaterial; net: number; color: THREE.Color; light?: THREE.PointLight }[];
  levers: { obj: THREE.Object3D; key: string; kind: string }[];
  screens: { mat: THREE.MeshBasicMaterial; net: number; width: number; fmt: string; kind: string; color: string }[];
  clocks: { mat: THREE.MeshStandardMaterial; net: number }[];
  pickables: THREE.Object3D[];
  fbs: { tex: THREE.DataTexture; data: Uint8Array; key: string; n: number; rgb: boolean; ver: number }[];
  risers: { obj: THREE.Object3D; delay: number }[];
  /** Instanced gates: glow from their output net. */
  gates: { id: string; net: number; hue: THREE.Color; refs: [Batch, number][] }[];
  /** Instanced belt segments (workshop wires). */
  belts: { net: number; width: number; refs: [Batch, number][] }[];
  /** Part footprints in grid units, for hover / click picking on the floor plane. */
  rects: { id: string; x0: number; y0: number; x1: number; y1: number; top: number }[];
  /** Billboarded name tags shown when zoomed in. */
  tags: THREE.Sprite[];
}

/** Label ink for hub terminals: supply blue, delivery green. */
const termInk = (id: string) => (id.startsWith("hub_i") || id === "hub_clk" ? "#7dd3fc" : id.startsWith("hub_o") ? "#6ee7b7" : "#a3abbe");

const emptyDyn = (): Dyn => ({ wires: [], leds: [], levers: [], screens: [], clocks: [], pickables: [], fbs: [], risers: [], gates: [], belts: [], rects: [], tags: [] });

export function Scene3D({ project, circuitId, engine, mode, interactive = true, autoRotate = false, zoom = 1, onStats }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [hud, setHud] = useState("");
  const [tip, setTip] = useState<{ title: string; role: string; value: string } | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const live = useRef({ project, circuitId });
  live.current = { project, circuitId };
  const api = useRef<{
    rebuild: (p: Project, id: string, m: Mode3D) => void;
    setMode: (m: Mode3D, animate: boolean) => void;
    refresh: () => void;
  } | null>(null);

  useEffect(() => {
    const el = host.current!;
    // Lite mode keeps school laptops and budget phones smooth.
    const nav = navigator as Navigator & { deviceMemory?: number };
    const lite = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: !lite, powerPreference: lite ? "low-power" : "high-performance" });
    renderer.setPixelRatio(lite ? 1 : Math.min(devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !lite;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.35;

    const aspect = el.clientWidth / Math.max(1, el.clientHeight);
    const persp = new THREE.PerspectiveCamera(38, aspect, 0.01, 200);
    const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 200);
    let camera: THREE.Camera = persp;

    const hemi = new THREE.HemisphereLight(0xbfd4ff, 0x0b0d12, 0.3);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.01;
    scene.add(sun, sun.target);

    const controls = new OrbitControls(persp, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.screenSpacePanning = true;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.6;
    controls.enabled = interactive;

    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);
    const bloom = new UnrealBloomPass(new THREE.Vector2(el.clientWidth, el.clientHeight), 0.7, 0.45, 0.86);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    let root = new THREE.Group();
    scene.add(root);
    let dyn: Dyn = emptyDyn();
    let center = new THREE.Vector3();
    let radius = 2;
    let currentMode: Mode3D = mode;
    let builtAt = performance.now();

    // shared materials
    const M = {
      floor: new THREE.MeshStandardMaterial({ color: 0x0c0f16, roughness: 0.85, metalness: 0.1 }),
      body: new THREE.MeshStandardMaterial({ color: 0x1b2131, roughness: 0.42, metalness: 0.35 }),
      bodyTop: new THREE.MeshStandardMaterial({ color: 0x242b3e, roughness: 0.35, metalness: 0.3 }),
      low: new THREE.MeshStandardMaterial({ color: 0x2a3550, roughness: 0.5, metalness: 0.2 }),
      high: new THREE.MeshStandardMaterial({ color: 0x34f5a0, emissive: 0x34f5a0, emissiveIntensity: 1.6, roughness: 0.3 }),
      bus: new THREE.MeshStandardMaterial({ color: 0x3a8fc0, emissive: 0x2a8cc0, emissiveIntensity: 0.3, roughness: 0.35 }),
      x: new THREE.MeshStandardMaterial({ color: 0xf5a524, emissive: 0x8a5a10, emissiveIntensity: 0.6, roughness: 0.5 }),
      none: new THREE.MeshStandardMaterial({ color: 0x3a4258, roughness: 0.6 }),
      pin: new THREE.MeshStandardMaterial({ color: 0x9aa4bf, roughness: 0.3, metalness: 0.9 }),
      // PCB
      board: new THREE.MeshPhysicalMaterial({ color: 0x0a3d2a, roughness: 0.38, metalness: 0.05, clearcoat: 0.5, clearcoatRoughness: 0.4 }),
      boardEdge: new THREE.MeshStandardMaterial({ color: 0xb59a5a, roughness: 0.6 }),
      copper: new THREE.MeshStandardMaterial({ color: 0xd08a45, roughness: 0.32, metalness: 1 }),
      copperHigh: new THREE.MeshStandardMaterial({ color: 0xffc78a, emissive: 0x34f5a0, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.6 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xe7c066, roughness: 0.25, metalness: 1 }),
      ic: new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.55, metalness: 0.1 }),
      leg: new THREE.MeshStandardMaterial({ color: 0xd4d8e0, roughness: 0.2, metalness: 1 }),
      silk: new THREE.MeshBasicMaterial({ color: 0xf2f2ea }),
      tact: new THREE.MeshStandardMaterial({ color: 0x2a2c33, roughness: 0.5, metalness: 0.6 }),
      can: new THREE.MeshStandardMaterial({ color: 0xc8ccd4, roughness: 0.18, metalness: 1 }),
    };
    const flowMat = new THREE.MeshBasicMaterial({ color: 0xd8fff0 });
    const flow = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 10, 8), flowMat, 2000);
    flow.count = 0;
    flow.frustumCulled = false;
    scene.add(flow);

    // Workshop item flow: packets (cubes for single bits, capsules for buses) riding the belts.
    const PACKET_CAP = lite ? 350 : DEFAULT_FLOW.cap;
    const packetMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const bitPackets = new THREE.InstancedMesh(new THREE.BoxGeometry(0.034, 0.034, 0.034), packetMat, PACKET_CAP);
    const busGeo = new THREE.CapsuleGeometry(0.022, 0.045, 4, 10);
    busGeo.rotateZ(Math.PI / 2); // lie along +x, the direction of travel
    const busPackets = new THREE.InstancedMesh(busGeo, packetMat, PACKET_CAP);
    for (const m of [bitPackets, busPackets]) {
      m.count = 0;
      m.frustumCulled = false;
      m.setColorAt(0, new THREE.Color(1, 1, 1));
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.instanceColor!.setUsage(THREE.DynamicDrawUsage);
      scene.add(m);
    }
    // Delivery pops: expanding additive rings where an item lands in the hub.
    const POPS = 48;
    const popGeo = new THREE.RingGeometry(0.06, 0.085, 36);
    popGeo.rotateX(-Math.PI / 2);
    const popMesh = new THREE.InstancedMesh(popGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), POPS);
    popMesh.count = 0;
    popMesh.frustumCulled = false;
    popMesh.setColorAt(0, new THREE.Color(0, 0, 0));
    scene.add(popMesh);
    let pops: { x: number; z: number; t0: number; r: number; g: number; b: number }[] = [];

    // Workshop layers that update independently of a full rebuild.
    let batches = new Batches();
    let flowSim: PacketFlow | null = null;
    let tracks: Track[] = [];
    /** Supply lane feeding each track (null if not fed straight from the hub). */
    let trackLane: (number | null)[] = [];
    let workshop = false;
    let hub3d: Hub3D | null = null;
    let hubLay: HubLayout | null = null;
    let dies3d: ReturnType<typeof buildDies3D> | null = null;
    let ghost3d: ReturnType<typeof buildGhost3D> | null = null;
    let geoCache = new Map<string, THREE.BufferGeometry>();
    const cachedGeo = (key: string, make: () => THREE.BufferGeometry) => {
      let g = geoCache.get(key);
      if (!g) geoCache.set(key, (g = make()));
      return g;
    };

    // Hover highlight: a glowing frame around the part under the cursor.
    const hoverMat = new THREE.LineBasicMaterial({ color: 0xa5b0ff, transparent: true, opacity: 0.95 });
    const hoverBox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), hoverMat);
    hoverBox.visible = false;
    const hoverGlow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x7c8cff, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending }));
    hoverGlow.rotation.x = -Math.PI / 2;
    hoverGlow.visible = false;
    scene.add(hoverBox, hoverGlow);
    let hovered: string | null = null;

    const disposeGroup = (g: THREE.Object3D) => {
      g.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (mat && !Object.values(M).includes(mat as never)) {
          if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
          else mat.dispose();
        }
      });
    };

    const disposeWorkshop = () => {
      hub3d?.dispose();
      hub3d = null;
      hubLay = null;
      if (dies3d) {
        scene.remove(dies3d.group);
        dies3d.dispose();
        dies3d = null;
      }
      if (ghost3d) {
        scene.remove(ghost3d.group);
        ghost3d.dispose();
        ghost3d = null;
      }
    };

    const rebuild = (p: Project, id: string, m: Mode3D) => {
      disposeGroup(root);
      scene.remove(root);
      batches.dispose();
      batches = new Batches();
      for (const g of geoCache.values()) g.dispose();
      geoCache = new Map();
      disposeWorkshop();
      flowSim = null;
      tracks = [];
      trackLane = [];
      pops = [];
      root = new THREE.Group();
      scene.add(root);
      dyn = emptyDyn();
      setHover(null);
      const circuit = p.circuits[id];
      if (!circuit) return;
      const pcb = m === "pcb";
      workshop = !!p.workshop && id === p.main && !pcb;
      buildScene(circuit, p, pcb);
      batches.finalize(root);
      if (workshop) {
        flowSim = new PacketFlow(tracks, { ...DEFAULT_FLOW, cap: PACKET_CAP });
        flowSim.observe((n, w) => engine.value(n, w), performance.now());
        rebuildDies(true);
        rebuildGhost(true);
        updateBeacon();
      }
      builtAt = performance.now();
    };

    /** Die plates (space platforms) follow the `dies` store without a full rebuild. */
    let diesKey = "";
    let ghostRef: unknown[] = [];
    const rebuildDies = (force = false) => {
      const key = workshop ? JSON.stringify(dies.get().rects) : "";
      if (!force && key === diesKey) return;
      diesKey = key;
      if (dies3d) {
        scene.remove(dies3d.group);
        dies3d.dispose();
        dies3d = null;
      }
      if (!workshop) return;
      const rects = dies.get().rects;
      if (!rects.length) return;
      dies3d = buildDies3D(rects);
      scene.add(dies3d.group);
    };
    /** The blueprint ghost follows the `ghost` store as a hologram. */
    const rebuildGhost = (force = false) => {
      const g0 = ghost.get();
      if (!force && workshop && g0.parts === ghostRef[0] && g0.wires === ghostRef[1]) return;
      ghostRef = [g0.parts, g0.wires];
      if (ghost3d) {
        scene.remove(ghost3d.group);
        ghost3d.dispose();
        ghost3d = null;
      }
      if (!workshop) return;
      const g = ghost.get();
      if (!g.parts.length && !g.wires.length) return;
      const { project: p, circuitId: id } = live.current;
      ghost3d = buildGhost3D(g.parts, g.wires, p.circuits[id], p);
      scene.add(ghost3d.group);
    };
    const unsubDies = dies.subscribe(() => rebuildDies());
    const unsubGhost = ghost.subscribe(() => rebuildGhost());

    /** The beacon shows the order the hub is asking for and how far along it is. */
    const updateBeacon = () => {
      if (!hub3d) return;
      const c = live.current.project.circuits[live.current.circuitId];
      const ids = (c?.parts ?? []).filter((x) => x.id.startsWith("hub_")).map((x) => x.id);
      const hp = readHub();
      let pref = null;
      try {
        pref = currentOrder();
      } catch {
        /* research state unavailable (e.g. tests) */
      }
      const o = orderForTerminals(ids, ORDERS, hp.completed, pref);
      hub3d.setOrder(o ? { symbol: o.symbol, title: tx(o.title, editor.get().locale), delivered: Math.min(o.amount, hp.delivered[o.id] ?? 0), amount: o.amount } : null);
    };

    const buildScene = (circuit: Circuit, p: Project, pcb: boolean) => {
      // bounds
      let x0 = Infinity,
        y0 = Infinity,
        x1 = -Infinity,
        y1 = -Infinity;
      for (const part of circuit.parts) {
        const b = partBounds(part, p);
        x0 = Math.min(x0, b.x);
        y0 = Math.min(y0, b.y);
        x1 = Math.max(x1, b.x + b.w);
        y1 = Math.max(y1, b.y + b.h);
      }
      if (!circuit.parts.length) {
        x0 = -10;
        y0 = -6;
        x1 = 10;
        y1 = 6;
      }
      const routes = routeCircuit(circuit, p);
      for (const pts of routes.values())
        for (const pt of pts) {
          x0 = Math.min(x0, pt.x);
          x1 = Math.max(x1, pt.x);
          y0 = Math.min(y0, pt.y);
          y1 = Math.max(y1, pt.y);
        }
      // the workshop's hub buildings and die plates are part of the factory to frame
      let terms: TerminalBox[] = [];
      if (workshop) {
        terms = circuit.parts.filter((x) => x.id.startsWith("hub_")).map((x) => ({ id: x.id, ...partBounds(x, p) }));
        hubLay = hubLayout(terms);
        const u = unionRect([hubLay.bounds, ...dies.get().rects]);
        if (u) {
          x0 = Math.min(x0, u.x);
          y0 = Math.min(y0, u.y - 1);
          x1 = Math.max(x1, u.x + u.w);
          y1 = Math.max(y1, u.y + u.h);
        }
      }
      const margin = pcb ? 4 : 6;
      const bx0 = (x0 - margin) * S;
      const bz0 = (y0 - margin) * S;
      const bw = (x1 - x0 + margin * 2) * S;
      const bd = (y1 - y0 + margin * 2) * S;
      center = new THREE.Vector3(bx0 + bw / 2, 0, bz0 + bd / 2);
      radius = Math.max(bw, bd) * 0.62 + 0.4;
      const boardTop = pcb ? 0.016 : 0;

      // ground / board
      if (pcb) {
        const shape = roundedRectShape(bw, bd, 0.12);
        const board = new THREE.Mesh(extrude(shape, 0.016, 0.002), M.board);
        board.position.set(bx0, 0, bz0);
        board.receiveShadow = true;
        root.add(board);
        // mounting holes
        for (const [hx, hz] of [
          [0.12, 0.12],
          [bw - 0.12, 0.12],
          [0.12, bd - 0.12],
          [bw - 0.12, bd - 0.12],
        ]) {
          const ring = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.055, 24), M.gold);
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(bx0 + hx!, boardTop + 0.002, bz0 + hz!);
          root.add(ring);
          const hole = new THREE.Mesh(new THREE.CircleGeometry(0.03, 24), new THREE.MeshBasicMaterial({ color: 0x050607 }));
          hole.rotation.x = -Math.PI / 2;
          hole.position.set(bx0 + hx!, boardTop + 0.0025, bz0 + hz!);
          root.add(hole);
        }
        // board title silkscreen
        const title = new THREE.Mesh(
          new THREE.PlaneGeometry(Math.min(1.2, bw * 0.6), Math.min(1.2, bw * 0.6) / 8),
          new THREE.MeshBasicMaterial({ map: labelTexture(`${p.name.toUpperCase()}  ·  REV A`, { font: "600 44px JetBrains Mono, monospace", color: "#eef0e6", w: 1024, h: 128 }), transparent: true }),
        );
        title.rotation.x = -Math.PI / 2;
        title.position.set(center.x, boardTop + 0.002, bz0 + bd - 0.14);
        root.add(title);
        // floor
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x07080b, roughness: 1, envMapIntensity: 0 }));
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.2;
        floor.receiveShadow = true;
        root.add(floor);
      } else if (workshop) {
        // factory floor: steel plates with a fine line per grid cell, a seam every 16 cells
        const tex = floorTexture();
        const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.9, metalness: 0.08 });
        const geo = extrude(roundedRectShape(bw, bd, 0.2), 0.04, 0.01);
        // planar UVs in world space so tiles line up with the grid
        const pos = geo.attributes.position!;
        const uv = new Float32Array(pos.count * 2);
        for (let i = 0; i < pos.count; i++) {
          uv[i * 2] = (pos.getX(i) + bx0) / (S * 16);
          uv[i * 2 + 1] = (pos.getZ(i) + bz0) / (S * 16);
        }
        geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
        const floor = new THREE.Mesh(geo, fm);
        floor.position.set(bx0, -0.05, bz0); // bevelled top lands exactly at y = 0
        floor.receiveShadow = true;
        root.add(floor);
        const under = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x050609, roughness: 1, envMapIntensity: 0 }));
        under.rotation.x = -Math.PI / 2;
        under.position.y = -0.3;
        under.receiveShadow = true;
        root.add(under);
        if (hubLay) {
          hub3d = buildHub3D(hubLay, terms, lite);
          root.add(hub3d.group);
          dyn.risers.push({ obj: hub3d.group, delay: 0 });
        }
      } else {
        const floor = new THREE.Mesh(extrude(roundedRectShape(bw, bd, 0.2), 0.04, 0.01), M.floor);
        floor.position.set(bx0, -0.04, bz0);
        floor.receiveShadow = true;
        root.add(floor);
        const grid = new THREE.GridHelper(Math.max(bw, bd), Math.round(Math.max(bw, bd) / (S * 2)), 0x1f2638, 0x161b28);
        grid.position.set(center.x, 0.0015, center.z);
        (grid.material as THREE.Material).transparent = true;
        (grid.material as THREE.Material).opacity = 0.7;
        const clip = new THREE.Group();
        clip.add(grid);
        grid.scale.set(bw / Math.max(bw, bd), 1, bd / Math.max(bw, bd));
        root.add(clip);
        const under = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0x050609, roughness: 1, envMapIntensity: 0 }));
        under.rotation.x = -Math.PI / 2;
        under.position.y = -0.3;
        under.receiveShadow = true;
        root.add(under);
      }

      // wires / traces
      for (const wire of circuit.wires) {
        const pts = routes.get(wire.id);
        if (!pts || pts.length < 2) continue;
        const from = circuit.parts.find((x) => x.id === wire.from.part);
        if (!from) continue;
        const width = partGeom(from, p).pins.find((x) => x.id === wire.from.pin)?.width ?? 1;
        const net = engine.netAt(wire.from.part, wire.from.pin, "out");
        const group = new THREE.Group();
        if (pcb) {
          const tw = width > 1 ? 0.034 : 0.018;
          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1]!;
            const b = pts[i]!;
            const len = Math.hypot(b.x - a.x, b.y - a.y) * S;
            const seg = new THREE.Mesh(new THREE.BoxGeometry(len + tw, 0.003, tw), M.copper);
            seg.position.set(((a.x + b.x) / 2) * S, boardTop + 0.0016, ((a.y + b.y) / 2) * S);
            seg.rotation.y = -Math.atan2(b.y - a.y, b.x - a.x);
            group.add(seg);
          }
          for (const end of [pts[0]!, pts[pts.length - 1]!]) {
            const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 20), M.gold);
            pad.position.set(end.x * S, boardTop + 0.002, end.y * S);
            group.add(pad);
          }
          // a via at the midpoint bend makes it look routed on two layers
          if (pts.length > 3) {
            const mid = pts[Math.floor(pts.length / 2)]!;
            const via = new THREE.Mesh(new THREE.RingGeometry(0.008, 0.022, 16), M.gold);
            via.rotation.x = -Math.PI / 2;
            via.position.set(mid.x * S, boardTop + 0.0036, mid.y * S);
            group.add(via);
          }
          root.add(group);
          const mesh = group.children[0] as THREE.Mesh;
          dyn.wires.push({ mesh, net, width, pts, len: polylineLength(pts), to: 0 });
          (mesh.userData as { group: THREE.Group }).group = group;
        } else if (workshop) {
          // Shapez-style belt: dark track with a lit centre strip, one instance per segment
          const refs: [Batch, number][] = [];
          const bw2 = width > 1 ? 0.07 : 0.045;
          const strip = width > 1 ? 0.04 : 0.022;
          const I = new THREE.Matrix4();
          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1]!;
            const b = pts[i]!;
            const len = Math.hypot(b.x - a.x, b.y - a.y) * S;
            if (len <= 0) continue;
            const m = new THREE.Matrix4().compose(
              new THREE.Vector3(((a.x + b.x) / 2) * S, 0, ((a.y + b.y) / 2) * S),
              new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.atan2(b.y - a.y, b.x - a.x)),
              new THREE.Vector3(1, 1, 1),
            );
            batches.add("belt-base", () => ({ geo: new THREE.BoxGeometry(1, 1, 1), mat: emitMaterial({ roughness: 0.75, metalness: 0.4 }), rise: false, cast: false }), I, m.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(0, 0.008, 0), new THREE.Quaternion(), new THREE.Vector3(len + bw2, 0.016, bw2))), 0x111622);
            refs.push(batches.add("belt-strip", () => ({ geo: new THREE.BoxGeometry(1, 1, 1), mat: emitMaterial({ roughness: 0.4, metalness: 0.1 }), rise: false, cast: false }), I, m.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(0, 0.0175, 0), new THREE.Quaternion(), new THREE.Vector3(len + strip, 0.004, strip))), 0x2a3550));
          }
          dyn.belts.push({ net, width, refs });
          const sink = isHubOut(wire.to.part) ? wire.to.part : undefined;
          tracks.push(makeTrack(pts, net, width, sink));
          trackLane.push(wire.from.part.startsWith("hub_i") ? laneOf(wire.from.part) : null);
        } else {
          const path = new THREE.CurvePath<THREE.Vector3>();
          const h = 0.025;
          const v3 = (q: Vec) => new THREE.Vector3(q.x * S, h, q.y * S);
          for (let i = 1; i < pts.length; i++) path.add(new THREE.LineCurve3(v3(pts[i - 1]!), v3(pts[i]!)));
          const r = width > 1 ? 0.022 : 0.012;
          const geo = new THREE.TubeGeometry(path, Math.max(8, pts.length * 12), r, 8, false);
          const mesh = new THREE.Mesh(geo, M.low);
          mesh.castShadow = true;
          root.add(mesh);
          dyn.wires.push({ mesh, net, width, pts, len: polylineLength(pts), to: 0 });
          // joints so corners look solid
          for (const q of pts.slice(1, -1)) {
            const j = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), M.low);
            j.position.copy(v3(q));
            mesh.add(j);
            j.position.sub(mesh.position);
          }
        }
      }

      // parts
      const counters: Record<string, number> = {};
      const bom = new Map<string, number>();
      for (const part of circuit.parts) {
        const g = partGeom(part, p);
        const props = propsOf(part);
        const def = LIBRARY[part.kind];
        const holder = new THREE.Group();
        holder.position.set(part.x * S, boardTop, part.y * S);
        const body = new THREE.Group();
        const W = g.w * S;
        const H = g.h * S;
        switch (part.rot) {
          case 1:
            body.position.set(H, 0, 0);
            body.rotation.y = -Math.PI / 2;
            break;
          case 2:
            body.position.set(W, 0, H);
            body.rotation.y = -Math.PI;
            break;
          case 3:
            body.position.set(0, 0, W);
            body.rotation.y = (-3 * Math.PI) / 2;
            break;
        }
        holder.add(body);
        root.add(holder);
        const b = partBounds(part, p);
        const cx = (b.w * S) / 2;
        const cz = (b.h * S) / 2;
        body.updateMatrix();
        const delay = (part.x - x0) * 12 + Math.random() * 60;
        cur = { id: part.id, pre: new THREE.Matrix4().makeTranslation(part.x * S, boardTop, part.y * S), bodyM: body.matrix.clone(), delay };
        dyn.rects.push({ id: part.id, x0: b.x, y0: b.y, x1: b.x + b.w, y1: b.y + b.h, top: GATES.has(part.kind) ? 0.14 : 0.12 });
        const prefix = REF[part.kind] ?? "U";
        counters[prefix] = (counters[prefix] ?? 0) + 1;
        const ref = `${prefix}${counters[prefix]}`;
        const pkgName = part.kind === "chip" ? p.circuits[String(part.props.circuit)]?.name ?? "ASIC" : (def?.pkg?.(props) ?? def?.name ?? part.kind);
        if (pcb && !["const", "split", "merge"].includes(part.kind)) bom.set(pkgName, (bom.get(pkgName) ?? 0) + 1);

        const flatLabel = (text: string, w: number, h: number, y: number, opts: Parameters<typeof labelTexture>[1] = {}) => {
          const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: labelTexture(text, opts), transparent: true, depthWrite: false }));
          plane.rotation.x = -Math.PI / 2;
          plane.position.set(cx, y, cz);
          holder.add(plane);
          return plane;
        };

        if (part.kind === "screen") {
          const n = 1 << Number(props.res ?? 4);
          const rgb = props.color !== "mono";
          const frame = new THREE.Mesh(extrude(roundedRectShape(W, H, 0.06), pcb ? 0.05 : 0.09, 0.012), pcb ? M.ic : M.body);
          body.add(frame);
          const data = new Uint8Array(n * n * 4);
          const tex = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
          tex.magFilter = THREE.NearestFilter;
          tex.minFilter = THREE.NearestFilter;
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.flipY = false;
          const side = Math.min(W, H) - 0.18;
          const panel = new THREE.Mesh(new THREE.PlaneGeometry(side, side), new THREE.MeshBasicMaterial({ map: tex, color: 0xcfcfcf }));
          panel.rotation.x = -Math.PI / 2;
          panel.position.set(W - side / 2 - 0.06, (pcb ? 0.05 : 0.09) + 0.016, H / 2);
          body.add(panel);
          dyn.fbs.push({ tex, data, key: part.id, n, rgb, ver: -1 });
        } else if (pcb) buildPcbPart(part, body, holder, g, W, H, cx, cz, ref, pkgName, flatLabel);
        else buildLogicPart(part, body, holder, g, W, H, cx, cz, flatLabel);

        if (!pcb) {
          // soft contact shadow: reads as ambient occlusion, and still works in lite mode
          const blob = new THREE.Matrix4().compose(new THREE.Vector3(cx, workshop ? 0.003 : 0.0125, cz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), new THREE.Vector3(b.w * S + 0.16, b.h * S + 0.16, 1));
          batches.add("blob", () => ({ geo: new THREE.PlaneGeometry(1, 1), mat: new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false, color: 0xffffff }), rise: false, cast: false, receive: false }), cur.pre, blob, 0xffffff);
          // name tag billboard for labelled parts and chips (shown when zoomed in)
          const chipC = part.kind === "chip" ? p.circuits[String(part.props.circuit)] : undefined;
          const tagText = part.label ?? chipC?.name;
          if (tagText && dyn.tags.length < 400) {
            const tex = tagTexture(tagText, chipC?.color ?? (part.id.startsWith("hub_o") ? "#34d399" : part.id.startsWith("hub_") ? "#38bdf8" : "#7c8cff"));
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
            const img = tex.image as HTMLCanvasElement;
            const h = 0.085;
            sp.scale.set((h * img.width) / img.height, h, 1);
            sp.position.set(part.x * S + cx, boardTop + 0.32, part.y * S + cz);
            sp.renderOrder = 5;
            sp.visible = false;
            sp.userData.partId = part.id;
            root.add(sp);
            dyn.tags.push(sp);
          }
        }

        holder.userData.partId = part.id;
        if (holder.children.length === 1 && body.children.length === 0) {
          // fully instanced (e.g. gates): nothing left in the scene graph for this part
          root.remove(holder);
          continue;
        }
        holder.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
        dyn.risers.push({ obj: holder, delay });
      }
      onStats?.([...bom.entries()].sort((a, b) => b[1] - a[1]));
      refresh();
    };

    /** Instancing context for the part being built (logic look). */
    let cur = { id: "", pre: new THREE.Matrix4(), bodyM: new THREE.Matrix4(), delay: 0 };
    const pinMat = () => ({ geo: new THREE.CylinderGeometry(0.014, 0.014, 0.02, 12), mat: emitMaterial({ roughness: 0.3, metalness: 0.9 }) });
    const pinMarkers = (_body: THREE.Group, g: ReturnType<typeof partGeom>, W: number, H: number, y: number) => {
      for (const pin of g.pins) {
        const x = pin.side === "l" ? 0 : pin.side === "r" ? W : pin.at * S;
        const z = pin.side === "t" ? 0 : pin.side === "b" ? H : pin.at * S;
        batches.add("pin", pinMat, cur.pre, cur.bodyM.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)), 0x9aa4bf, 0, cur.delay, cur.id);
      }
    };

    /** Gates are drawn instanced (one call per gate shape), tinted with their family colour. */
    const buildGate = (part: Part, g: ReturnType<typeof partGeom>, W: number, H: number, cx: number, cz: number) => {
      const k = part.kind;
      const hue = new THREE.Color(GATE_HUE[k] ?? "#94a3b8");
      const refs: [Batch, number][] = [];
      const tint = BODY.clone().lerp(hue, 0.28);
      refs.push(batches.add(`gate:${k}:${W.toFixed(3)}:${H.toFixed(3)}`, () => ({ geo: extrude(gateShape(k, W, H), 0.12, 0.014), mat: emitMaterial() }), cur.pre, cur.bodyM, tint, 0, cur.delay, cur.id));
      if (k === "nand" || k === "nor" || k === "xnor" || k === "not") {
        const post = cur.bodyM.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(W - 0.03, 0.07, H / 2), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2), new THREE.Vector3(1, 1, 1)));
        refs.push(batches.add("bubble", () => ({ geo: new THREE.TorusGeometry(0.022, 0.009, 10, 24), mat: emitMaterial({ roughness: 0.35 }) }), cur.pre, post, tint, 0, cur.delay, cur.id));
      }
      // family name on top, in the family colour (unrotated so it always reads upright)
      const lw = W * 0.6;
      const label = new THREE.Matrix4().compose(new THREE.Vector3(cx, 0.142, cz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), new THREE.Vector3(lw, lw / 2, 1));
      batches.add(`glabel:${k}`, () => ({ geo: new THREE.PlaneGeometry(1, 1), mat: new THREE.MeshBasicMaterial({ map: labelTexture(k.toUpperCase(), { color: GATE_HUE[k] ?? "#c9d1e6", font: "800 60px Inter, sans-serif" }), transparent: true, depthWrite: false }), cast: false, receive: false }), cur.pre, label, 0xffffff, 0, cur.delay, cur.id);
      pinMarkers(new THREE.Group(), g, W, H, 0.03);
      const outPin = g.pins.find((x) => x.dir === "out");
      dyn.gates.push({ id: part.id, net: outPin ? engine.netAt(part.id, outPin.id, "out") : -1, hue, refs });
    };

    const buildLogicPart = (
      part: Part,
      body: THREE.Group,
      holder: THREE.Group,
      g: ReturnType<typeof partGeom>,
      W: number,
      H: number,
      cx: number,
      cz: number,
      flatLabel: (text: string, w: number, h: number, y: number, opts?: Parameters<typeof labelTexture>[1]) => THREE.Mesh,
    ) => {
      const props = propsOf(part);
      const k = part.kind;
      const net = (pin: string, dir: "in" | "out") => engine.netAt(part.id, pin, dir);
      if (GATES.has(k)) {
        buildGate(part, g, W, H, cx, cz);
        return;
      }
      if (k === "switch" || k === "button" || k === "number") {
        const base = new THREE.Mesh(extrude(roundedRectShape(W, H, 0.04), 0.06, 0.01), M.body);
        base.position.z = 0;
        body.add(base);
        base.position.set(0, 0, 0);
        base.geometry.translate(0, 0, 0);
        if (k === "number") {
          const screen = new THREE.MeshBasicMaterial({ map: labelTexture("0", { color: "#5ac8fa", bg: "#081018", font: "700 72px JetBrains Mono" }) });
          const s = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.8, H * 0.7), screen);
          s.rotation.x = -Math.PI / 2;
          s.position.set(cx, 0.075, cz);
          holder.add(s);
          dyn.screens.push({ mat: screen, net: net("o", "out"), width: Number(props.bits ?? 4), fmt: "dec", kind: k, color: "#5ac8fa" });
          dyn.pickables.push(s);
          s.userData.partId = part.id;
        } else if (k === "switch") {
          const pivot = new THREE.Group();
          pivot.position.set(W / 2, 0.06, H / 2);
          const lever = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.03), M.pin);
          lever.position.y = 0.07;
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), new THREE.MeshStandardMaterial({ color: 0x6c7489, roughness: 0.3 }));
          cap.position.y = 0.14;
          pivot.add(lever, cap);
          body.add(pivot);
          dyn.levers.push({ obj: pivot, key: part.id, kind: "switch" });
          dyn.pickables.push(base, lever, cap);
        } else {
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.32, H * 0.36, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0xff5a5f, roughness: 0.35 }));
          cap.position.set(W / 2, 0.085, H / 2);
          body.add(cap);
          dyn.levers.push({ obj: cap, key: part.id, kind: "button" });
          dyn.pickables.push(base, cap);
        }
        base.userData.partId = part.id;
        holder.userData.partId = part.id;
        pinMarkers(body, g, W, H, 0.03);
        if (part.label) {
          const l = flatLabel(part.label, 0.4, 0.2, 0.002, { color: termInk(part.id), font: "600 56px Inter, sans-serif" });
          // workshop terminals stand on a loading dock: lift their labels above it
          l.position.set(-0.22, workshop ? 0.03 : 0.002, cz);
        }
        return;
      }
      if (k === "led") {
        const color = new THREE.Color(String(props.color ?? "#34f5a0"));
        const base = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.48, W * 0.5, 0.03, 32), M.body);
        base.position.set(W / 2, 0.015, H / 2);
        const mat = new THREE.MeshPhysicalMaterial({ color: color.clone().multiplyScalar(0.25), emissive: color, emissiveIntensity: 0, roughness: 0.15, transmission: 0.2, thickness: 0.1 });
        const dome = new THREE.Mesh(new THREE.SphereGeometry(W * 0.42, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat);
        dome.position.set(W / 2, 0.03, H / 2);
        body.add(base, dome);
        const light = new THREE.PointLight(color, 0, 0.8, 2);
        light.position.set(W / 2, 0.12, H / 2);
        body.add(light);
        dyn.leds.push({ mat, net: net("i", "in"), color, light });
        if (part.label) {
          const l = flatLabel(part.label, 0.4, 0.2, 0.002, { color: termInk(part.id), font: "600 56px Inter, sans-serif" });
          // workshop terminals stand on a loading dock: lift their labels above it
          l.position.set(W + 0.22, workshop ? 0.03 : 0.002, cz);
        }
        return;
      }
      if (k === "probe" || k === "hex" || k === "seg7") {
        const base = new THREE.Mesh(extrude(roundedRectShape(W, H, 0.03), 0.07, 0.01), M.body);
        body.add(base);
        const color = k === "probe" ? "#7dffc4" : String(props.color ?? (k === "hex" ? "#ffb547" : "#ff5a5f"));
        const screen = new THREE.MeshBasicMaterial({ map: labelTexture("", { bg: "#050807" }) });
        const sw = k === "probe" ? W * 0.86 : W * 0.75;
        const sh = k === "probe" ? H * 0.7 : H * 0.85;
        const s = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), screen);
        s.rotation.x = -Math.PI / 2;
        s.position.set(cx, 0.085, cz);
        holder.add(s);
        const fmt = String(props.format ?? "dec");
        if (k === "seg7") dyn.screens.push({ mat: screen, net: -1, width: 7, fmt: "seg7:" + part.id, kind: k, color });
        else dyn.screens.push({ mat: screen, net: net("i", "in"), width: k === "hex" ? 4 : Number(props.bits ?? 4), fmt: k === "hex" ? "hexdigit" : fmt, kind: k, color });
        pinMarkers(body, g, W, H, 0.03);
        return;
      }
      if (k === "clock") {
        const base = new THREE.Mesh(extrude(roundedRectShape(W, H, 0.04), 0.08, 0.01), M.body);
        body.add(base);
        const mat = new THREE.MeshStandardMaterial({ color: 0x1b2131, emissive: 0x7c8cff, emissiveIntensity: 0 });
        const top = new THREE.Mesh(new THREE.BoxGeometry(W * 0.5, 0.01, H * 0.4), mat);
        top.position.set(W / 2, 0.095, H / 2);
        body.add(top);
        dyn.clocks.push({ mat, net: net("o", "out") });
        flatLabel("CLK", W * 0.5, W * 0.25, 0.1, { color: "#a5b0ff" });
        pinMarkers(body, g, W, H, 0.03);
        return;
      }
      if (k === "split" || k === "merge") {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, H - 0.1), M.bus);
        bar.position.set(k === "split" ? 0.03 : W - 0.03, 0.025, H / 2);
        body.add(bar);
        pinMarkers(body, g, W, H, 0.02);
        return;
      }
      if (k === "const") {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.35, W * 0.35, 0.04, 24), Number(props.value) ? M.high : M.low);
        m.position.set(W / 2, 0.02, H / 2);
        body.add(m);
        return;
      }
      // Generic block (mux, adder, memory, chips)
      const isChip = k === "chip";
      const chipC = isChip ? live.current.project.circuits[String(part.props.circuit)] : undefined;
      const height = k === "ram" || k === "rom" ? 0.16 : isChip ? 0.14 : 0.11;
      let shape = roundedRectShape(W, H, 0.035);
      if (k === "mux" || k === "demux") {
        shape = new THREE.Shape();
        const i = 0.09;
        if (k === "mux") {
          shape.moveTo(0, 0);
          shape.lineTo(W, -i);
          shape.lineTo(W, -H + i);
          shape.lineTo(0, -H);
        } else {
          shape.moveTo(0, -i);
          shape.lineTo(W, 0);
          shape.lineTo(W, -H);
          shape.lineTo(0, -H + i);
        }
      }
      const mesh = new THREE.Mesh(cachedGeo(`blk:${k}:${W}:${H}:${height}`, () => extrude(shape, height, 0.012)), M.body);
      body.add(mesh);
      const accent = isChip ? chipC?.color ?? "#7c8cff" : ({ dff: "#60a5fa", reg: "#60a5fa", counter: "#60a5fa", ram: "#818cf8", rom: "#818cf8", add: "#f59e0b", cmp: "#f59e0b", decoder: "#2dd4bf" } as Record<string, string>)[k];
      if (accent && k !== "mux" && k !== "demux") {
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(W - 0.04, 0.008, 0.035),
          new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.22 }),
        );
        strip.position.set(W / 2, height + 0.016, 0.04);
        body.add(strip);
      }
      const title = isChip ? chipC?.glyph || chipC?.name || "CHIP" : ({ decoder: "DEC", add: "ADD", cmp: "CMP", dff: "D FF", reg: "REG", counter: "CTR", ram: "RAM", rom: "ROM", mux: "MUX", demux: "DMX" } as Record<string, string>)[k] ?? k.toUpperCase();
      if (isChip && accent) {
        // a softly glowing accent skirt makes each custom chip family recognisable from afar
        const skirt = new THREE.Mesh(
          cachedGeo(`skirt:${W}:${H}`, () => extrude(roundedRectShape(W + 0.03, H + 0.03, 0.045), 0.022, 0.004)),
          new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.2 }),
        );
        skirt.position.set(-0.015, 0, -0.015);
        body.add(skirt);
      }
      flatLabel(title, Math.min(W, H) * 0.9, Math.min(W, H) * 0.45, height + 0.025, { color: isChip ? "#f4f6fb" : "#e8ebf3", font: isChip ? "800 64px Inter, sans-serif" : undefined });
      if (k === "counter" || k === "reg") {
        const screen = new THREE.MeshBasicMaterial({ map: labelTexture("", {}), transparent: true });
        const s = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.7, H * 0.25), screen);
        s.rotation.x = -Math.PI / 2;
        s.position.set(cx, height + 0.026, cz + H * 0.28);
        holder.add(s);
        dyn.screens.push({ mat: screen, net: engine.netAt(part.id, "q", "out"), width: Number(props.bits ?? 4), fmt: "hex", kind: "inline", color: "#5ac8fa" });
      }
      pinMarkers(body, g, W, H, 0.03);
    };

    const buildPcbPart = (
      part: Part,
      body: THREE.Group,
      holder: THREE.Group,
      g: ReturnType<typeof partGeom>,
      W: number,
      H: number,
      cx: number,
      cz: number,
      ref: string,
      pkgName: string,
      flatLabel: (text: string, w: number, h: number, y: number, opts?: Parameters<typeof labelTexture>[1]) => THREE.Mesh,
    ) => {
      const props = propsOf(part);
      const k = part.kind;
      const net = (pin: string, dir: "in" | "out") => engine.netAt(part.id, pin, dir);
      const silkOpts = { color: "#f2f2ea", font: "600 52px JetBrains Mono, monospace" };
      // silkscreen outline
      const outline = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(W + 0.04, 0.0001, H + 0.04)),
        new THREE.LineBasicMaterial({ color: 0xf2f2ea, transparent: true, opacity: 0.85 }),
      );
      outline.position.set(W / 2, 0.0008, H / 2);
      body.add(outline);
      const refLabel = flatLabel(ref, 0.36, 0.11, 0.001, silkOpts);
      refLabel.position.set(cx, 0.001, -0.08);
      // pads for every pin
      for (const pin of g.pins) {
        const x = pin.side === "l" ? 0 : pin.side === "r" ? W : pin.at * S;
        const z = pin.side === "t" ? 0 : pin.side === "b" ? H : pin.at * S;
        const pad = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.004, 0.04), M.gold);
        pad.position.set(x, 0.002, z);
        body.add(pad);
      }
      if (k === "led") {
        const color = new THREE.Color(String(props.color ?? "#34f5a0"));
        const mat = new THREE.MeshPhysicalMaterial({ color: color.clone().multiplyScalar(0.55), emissive: color, emissiveIntensity: 0, roughness: 0.08, transmission: 0.55, thickness: 0.2, transparent: true, opacity: 0.92 });
        const r = W * 0.36;
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, 0.1, 32), mat);
        cyl.position.set(W / 2, 0.06, H / 2);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat);
        dome.position.set(W / 2, 0.11, H / 2);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.15, r * 1.15, 0.012, 32), mat);
        rim.position.set(W / 2, 0.012, H / 2);
        body.add(cyl, dome, rim);
        const light = new THREE.PointLight(color, 0, 0.9, 2);
        light.position.set(W / 2, 0.2, H / 2);
        body.add(light);
        dyn.leds.push({ mat, net: net("i", "in"), color, light });
        return;
      }
      if (k === "switch" || k === "button" || k === "number") {
        const base = new THREE.Mesh(new THREE.BoxGeometry(W * 0.8, 0.07, H * 0.85), M.tact);
        base.position.set(W / 2, 0.035, H / 2);
        body.add(base);
        dyn.pickables.push(base);
        if (k === "switch") {
          const slot = new THREE.Mesh(new THREE.BoxGeometry(W * 0.5, 0.004, H * 0.3), new THREE.MeshStandardMaterial({ color: 0x050505 }));
          slot.position.set(W / 2, 0.072, H / 2);
          const pivot = new THREE.Group();
          pivot.position.set(W / 2, 0.07, H / 2);
          const lever = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.06), new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.4 }));
          lever.position.y = 0.025;
          pivot.add(lever);
          body.add(slot, pivot);
          dyn.levers.push({ obj: pivot, key: part.id, kind: "slide" });
          dyn.pickables.push(lever);
        } else if (k === "button") {
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.28, H * 0.28, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 }));
          cap.position.set(W / 2, 0.09, H / 2);
          body.add(cap);
          dyn.levers.push({ obj: cap, key: part.id, kind: "button" });
          dyn.pickables.push(cap);
        } else {
          const bits = Number(props.bits ?? 4);
          const dip = new THREE.MeshBasicMaterial({ map: labelTexture("", {}) });
          const s = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.75, H * 0.6), dip);
          s.rotation.x = -Math.PI / 2;
          s.position.set(cx, 0.072, cz);
          holder.add(s);
          dyn.screens.push({ mat: dip, net: net("o", "out"), width: bits, fmt: "dipswitch", kind: k, color: "#ffffff" });
          dyn.pickables.push(s);
          s.userData.partId = part.id;
        }
        base.userData.partId = part.id;
        return;
      }
      if (k === "clock") {
        const can = new THREE.Mesh(extrude(roundedRectShape(W * 0.8, H * 0.7, 0.05), 0.07, 0.01), M.can);
        can.position.set(W * 0.1, 0, H * 0.15);
        body.add(can);
        const mat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x34f5a0, emissiveIntensity: 0 });
        const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 12), mat);
        dot.position.set(W * 0.82, 0.08, H * 0.3);
        body.add(dot);
        dyn.clocks.push({ mat, net: net("o", "out") });
        flatLabel("1.000MHz", W * 0.7, W * 0.17, 0.083, { color: "#30343c", font: "700 48px JetBrains Mono, monospace" });
        return;
      }
      if (k === "probe" || k === "hex" || k === "seg7") {
        const pcbMod = new THREE.Mesh(new THREE.BoxGeometry(W * 0.95, 0.03, H * 0.95), new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.5 }));
        pcbMod.position.set(W / 2, 0.06, H / 2);
        body.add(pcbMod);
        const color = k === "probe" ? "#7dffc4" : String(props.color ?? (k === "hex" ? "#ffb547" : "#ff5a5f"));
        const screen = new THREE.MeshBasicMaterial({ map: labelTexture("", {}) });
        const s = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.8, H * (k === "probe" ? 0.65 : 0.85)), screen);
        s.rotation.x = -Math.PI / 2;
        s.position.set(cx, 0.077, cz);
        holder.add(s);
        if (k === "seg7") dyn.screens.push({ mat: screen, net: -1, width: 7, fmt: "seg7:" + part.id, kind: k, color });
        else dyn.screens.push({ mat: screen, net: net("i", "in"), width: k === "hex" ? 4 : Number(props.bits ?? 4), fmt: k === "hex" ? "hexdigit" : String(props.format ?? "dec"), kind: k, color });
        return;
      }
      if (k === "split" || k === "merge") {
        // bus breakouts are just copper fan-outs on a real board
        outline.visible = false;
        refLabel.visible = false;
        return;
      }
      if (k === "const") {
        // passive: a resistor network / jumper
        const res = new THREE.Mesh(new THREE.CapsuleGeometry(Math.min(W, H) * 0.12, Math.max(W, H) * 0.35, 6, 12), new THREE.MeshStandardMaterial({ color: 0xc9b38a, roughness: 0.6 }));
        res.rotation.z = Math.PI / 2;
        if (H > W) res.rotation.set(Math.PI / 2, 0, 0);
        res.position.set(W / 2, 0.04, H / 2);
        body.add(res);
        return;
      }
      // ICs: DIP packages, custom chips as QFP
      const isChip = k === "chip";
      if (isChip) {
        const side = Math.min(W, H) * 0.86;
        const pkg = new THREE.Mesh(extrude(roundedRectShape(side, side, 0.015), 0.035, 0.004), M.ic);
        pkg.position.set(W / 2 - side / 2, 0.005, H / 2 - side / 2);
        body.add(pkg);
        const n = Math.max(4, Math.floor(side / 0.035));
        const legGeo = new THREE.BoxGeometry(0.012, 0.01, 0.05);
        for (let s4 = 0; s4 < 4; s4++)
          for (let i = 0; i < n; i++) {
            const leg = new THREE.Mesh(legGeo, M.leg);
            const off = -side / 2 + (side / (n + 1)) * (i + 1);
            const edge = side / 2 + 0.02;
            if (s4 === 0) leg.position.set(W / 2 + off, 0.01, H / 2 - edge);
            if (s4 === 1) leg.position.set(W / 2 + off, 0.01, H / 2 + edge);
            if (s4 === 2) {
              leg.rotation.y = Math.PI / 2;
              leg.position.set(W / 2 - edge, 0.01, H / 2 + off);
            }
            if (s4 === 3) {
              leg.rotation.y = Math.PI / 2;
              leg.position.set(W / 2 + edge, 0.01, H / 2 + off);
            }
            body.add(leg);
          }
        const dot = new THREE.Mesh(new THREE.CircleGeometry(0.012, 16), new THREE.MeshBasicMaterial({ color: 0x3a3c44 }));
        dot.rotation.x = -Math.PI / 2;
        dot.position.set(W / 2 - side / 2 + 0.04, 0.05, H / 2 - side / 2 + 0.04);
        body.add(dot);
        flatLabel(pkgName.toUpperCase(), side * 0.85, side * 0.3, 0.051, { color: "#8a8f9c", font: "700 52px JetBrains Mono, monospace" });
        return;
      }
      const pins = PKG_PINS[pkgName] ?? 14;
      const perSide = pins / 2;
      const len = Math.max(H * 0.9, perSide * 0.0254 * 1.6);
      const bodyW = Math.min(W * 0.62, 0.3);
      const pkg = new THREE.Mesh(extrude(roundedRectShape(bodyW, len, 0.01), 0.05, 0.006), M.ic);
      pkg.position.set(W / 2 - bodyW / 2, 0.02, H / 2 - len / 2);
      body.add(pkg);
      // pin-1 notch
      const notch = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.01, 16, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x08090b }));
      notch.position.set(W / 2, 0.077, H / 2 - len / 2 + 0.002);
      notch.rotation.y = Math.PI / 2;
      body.add(notch);
      const legGeo = new THREE.BoxGeometry(0.05, 0.012, 0.018);
      for (let side = 0; side < 2; side++)
        for (let i = 0; i < perSide; i++) {
          const leg = new THREE.Mesh(legGeo, M.leg);
          const z = H / 2 - len / 2 + (len / perSide) * (i + 0.5);
          leg.position.set(side ? W / 2 + bodyW / 2 + 0.02 : W / 2 - bodyW / 2 - 0.02, 0.045, z);
          body.add(leg);
          const foot = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.045, 0.014), M.leg);
          foot.position.set(side ? W / 2 + bodyW / 2 + 0.04 : W / 2 - bodyW / 2 - 0.04, 0.022, z);
          body.add(foot);
        }
      const lbl = flatLabel(pkgName, len * 0.8, bodyW * 0.5, 0.078, { color: "#9aa0ad", font: "700 54px JetBrains Mono, monospace" });
      lbl.rotation.z = part.rot % 2 === 0 ? Math.PI / 2 : 0;
    };

    /* ---------- Dynamic state ---------- */

    const seg7Tex = (on: boolean[], color: string) => {
      const c = document.createElement("canvas");
      c.width = 96;
      c.height = 160;
      const x = c.getContext("2d")!;
      x.fillStyle = "#07090a";
      x.fillRect(0, 0, 96, 160);
      const segs: [number, number, number, number][] = [
        [22, 14, 52, 10],
        [74, 22, 10, 52],
        [74, 86, 10, 52],
        [22, 138, 52, 10],
        [12, 86, 10, 52],
        [12, 22, 10, 52],
        [22, 76, 52, 10],
      ];
      segs.forEach(([sx, sy, w, h], i) => {
        x.fillStyle = on[i] ? color : "#1a1d22";
        if (on[i]) {
          x.shadowColor = color;
          x.shadowBlur = 12;
        } else x.shadowBlur = 0;
        x.beginPath();
        x.roundRect(sx, sy, w, h, 4);
        x.fill();
      });
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const HEX = [0x7e, 0x30, 0x6d, 0x79, 0x33, 0x5b, 0x5f, 0x70, 0x7f, 0x7b, 0x77, 0x1f, 0x4e, 0x3d, 0x4f, 0x47];
    const screenKeys = new WeakMap<THREE.Material, string>();

    const glowOn = new THREE.Color();
    const HOVER_LIFT = new THREE.Color(0.08, 0.09, 0.16);
    const BELT = { low: new THREE.Color(0x2a3550), high: new THREE.Color(0x34f5a0), bus: new THREE.Color(0x3a8fc0), x: new THREE.Color(0xf5a524), none: new THREE.Color(0x3a4258) };
    const BELT_EMIT = { low: new THREE.Color(0, 0, 0), high: new THREE.Color(0x34f5a0).multiplyScalar(0.55), bus: new THREE.Color(0x2a8cc0).multiplyScalar(0.25), x: new THREE.Color(0x8a5a10).multiplyScalar(0.5), none: new THREE.Color(0, 0, 0) };
    const refreshInstanced = () => {
      for (const gt of dyn.gates) {
        const { v, u } = engine.value(gt.net, 1);
        const on = gt.net >= 0 && !u && v === 1;
        tmpColor.copy(BODY).lerp(gt.hue, on ? 0.55 : 0.28);
        glowOn.copy(gt.hue).multiplyScalar(on ? 0.9 : 0.0);
        if (hovered === gt.id) glowOn.add(HOVER_LIFT);
        for (const [b, i] of gt.refs) {
          batches.setColor(b, i, tmpColor);
          batches.setEmit(b, i, glowOn);
        }
      }
      for (const bt of dyn.belts) {
        const { v, u } = engine.value(bt.net, bt.width);
        const st = bt.net < 0 ? "none" : u === mask(bt.width) ? "x" : bt.width > 1 ? "bus" : !u && v === 1 ? "high" : "low";
        for (const [b, i] of bt.refs) {
          batches.setColor(b, i, BELT[st]);
          batches.setEmit(b, i, BELT_EMIT[st]);
        }
      }
    };
    let dirty = false;
    const markDirty = () => {
      dirty = true;
    };
    const refresh = () => {
      dirty = false;
      const pcb = currentMode === "pcb";
      refreshInstanced();
      if (flowSim) {
        flowSim.observe(
          (n, w) => engine.value(n, w),
          performance.now(),
          (ti) => {
            const lane = trackLane[ti];
            if (lane !== undefined && lane !== null) hub3d?.emit(lane);
          },
        );
      }
      updateTip();
      for (const w of dyn.wires) {
        const { v, u } = engine.value(w.net, w.width);
        const high = w.width === 1 && !u && v === 1;
        const mat = pcb ? (high ? M.copperHigh : M.copper) : w.net < 0 ? M.none : u === mask(w.width) ? M.x : w.width > 1 ? M.bus : high ? M.high : M.low;
        const group = (w.mesh.userData as { group?: THREE.Group }).group;
        if (group) group.children.forEach((c, i) => i < w.pts.length - 1 && ((c as THREE.Mesh).material = mat));
        else {
          w.mesh.material = mat;
          w.mesh.children.forEach((c) => ((c as THREE.Mesh).material = mat));
        }
        w.to = high ? 1 : 0;
      }
      for (const l of dyn.leds) {
        const { v, u } = engine.value(l.net, 1);
        const on = !u && v === 1;
        l.mat.emissiveIntensity = on ? 3.2 : 0;
        if (l.light) l.light.intensity = on ? 0.35 : 0;
      }
      for (const c of dyn.clocks) {
        const { v } = engine.value(c.net, 1);
        c.mat.emissiveIntensity = v ? 2.2 : 0;
      }
      for (const lv of dyn.levers) {
        const on = engine.getInput(lv.key) === 1;
        if (lv.kind === "switch") lv.obj.rotation.z = on ? -0.5 : 0.5;
        else if (lv.kind === "slide") {
          lv.obj.userData.baseX ??= lv.obj.position.x;
          lv.obj.position.x = lv.obj.userData.baseX + (on ? 0.05 : -0.05);
        } else lv.obj.position.y = on ? 0.07 : 0.09;
        if (lv.kind === "switch") {
          const cap = lv.obj.children[1] as THREE.Mesh;
          const mat = cap.material as THREE.MeshStandardMaterial;
          mat.color.set(on ? 0x34f5a0 : 0x6c7489);
          mat.emissive.set(on ? 0x34f5a0 : 0x000000);
          mat.emissiveIntensity = on ? 1.6 : 0;
        }
      }
      for (const f of dyn.fbs) {
        const st = engine.nodeByKey.get(f.key)?.state;
        const fb = st?.fb as Uint8Array | undefined;
        const ver = (st?.ver as number | undefined) ?? 0;
        if (!fb || (ver === f.ver && f.ver !== -1 && ver !== 0)) continue;
        f.ver = ver;
        for (let i = 0; i < f.n * f.n; i++) {
          const c = fb[i] ?? 0;
          const col = f.rgb ? RGB3[c & 7]! : c ? [52, 245, 160] : [6, 7, 10];
          f.data[i * 4] = col[0]!;
          f.data[i * 4 + 1] = col[1]!;
          f.data[i * 4 + 2] = col[2]!;
          f.data[i * 4 + 3] = 255;
        }
        f.tex.needsUpdate = true;
      }
      for (const s of dyn.screens) {
        let key: string;
        let tex: THREE.Texture;
        if (s.fmt.startsWith("seg7:")) {
          const id = s.fmt.slice(5);
          const on = "abcdefg".split("").map((c) => {
            const { v, u } = engine.value(engine.netAt(id, c, "in"), 1);
            return !u && v === 1;
          });
          key = on.join();
          if (screenKeys.get(s.mat) === key) continue;
          tex = seg7Tex(on, s.color);
        } else if (s.fmt === "hexdigit") {
          const { v, u } = engine.value(s.net, 4);
          const bits = u ? 0 : HEX[v & 15]!;
          const on = [6, 5, 4, 3, 2, 1, 0].map((i) => ((bits >> i) & 1) === 1);
          key = on.join();
          if (screenKeys.get(s.mat) === key) continue;
          tex = seg7Tex(on, s.color);
        } else if (s.fmt === "dipswitch") {
          const v = engine.value(s.net, s.width).v;
          key = String(v);
          if (screenKeys.get(s.mat) === key) continue;
          const c = document.createElement("canvas");
          c.width = 256;
          c.height = 128;
          const x = c.getContext("2d")!;
          x.fillStyle = "#c0262d";
          x.fillRect(0, 0, 256, 128);
          for (let i = 0; i < s.width; i++) {
            const w = 220 / s.width;
            const bx = 18 + i * w;
            x.fillStyle = "#3a0d10";
            x.fillRect(bx + 4, 24, w - 8, 80);
            x.fillStyle = "#f4f4f4";
            const on = (v >> (s.width - 1 - i)) & 1;
            x.fillRect(bx + 6, on ? 26 : 64, w - 12, 38);
          }
          const t = new THREE.CanvasTexture(c);
          t.colorSpace = THREE.SRGBColorSpace;
          tex = t;
        } else {
          const { v, u } = s.kind === "number" ? { v: engine.value(s.net, s.width).v, u: 0 } : engine.value(s.net, s.width);
          const text = formatValue(v, u, s.width, s.fmt);
          key = text;
          if (screenKeys.get(s.mat) === key) continue;
          tex = labelTexture(text, { color: u ? "#f5a524" : s.color, bg: s.kind === "inline" ? undefined : "#050807", font: "700 76px JetBrains Mono, monospace" });
        }
        screenKeys.set(s.mat, key);
        s.mat.map = tex;
        s.mat.needsUpdate = true;
      }
    };

    /* ---------- Camera ---------- */

    const poseFor = (m: Mode3D) => {
      const r = radius / zoom;
      if (m === "iso") return { dir: (workshop ? new THREE.Vector3(0.85, 1.45, 1) : new THREE.Vector3(1, 1.15, 1)).normalize(), dist: r * 3, fov: 0 };
      if (m === "pcb") return { dir: new THREE.Vector3(0.18, 1.6, 1.0).normalize(), dist: r * 3.1, fov: 32 };
      return { dir: (workshop ? new THREE.Vector3(-0.4, 1.25, 1.1) : new THREE.Vector3(-0.55, 0.95, 1.2)).normalize(), dist: r * 2.6, fov: 38 };
    };

    let anim: { t0: number; dur: number; from: THREE.Vector3; to: THREE.Vector3; tFrom: THREE.Vector3; tTo: THREE.Vector3; zFrom: number; zTo: number } | null = null;

    const setOrthoFrustum = () => {
      const a = el.clientWidth / Math.max(1, el.clientHeight);
      const h = radius * 0.72;
      ortho.left = -h * a;
      ortho.right = h * a;
      ortho.top = h;
      ortho.bottom = -h;
      ortho.updateProjectionMatrix();
    };

    const setMode = (m: Mode3D, animate: boolean) => {
      currentMode = m;
      const pose = poseFor(m);
      const useOrtho = m === "iso";
      const nextCam = useOrtho ? ortho : persp;
      if (useOrtho) {
        ortho.zoom = 1;
        setOrthoFrustum();
      } else {
        persp.fov = pose.fov;
        persp.updateProjectionMatrix();
      }
      const target = center.clone();
      const end = target.clone().add(pose.dir.clone().multiplyScalar(pose.dist));
      // start from straight above so the 2D layout "tilts up" into 3D
      const start = animate ? target.clone().add(new THREE.Vector3(0, pose.dist * 1.05, 0.0001)) : end.clone();
      nextCam.position.copy(start);
      nextCam.lookAt(target);
      camera = nextCam;
      renderPass.camera = camera;
      controls.object = camera as THREE.PerspectiveCamera;
      controls.target.copy(target);
      controls.minDistance = Math.min(0.35, radius * 0.4);
      controls.maxDistance = radius * 8;
      controls.minZoom = 0.5;
      controls.maxZoom = 16;
      sun.position.copy(target).add(new THREE.Vector3(-radius * 1.2, radius * 2.4, radius * 0.8));
      sun.target.position.copy(target);
      const sc = sun.shadow.camera as THREE.OrthographicCamera;
      sc.left = -radius * 1.6;
      sc.right = radius * 1.6;
      sc.top = radius * 1.6;
      sc.bottom = -radius * 1.6;
      sc.near = 0.1;
      sc.far = radius * 8;
      sc.updateProjectionMatrix();
      // big factories need a sharper shadow map
      const want = workshop && radius > 4 ? 4096 : 2048;
      if (sun.shadow.mapSize.x !== want) {
        sun.shadow.mapSize.set(want, want);
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
      }
      scene.background = new THREE.Color(m === "pcb" ? 0x0b0d12 : workshop ? 0x080a10 : 0x07080c);
      scene.fog = m === "pcb" ? null : new THREE.Fog(workshop ? 0x080a10 : 0x07080c, radius * 4, radius * 10);
      bloom.strength = m === "pcb" ? 0.55 : workshop ? 0.65 : 0.8;
      hemi.intensity = workshop ? 0.45 : 0.3;
      anim = animate ? { t0: performance.now(), dur: 1100, from: start, to: end, tFrom: target, tTo: target, zFrom: 1, zTo: 1 } : null;
      flow.visible = m !== "pcb" && !workshop;
      bitPackets.visible = busPackets.visible = popMesh.visible = workshop;
    };

    /** Smoothly fly the camera to look at a point from the current direction. */
    const flyTo = (target: THREE.Vector3, size: number) => {
      const dir = camera.position.clone().sub(controls.target);
      const curDist = dir.length();
      dir.normalize();
      const isOrtho = camera === ortho;
      const dist = isOrtho ? curDist : Math.max(0.45, size * 3.4 + 0.35);
      const zTo = isOrtho ? Math.min(14, Math.max(1, (radius * 1.44) / (size * 3.2 + 0.5))) : 1;
      anim = { t0: performance.now(), dur: 750, from: camera.position.clone(), to: target.clone().add(dir.multiplyScalar(dist)), tFrom: controls.target.clone(), tTo: target.clone(), zFrom: isOrtho ? ortho.zoom : 1, zTo };
    };
    const focusPart = (id: string) => {
      const r = dyn.rects.find((x) => x.id === id);
      if (!r) return;
      flyTo(new THREE.Vector3(((r.x0 + r.x1) / 2) * S, 0.06, ((r.y0 + r.y1) / 2) * S), Math.max(r.x1 - r.x0, r.y1 - r.y0) * S);
    };
    const reframe = () => {
      const pose = poseFor(currentMode);
      anim = { t0: performance.now(), dur: 800, from: camera.position.clone(), to: center.clone().add(pose.dir.clone().multiplyScalar(pose.dist)), tFrom: controls.target.clone(), tTo: center.clone(), zFrom: camera === ortho ? ortho.zoom : 1, zTo: 1 };
    };

    /* ---------- Picking ---------- */

    const ray = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.08);
    const hitPt = new THREE.Vector3();
    let pressed: string | null = null;
    let downAt = { x: 0, y: 0 };
    const aim = (e: { clientX: number; clientY: number }) => {
      const r = renderer.domElement.getBoundingClientRect();
      mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
    };
    /** Precise pick against interactive meshes (levers, caps, number screens). */
    const pick = (e: { clientX: number; clientY: number }) => {
      aim(e);
      const hits = ray.intersectObjects(dyn.pickables, false);
      for (const h of hits) {
        let o: THREE.Object3D | null = h.object;
        while (o && !o.userData.partId) o = o.parent;
        if (o) return o.userData.partId as string;
      }
      return null;
    };
    /** Forgiving pick: which part footprint is under the cursor (works for instanced parts too). */
    const pickAny = (e: { clientX: number; clientY: number }) => {
      const exact = pick(e);
      if (exact) return exact;
      if (!ray.ray.intersectPlane(floorPlane, hitPt)) return null;
      const gx = hitPt.x / S;
      const gy = hitPt.z / S;
      let best: string | null = null;
      let area = Infinity;
      for (const r of dyn.rects) {
        if (gx < r.x0 - 0.2 || gx > r.x1 + 0.2 || gy < r.y0 - 0.2 || gy > r.y1 + 0.2) continue;
        const a = (r.x1 - r.x0) * (r.y1 - r.y0);
        if (a < area) {
          area = a;
          best = r.id;
        }
      }
      return best;
    };
    const partOf = (id: string) => live.current.project.circuits[live.current.circuitId]?.parts.find((p) => p.id === id);
    const kindOf = (id: string) => partOf(id)?.kind;
    const clickable = (id: string | null) => {
      const k = id ? kindOf(id) : undefined;
      return k === "switch" || k === "button" || k === "number";
    };

    /* ---------- Hover + tooltip ---------- */

    const describe = (id: string) => {
      const part = partOf(id);
      if (!part) return null;
      const proj = live.current.project;
      const locale = editor.get().locale;
      const chipC = part.kind === "chip" ? proj.circuits[String(part.props.circuit)] : undefined;
      const def = LIBRARY[part.kind];
      let name = chipC?.name ?? partLabel(locale, part.kind, def?.name ?? part.kind);
      if (GATES.has(part.kind)) name = `${part.kind.toUpperCase()} gate`;
      const title = part.label ? `${part.label} · ${name}` : name;
      const role = id.startsWith("hub_i") || id === "hub_clk" ? "Supply" : id.startsWith("hub_o") ? "Delivery" : "";
      let g;
      try {
        g = partGeom(part, proj);
      } catch {
        return { title, role, value: "" };
      }
      const outs = g.pins.filter((x) => x.dir === "out");
      const shown = (outs.length ? outs : g.pins.filter((x) => x.dir === "in")).slice(0, 4);
      const value = shown
        .map((pin) => {
          const { v, u } = engine.value(engine.netAt(id, pin.id, outs.length ? "out" : "in"), pin.width);
          const txt = formatValue(v, u, pin.width, "dec");
          return shown.length > 1 ? `${pin.label ?? pin.id}=${txt}` : txt;
        })
        .join("  ");
      return { title, role, value: value ? `${outs.length ? "out" : "in"} ${value}` : "" };
    };
    let lastTip = "";
    const updateTip = () => {
      const d = hovered && interactive ? describe(hovered) : null;
      const key = JSON.stringify(d);
      if (key === lastTip) return;
      lastTip = key;
      setTip(d);
    };
    const setHover = (id: string | null) => {
      if (id === hovered) return;
      hovered = id;
      const r = id ? dyn.rects.find((x) => x.id === id) : undefined;
      hoverBox.visible = hoverGlow.visible = !!r;
      if (r) {
        const w = (r.x1 - r.x0) * S + 0.03;
        const d = (r.y1 - r.y0) * S + 0.03;
        const cx = ((r.x0 + r.x1) / 2) * S;
        const cz = ((r.y0 + r.y1) / 2) * S;
        hoverBox.scale.set(w, r.top + 0.02, d);
        hoverBox.position.set(cx, (r.top + 0.02) / 2, cz);
        hoverGlow.scale.set(w + 0.14, d + 0.14, 1);
        hoverGlow.position.set(cx, 0.014, cz);
      }
      renderer.domElement.style.cursor = clickable(id) ? "pointer" : "grab";
      markDirty();
      updateTip();
    };

    let hoverAt: { clientX: number; clientY: number } | null = null;
    const onDown = (e: PointerEvent) => {
      downAt = { x: e.clientX, y: e.clientY };
      const id = pickAny(e);
      if (id && kindOf(id) === "button") {
        pressed = id;
        engine.setInput(id, 1);
        controls.enabled = false;
      }
    };
    const onUp = (e: PointerEvent) => {
      if (pressed) {
        engine.setInput(pressed, 0);
        pressed = null;
        controls.enabled = interactive;
        return;
      }
      if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 4) return;
      const id = pickAny(e);
      if (!id) return;
      const kind = kindOf(id);
      if (kind === "switch") engine.setInput(id, engine.getInput(id) ^ 1);
      if (kind === "number") {
        const part = partOf(id)!;
        const bits = Number(propsOf(part).bits ?? 4);
        engine.setInput(id, (engine.getInput(id) + (e.shiftKey ? -1 : 1) + 2 ** bits) % 2 ** bits);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!interactive) return;
      // picking happens once per frame in the loop, not on every pointer event
      hoverAt = e.buttons ? null : { clientX: e.clientX, clientY: e.clientY };
      if (e.buttons) setHover(null);
    };
    const onLeave = () => {
      hoverAt = null;
      setHover(null);
    };
    const onDbl = (e: MouseEvent) => {
      const id = pickAny(e);
      if (id && !clickable(id)) focusPart(id);
      else if (!id) reframe();
    };
    if (interactive) {
      renderer.domElement.addEventListener("pointerdown", onDown);
      renderer.domElement.addEventListener("pointerup", onUp);
      renderer.domElement.addEventListener("pointermove", onMove);
      renderer.domElement.addEventListener("pointerleave", onLeave);
      renderer.domElement.addEventListener("dblclick", onDbl);
    }

    /* ---------- Loop ---------- */

    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const riseCurve = (t: number) => (t === 1 ? 1 : 1 - Math.pow(1 - t, 3) * Math.cos(t * 4));
    const dummy = new THREE.Object3D();
    const smp = { x: 0, y: 0, dx: 1, dy: 0 };
    const rgb: [number, number, number] = [0, 0, 0];
    const tipPos = new THREE.Vector3();
    let raf = 0;
    let lastNow = performance.now();
    let lastBeacon = 0;
    let frame = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      frame++;
      if (anim) {
        const t = Math.min(1, (now - anim.t0) / anim.dur);
        const k = ease(t);
        camera.position.lerpVectors(anim.from, anim.to, k);
        controls.target.lerpVectors(anim.tFrom, anim.tTo, k);
        if (camera === ortho && anim.zFrom !== anim.zTo) {
          ortho.zoom = anim.zFrom + (anim.zTo - anim.zFrom) * k;
          ortho.updateProjectionMatrix();
        }
        camera.lookAt(controls.target);
        if (t >= 1) anim = null;
      } else controls.update();
      if (dirty) refresh();
      if (hoverAt) {
        setHover(pickAny(hoverAt));
        hoverAt = null;
      }
      // parts rise out of the board after a rebuild
      const since = now - builtAt;
      for (const r of dyn.risers) {
        const t = Math.min(1, Math.max(0, (since - r.delay) / 420));
        r.obj.scale.y = Math.max(0.001, riseCurve(t));
      }
      batches.rise(since, riseCurve);
      // signal particles flowing along live wires
      if (flow.visible) {
        let n = 0;
        const speed = 7; // grid units per second
        for (const w of dyn.wires) {
          if (!w.to || w.len <= 0) continue;
          const spacing = 3.2;
          const count = Math.max(1, Math.floor(w.len / spacing));
          for (let i = 0; i < count && n < 2000; i++) {
            const d = ((now / 1000) * speed + i * spacing) % w.len;
            const pt = pointAlong(w.pts, d / w.len);
            dummy.position.set(pt.x * S, 0.026, pt.y * S);
            dummy.updateMatrix();
            flow.setMatrixAt(n++, dummy.matrix);
          }
        }
        flow.count = n;
        flow.instanceMatrix.needsUpdate = true;
      }
      // workshop: packets ride the belts, deliveries pop
      if (flowSim) {
        let nb = 0;
        let nbus = 0;
        const arrivals = flowSim.step(now, (p, d, prog) => {
          const t = tracks[p.track]!;
          sampleTrack(t, d, smp);
          const bus = t.width > 1;
          const born = Math.min(1, (now - p.t0) / 160);
          const fade = Math.min(1, ((1 - prog) * t.len) / 0.7);
          dummy.position.set(smp.x * S, bus ? 0.046 : 0.042 + Math.abs(Math.sin((now - p.t0) / 140)) * 0.006, smp.y * S);
          dummy.rotation.set(0, -Math.atan2(smp.dy, smp.dx) + (bus ? 0 : (now - p.t0) / 500), 0);
          dummy.scale.setScalar(Math.max(0.05, Math.min(born, fade)));
          dummy.updateMatrix();
          packetColor(p.value, p.unknown, t.width, rgb);
          tmpColor.setRGB(rgb[0], rgb[1], rgb[2]);
          if (bus) {
            busPackets.setMatrixAt(nbus, dummy.matrix);
            busPackets.setColorAt(nbus++, tmpColor);
          } else {
            bitPackets.setMatrixAt(nb, dummy.matrix);
            bitPackets.setColorAt(nb++, tmpColor);
          }
        });
        bitPackets.count = nb;
        busPackets.count = nbus;
        for (const m of [bitPackets, busPackets]) {
          m.instanceMatrix.needsUpdate = true;
          if (m.instanceColor) m.instanceColor.needsUpdate = true;
        }
        for (const a of arrivals) {
          const t = tracks[a.track]!;
          if (!t.sink) continue;
          const end = t.pts[t.pts.length - 1]!;
          packetColor(a.value, a.unknown, t.width, rgb);
          pops.push({ x: end.x * S, z: end.y * S, t0: now, r: rgb[0], g: rgb[1], b: rgb[2] });
          if (pops.length > POPS) pops.shift();
          hub3d?.pulse(laneOf(t.sink));
        }
      }
      if (pops.length) {
        pops = pops.filter((p) => now - p.t0 < 700);
        pops.forEach((p, i) => {
          const k = (now - p.t0) / 700;
          dummy.position.set(p.x, 0.05, p.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(0.6 + k * 2.6);
          dummy.updateMatrix();
          popMesh.setMatrixAt(i, dummy.matrix);
          const f = (1 - k) * (1 - k) * 1.4;
          popMesh.setColorAt(i, tmpColor2.setRGB(p.r * f, p.g * f, p.b * f));
        });
        popMesh.instanceMatrix.needsUpdate = true;
        if (popMesh.instanceColor) popMesh.instanceColor.needsUpdate = true;
      }
      popMesh.count = pops.length;
      hub3d?.update(now, dt);
      dies3d?.update(dt);
      ghost3d?.update(dt);
      if (workshop && now - lastBeacon > 1000) {
        lastBeacon = now;
        updateBeacon();
      }
      // name tags fade in when you zoom close
      if (frame % 6 === 0 && dyn.tags.length) {
        const close = camera === ortho ? ortho.zoom > 1.9 : camera.position.distanceTo(controls.target) < radius * 1.2;
        const reach = radius * 1.1;
        for (const sp of dyn.tags) sp.visible = close && (camera === ortho || sp.position.distanceTo(camera.position) < reach);
      }
      // tooltip follows the hovered part
      if (hovered && tipRef.current) {
        const r = dyn.rects.find((x) => x.id === hovered);
        if (r) {
          tipPos.set(((r.x0 + r.x1) / 2) * S, r.top + 0.08, r.y0 * S).project(camera);
          const x = ((tipPos.x + 1) / 2) * el.clientWidth;
          const y = ((1 - tipPos.y) / 2) * el.clientHeight;
          tipRef.current.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, calc(-100% - 10px))`;
        }
      }
      if (lite) renderer.render(scene, camera);
      else composer.render();
    };
    raf = requestAnimationFrame(loop);

    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h);
      composer.setSize(w, h);
      persp.aspect = w / Math.max(1, h);
      persp.updateProjectionMatrix();
      setOrthoFrustum();
    });
    ro.observe(el);

    api.current = { rebuild, setMode, refresh };
    rebuild(project, circuitId, mode);
    setMode(mode, true);
    // engine notifications can arrive many times per frame (every hub input); coalesce them
    const unsub = engine.subscribe(markDirty);
    setHud(interactive ? "drag to orbit · right-drag to pan · scroll to zoom · click switches · double-click to focus" : "");

    return () => {
      unsub();
      unsubDies();
      unsubGhost();
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      disposeGroup(root);
      batches.dispose();
      for (const g of geoCache.values()) g.dispose();
      disposeWorkshop();
      for (const m of [bitPackets, busPackets, popMesh, flow]) {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
        m.dispose();
      }
      hoverBox.geometry.dispose();
      hoverMat.dispose();
      hoverGlow.geometry.dispose();
      (hoverGlow.material as THREE.Material).dispose();
      composer.dispose();
      renderer.dispose();
      pmrem.dispose();
      envTex.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine]);

  // Rebuild when the circuit changes, retarget the camera when the mode changes.
  const lastMode = useRef(mode);
  const lastCircuit = useRef(project.circuits[circuitId]);
  useEffect(() => {
    const a = api.current;
    if (!a) return;
    const circuitChanged = lastCircuit.current !== project.circuits[circuitId];
    const modeChanged = lastMode.current !== mode;
    const pcbToggle = modeChanged && (lastMode.current === "pcb" || mode === "pcb");
    if (circuitChanged || pcbToggle) a.rebuild(project, circuitId, mode);
    if (modeChanged || circuitChanged) a.setMode(mode, modeChanged);
    lastMode.current = mode;
    lastCircuit.current = project.circuits[circuitId];
  }, [project, circuitId, mode]);

  return (
    <div className="scene3d">
      <div ref={host} className="scene3d-gl" />
      <div ref={tipRef} className="v3-tip" style={{ display: tip ? undefined : "none" }} aria-hidden={!tip}>
        {tip && (
          <>
            {tip.role && <i className={tip.role === "Supply" ? "v3-tip-supply" : "v3-tip-delivery"}>{tip.role}</i>}
            <b>{tip.title}</b>
            {tip.value && <span>{tip.value}</span>}
          </>
        )}
      </div>
      {hud ? (
        <div className="scene-hud">
          <b>{mode === "iso" ? "2.5D" : mode === "pcb" ? "Board" : "3D"}</b> · {hud}
        </div>
      ) : null}
    </div>
  );
}
