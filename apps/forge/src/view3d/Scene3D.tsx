import {CableControls,placeCables,useCableView} from "../canvas/CableView";
import {cableHeight,makeCableGroup} from "./cables";
import { raisedDie } from "./raisedDie";
import {boardSignals} from "../game/machinePaths";
import {pickPixel} from "../ui/PixelComputer";
import {isPixelComputer} from "../game/pixelComputer";
import { screenArea } from "../model/screen";
import {machineKind} from "../game/machineWorkbench";
import { InstructionReadings, placeReadings, placeRepair } from "../canvas/InstructionReadings";
import { PathPicker } from "../canvas/PathPicker";
import { usePathFocus } from "../canvas/pathFocus";
import { isMipsDatapath } from "../game/mipsDatapath";
import { classifyJunctions, nodeKey } from "../model/junctions";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { boardTransition, SCHEMATIC_DIRECTION } from "./viewTransition";
import { instrumentDetail } from "./instrumentDetail";
import { canOpenGateCircuit } from "../model/gateCircuit";
import { circuitTiming, pathTo } from "../sim/timing";
import { partArea } from "../sim/area";
import { boardText, platformCostText } from "../canvas/boardCopy";
import { circuitGates } from "../canvas/partDelay";
import { TimingOverlay3D } from "./timing3d";
import { PhysicsOverlay3D } from "./physics3d";
import { ClockEdges, HeatMeter, clockedParts, conflicts } from "../sim/physics";
import { createNumberInput3D, NUMBER_BODY, type NumberInput3D } from "./numberInput3d";
import { TimingTip, type TipTiming } from "./TimingTip";
import { openGateCircuit } from "../state/gateCircuit";
import { createLogicMachine3D } from "./logicMachine3d";
import { createRelayGate3D, relayGateSupported } from "./relayGate3d";
import { GATE_TOP, gateOverviewSolid, gateSolid } from "./gateBody3d";
import { PAD, pinPadFrames } from "./pinPad3d";
import { breakoutHousing, breakoutChannels, BREAKOUT_TOP } from "./breakout3d";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { uid, useStore } from "../state/store";
import { useT } from "../ui/useT";
import * as THREE from "three";
import { TeachingClock } from "../render/teachingClock";
import { SelectionBoundsAccumulator, SelectionBoundsReporter, bodyExplanationVisible, type SelectionBounds } from "../render/selectionBounds";
import { SelectionBoundsProjection3D } from "./selectionBounds3d";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { G, type Circuit, type Part, type Project, type Vec, type Wire } from "../model/types";
import { BUS_SLEEVE_INSET, WIRE_TAG_HEX, markerSpots, midSleeves, sleeveRanges, subPolyline, type Box } from "../model/wireTags";
import { LIBRARY, mask, partGeom, propsOf } from "../model/library";
import {
  partBounds,
  labelSide,
  distToSegment,
  segmentIsHorizontal,
  placedPins,
  polylineLength,
  pointAlong,
  routeCircuit,
} from "../model/geometry";
import type { Engine } from "../sim/engine";
import { formatValue } from "../render/PartBody";
import { ORDERS, readHub } from "../game/hub";
import { dies, ghost, withGhostChips } from "../game/ghost";
import { hubLive } from "../game/hubLive";
import { currentOrder } from "../ui/Hub";
import {
  activeCircuit,
  addPart,
  beginGesture,
  cancelGesture,
  dropWire,
  commit,
  editor,
  endGesture,
  enterChip,
  finishView,
  fitSignal,
  live as liveEdit,
  setWireViaLive,
  type Camera,
  type Placing,
} from "../state/editor";
import { cancelPlacing, footprint, ghostRect, placeHeld, rotatePlacing } from "../ui/game/placing";
import { heldLanding, placeHeldFree } from "../canvas/place";
import { buildScene as buildCanvasScene, type Scene } from "../canvas/scene";
import { wireBranchAt, wireBranchLeg, wireBranchVia } from "../canvas/wireBranch";
import { planIndicatorAttachment, applyIndicatorAttachment, type IndicatorAttachment } from "../canvas/moveIndicator";
import { insertWidthAdapter, type AdapterPin } from "../canvas/widthAdapter";
import { finishPlacement } from "../ui/game/placementMode";
import { DND_TYPE } from "../ui/LeftPanel";
import { sfx } from "../ui/sound";
import { BuildFx, type GhostSpec } from "./fx3d";
import {
  PAL,
  MACHINE_FINISH,
  MACHINE_SIGNAL,
  NOTE_FONT_PX,
  dotFloorTexture,
  GATE_FINISH,
  SYMBOL_HUE,
  floorLabel,
  gateDecal,
  isPackage,
  noteDecal,
  partDecal,
  wireMarkerDecal,
  plateFloorTexture,
  sigShown,
  showPackageOverview,
  type TopInput,
} from "./tokens3d";
import {
  DROP_FALL,
  planCircuit,
  canConnect,
  dropPose,
  nearestPin,
  overlaps,
  pinsOf,
  previewRoute,
  rectUnder,
  rectsInBox,
  projectedWireUnder,
  type ProjectedWirePoint,
  type PinPick,
} from "./build3d";
import { partLabel, translate, tx } from "../i18n";
import {
  Batches,
  S,
  type Batch,
  blobTexture,
  extrude,
  labelTexture,
  roundedRectShape,
} from "./three-util";
import {
  DEFAULT_FLOW,
  PacketFlow,
  makeTrack,
  packetColor,
  sampleTrack,
  type Track,
  type TrackPoint,
} from "./packets";
import { bridgePolyline, crossingSpans, roundWirePolyline } from "../model/wireCrossings";
import { isHubOut, laneOf, unionRect, type TerminalBox } from "./workshopLayout";
import { ROOF_H, buildFlatHub, flatHubLayout, roofHeight, type FlatHubLayout } from "./hubFlat3d";
import { buildDies3D, buildGhost3D, type Hub3D } from "./workshop3d";
import { signalView } from "../state/signalView";
import { setUserInput } from "../state/inputInteraction";
import { signalDisplay } from "../render/signalPresentation";
import { focusedSignalWires } from "../render/signalTrafficScope";
import { canvasOcclusions, observeCanvasControls } from "../canvas/canvasOcclusion";
import {
  SignalLabels3D,
  SignalProjection3D,
  focusedSignalParts,
  observedSignalAnnotations,
  observedPinValue,
  signalMotionAllowed,
} from "./signalExplanation3d";
import "./signalExplanation3d.css";
import { GateJunctionFaces3D } from "./gateJunction3d";
import "./gateJunction3d.css";
import { CABLE_Y, CONDUCTOR_THICKNESS, cableStroke, conductorMaterial, conductorJointFrame, conductorJointGeometry, junctionCrimpFrame, conductorSegmentFrame, conductorSegmentGeometry, conductorStrokeRadius, conductorWidth, jumperProfile, strandFrame, JUMPER_RISE, cableShadowBatch } from "./conductor3d";
import { busAppearance, RIBBON_MAX_BITS } from "../render/busAppearance";
import { FloorNoteLayout3D, includeFloorNoteBounds, type FloorNotePlane } from "./floorNoteLayout3d";
import { isFirstPixelProject } from "../game/firstPixel";
import { inputActionAt, inputSelectionModifier, type InputAction, type InputModifiers } from "../render/inputControls";
import { fitLearningPose } from "./learningCamera";
import { PAGE_Y, pageBounds } from "./page3d";
import { framebufferTexelOffset } from "./framebufferSurface";
import { usesSoftwareGraphics } from "./renderQuality";
import { CameraDock3D, useTouchCamera } from "./CameraDock3D";
import { EMPTY_CAMERA_AVAILABILITY, componentCameraPoints, sideLabelCameraPoints, frameCameraPose, scaledCameraPose, setCameraGestureEnabled, type CameraAction } from "./cameraActions";
import { layoutRevision } from "../sim/electrics";
import { previewWire, type WireHandle } from "../model/wireEdit";
import { WirePreview, type WirePreviewState } from "../ui/WirePreview";
import type { WireTone } from "./fx3d";
import { connectionTone } from "../ui/connectionCopy";
import { applySelectionMove, captureSelectionMove, draggedSegmentVia } from "../model/editingGestures";
import { acquirePort, PORT_ACQUISITION_PX } from "../render/portAcquisition";
import { TouchChipActivation } from "./touchChipActivation";
import { createIOHardware3D } from "./ioHardware3d";
import { STAGE, readTheme3D, watchTheme3D } from "./theme3d";
import { bridgedHops } from "./perf/bigCircuit3d";
import { chooseCaptionSlot, RectIndex, SegmentIndex, type CaptionRect } from "./captionPlacement3d";

export type Mode3D = "iso" | "3d" | "pcb";
/** The 2D canvas zoom range (src/canvas/Canvas2D.tsx MIN_ZOOM / MAX_ZOOM). */
const MIN_ZOOM_2D = 0.04;
const MAX_ZOOM_2D = 6;

/** Shallow instrument housing: the operation stays visible at the working camera angle. */
/** Which hint the bottom bar shows. */
type Hint = "view" | "idle" | "selected" | "place" | "wire" | "wire-ok" | "move" | "box";

interface Props {
  project: Project;
  circuitId: string;
  engine: Engine;
  mode: Mode3D;
  interactive?: boolean;
  explainedParts?: readonly string[];
  onSelectionBoundsChange?: (bounds: SelectionBounds | null) => void;
  autoRotate?: boolean;
  /** >1 frames the circuit tighter. */
  zoom?: number;
  onStats?: (bom: [string, number][]) => void;
  /** Professional construction controls share the dock with the local camera actions. */
  toolbar?: ReactNode;
}

/* ---------- Helpers ---------- */

const GATES = new Set(["and", "or", "nand", "nor", "xor", "xnor", "not", "buf"]);
const tmpColor = new THREE.Color();
const tmpColor2 = new THREE.Color();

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

const REF: Record<string, string> = {
  screen: "LCD",
  switch: "SW",
  button: "SW",
  number: "SW",
  clock: "X",
  led: "D",
  probe: "DS",
  hex: "DS",
  seg7: "DS",
  const: "R",
};

/* ---------- Scene ---------- */

/** Net handle (part, pin, dir) so entries can be re-resolved after the engine recompiles. */
type NetKey = [string, string, "in" | "out"];

/** One spot a gate's plain word can take: its board box (2D px) and the plain and paper-backed prints. */
interface CaptionSpot {
  rect: CaptionRect;
  plain: [Batch, number];
  backed: [Batch, number];
}

interface Dyn {
  /** Gate captions: both spots are built once; placeCaptions shows one after every wire layout. */
  captions: { pid?: string; id: string; below: CaptionSpot; above: CaptionSpot }[];
  hardware: { id: string; kind: "led" | "switch" | "button"; driven: boolean; view: ReturnType<typeof createIOHardware3D>; net: number; nk: NetKey; pid?: string }[];
  wires: { mesh: THREE.Mesh; net: number; width: number; pts: Vec[]; len: number; to: number }[];
  leds: {
    mat: THREE.MeshStandardMaterial;
    net: number;
    color: THREE.Color;
    light?: THREE.PointLight;
    nk?: NetKey;
    pid?: string;
  }[];
  levers: { obj: THREE.Object3D; key: string; kind: string; pid?: string }[];
  screens: {
    mat: THREE.MeshBasicMaterial;
    net: number;
    width: number;
    fmt: string;
    kind: string;
    color: string;
    nk?: NetKey;
    pid?: string;
  }[];
  clocks: { mat: THREE.MeshStandardMaterial; net: number; nk?: NetKey; pid?: string }[];
  pickables: THREE.Object3D[];
  fbs: {
    panel: THREE.Mesh;
    tex: THREE.DataTexture;
    data: Uint8Array;
    key: string;
    n: number;
    rgb: boolean;
    ver: number;
    pid?: string;
  }[];
  risers: { obj: THREE.Object3D; delay: number; pid?: string }[];
  /** Instanced gates: glow from their output net. */
  gates: {
    id: string;
    net: number;
    hue: THREE.Color;
    refs: [Batch, number][];
    nk?: NetKey;
    pid?: string;
    /** The printed name on its top. */
    decal?: [Batch, number];
    on?: boolean;
    junctionHidden?: boolean;
    instrumentActive?: boolean;
  }[];
  /** Flat wire traces (and gate input stubs): coloured by state, thicker when they carry a 1. */
  belts: {
    id: string;
    net: number;
    width: number;
    refs: [Batch, number][];
    shapes?: BeltShape[];
    lastW?: number;
    /** Ribbon cables (2–8 bits): one printed strand per bit, recoloured with the bit's value. */
    strands?: [Batch, number][][];
    /** Tag sleeves (their own colour, never the signal's): resized with the cable, never recoloured. */
    sleeves?: BeltShape[];
    fixedW?: number;
    last?: string;
  }[];
  /** Connected pin dots, coloured by their signal. */
  pinDots: { ref: [Batch, number] | null; net: number; w: number; last?: string }[];
  /** Part footprints in grid units, for hover / click picking on the floor plane. */
  rects: {
    id: string;
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    top: number;
    pid?: string;
  }[];
  /** Billboarded name tags shown when zoomed in. */
  tags: THREE.Object3D[];
  /** Top faces drawn like the 2D tokens; redrawn when their state changes. */
  relays: { pid: string; part: Part; view: ReturnType<typeof createRelayGate3D> | ReturnType<typeof createLogicMachine3D> }[];
  instruments: { pid: string; part: Part; body: THREE.Group; w: number; h: number; refs: [Batch, number][];
    create: () => ReturnType<typeof createLogicMachine3D>; view?: ReturnType<typeof createLogicMachine3D> }[];
  breakouts: { pid: string; part: Part; holder: THREE.Group; view: ReturnType<typeof breakoutChannels> }[];
  decals: {
    pid?: string;
    part: Part;
    geom: ReturnType<typeof partGeom>;
    mat: THREE.MeshBasicMaterial;
    plane: THREE.Mesh;
    die?: THREE.Group;
    pins: { id: string; dir: "in" | "out"; w: number; net: number }[];
    shown: { id: string; dir: "in" | "out"; w: number; net: number }[];
    chip?: TopInput["chip"];
    key: string;
  }[];
}

/** Per-part dyn lists (entries carry `pid`, objects carry userData.pid) so one part can be removed. */
const PART_LISTS = [
  "hardware",
  "leds",
  "levers",
  "screens",
  "clocks",
  "fbs",
  "risers",
  "gates",
  "rects",
  "decals",
  "breakouts",
  "relays",
  "instruments",
  "captions",
] as const;

const emptyDyn = (): Dyn => ({
  captions: [],
  hardware: [],
  wires: [],
  leds: [],
  levers: [],
  screens: [],
  clocks: [],
  pickables: [],
  fbs: [],
  risers: [],
  gates: [],
  belts: [],
  pinDots: [],
  rects: [],
  tags: [],
  decals: [],
  breakouts: [],
  relays: [],
  instruments: [],
});

/* ---------- Flat floor marks (wires, dots, pins), in 2D px ---------- */

/** One instanced piece of a trace; `make(width)` rebuilds its transform when the width changes. */
interface BeltShape {
  ref: [Batch, number];
  make: ((w: number) => THREE.Matrix4) | null;
  contactWidth?: number;
}
const PXW = S / G; // world units per 2D px
const I4 = new THREE.Matrix4();
// A raised jumper crosses a flat wire. Nearby crossings share a deck.
const BRIDGE_RADIUS = 10;
const BRIDGE_DECK = 3.5;

let shadowTexture: THREE.Texture | null = null;
/** A soft dark ellipse, printed on a cable's top under a bridge. */
function contactShadow() {
  if (!shadowTexture) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    grad.addColorStop(0, "rgba(0,0,0,0.55)");
    grad.addColorStop(0.55, "rgba(0,0,0,0.3)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    shadowTexture = new THREE.CanvasTexture(c);
  }
  return {
    geo: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    mat: new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    rise: false, cast: false, receive: false, order: 5, key: "bridge-shadow",
  };
}
/** Heat shows only in the Timing info view: on the default board a warm halo reads as selection or error. */
const NO_HEAT: ReadonlyMap<string, number> = new Map();
const _q = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _sc = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
/** A flat unit mark centred at (x, y) px, `size` px across. */
function flatAt(x: number, y: number, h: number, size: number) {
  return new THREE.Matrix4().compose(
    _v.set(x * PXW, h, y * PXW),
    _q.identity(),
    _sc.set(size * PXW, 1, size * PXW),
  );
}
/** A flat unit segment from a to b (px), `w` px wide. */
function segAt(a: Vec, b: Vec, h: number, w: number) {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  return new THREE.Matrix4().compose(
    _v.set(((a.x + b.x) / 2) * PXW, h, ((a.y + b.y) / 2) * PXW),
    _q.setFromAxisAngle(UP, -Math.atan2(b.y - a.y, b.x - a.x)),
    _sc.set(len * PXW, 1, w * PXW),
  );
}
/** Unlit flat marks: they keep the exact 2D colours (instance colour), drawn in layers by renderOrder. */
function flatBatch(geo: THREE.BufferGeometry, order: number, overlay = false) {
  geo.rotateX(-Math.PI / 2);
  // overlays (pins) draw after the part tops, like the 2D canvas draws pins over bodies
  return {
    geo,
    mat: new THREE.MeshBasicMaterial({ color: 0xffffff, depthWrite: false, transparent: overlay }),
    rise: false,
    cast: false,
    receive: false,
    order,
  };
}

/* ---------- Wire tags in 3D (src/model/wireTags.ts): sleeves around the cable, markers on its top ---------- */

/** Part footprints (plus the name above) in 2D px, so a cable marker never lies on a part. */
function partBoxes3D(parts: readonly Part[], project: Project): Box[] {
  return parts.map((part) => {
    const b = partBounds(part, project);
    return { x0: (b.x - 0.3) * G, y0: (b.y - 1.6) * G, x1: (b.x + b.w + 0.3) * G, y1: (b.y + b.h + 0.3) * G };
  });
}

const sleeveGeo = () => new THREE.CylinderGeometry(0.5, 0.5, 1, 16, 1, false).rotateZ(Math.PI / 2);

/** A short sleeve along a flat run a → b (2D px) around a cable `w` px wide: a little fatter and taller than the cable. */
function sleeveFrame(a: Vec, b: Vec, h: number, w: number) {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const d = conductorWidth(w, PXW) * PXW;
  return new THREE.Matrix4().compose(
    _v.set(((a.x + b.x) / 2) * PXW, h, ((a.y + b.y) / 2) * PXW),
    _q.setFromAxisAngle(UP, -Math.atan2(b.y - a.y, b.x - a.x)),
    _sc.set(len * PXW, CONDUCTOR_THICKNESS * 1.75, d + 1.6 * PXW),
  );
}

/** Sleeves (returned, so they follow the cable's width) and name markers for one wire. */
function addWireTags3D(batches: Batches, wire: Wire, width: number, centerline: readonly (Vec & { lift?: number })[], avoid: Box[], cableTop: (lift: number) => number): BeltShape[] {
  if (!wire.tag && !wire.label) return [];
  const cum = [0];
  for (let i = 1; i < centerline.length; i++) cum.push(cum[i - 1]! + Math.hypot(centerline[i]!.x - centerline[i - 1]!.x, centerline[i]!.y - centerline[i - 1]!.y));
  const len = cum[cum.length - 1] ?? 0;
  const out: BeltShape[] = [];
  const liftAt = (s: number) => {
    let i = 1;
    while (i < cum.length - 1 && cum[i]! < s) i++;
    return Math.max(centerline[i - 1]!.lift ?? 0, centerline[i]!.lift ?? 0);
  };
  let spots: { x: number; y: number; s: number }[] = [];
  let decal: ReturnType<typeof wireMarkerDecal> | null = null;
  if (wire.label) {
    decal = wireMarkerDecal(wire.label, wire.tag ? WIRE_TAG_HEX[wire.tag] : PAL.text2);
    spots = markerSpots(centerline, cum, { w: decal.w, h: decal.h }, avoid);
  }
  if (wire.tag) {
    for (const [s0, s1] of sleeveRanges(len, wire.label ? [] : midSleeves(len), width > 1 ? BUS_SLEEVE_INSET : undefined)) {
      const run = subPolyline(centerline, cum, s0, s1);
      const h = CABLE_Y + liftAt((s0 + s1) / 2) * PXW;
      for (let i = 1; i < run.length; i++) {
        const a = run[i - 1]!;
        const b = run[i]!;
        if (Math.hypot(b.x - a.x, b.y - a.y) < 0.5) continue;
        out.push({
          ref: batches.add("wsleeve", () => ({ geo: sleeveGeo(), mat: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0 }), rise: false, cast: false, receive: false }), I4, sleeveFrame(a, b, h, 2), WIRE_TAG_HEX[wire.tag], 0, 0, wire.id),
          make: (w) => sleeveFrame(a, b, h, w),
        });
      }
    }
  }
  if (decal) {
    const d = decal;
    for (const spot of spots) {
      batches.add(
        `wmark:${wire.label}|${wire.tag ?? ""}`,
        () => ({ geo: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat: new THREE.MeshBasicMaterial({ map: d.tex, transparent: true, depthWrite: false, toneMapped: false }), rise: false, cast: false, receive: false, order: 5 }),
        I4,
        new THREE.Matrix4().compose(_v.set(spot.x * PXW, cableTop(liftAt(spot.s)) + 0.0012, spot.y * PXW), _q.identity(), _sc.set(d.w * PXW, 1, d.h * PXW)),
        0xffffff,
        0,
        0,
        wire.id,
      );
    }
  }
  return out;
}

export function Scene3D({
  project: documentProject,
  circuitId,
  engine,
  mode,
  interactive = true,
  explainedParts,
  onSelectionBoundsChange,
  autoRotate = false,
  zoom = 1,
  onStats,
  toolbar,
}: Props) {
  const datapath = interactive && mode !== "pcb" && circuitId === documentProject.main && (!!isMipsDatapath(documentProject)||!!machineKind(documentProject));
  const { guide, path, visible, repair, choose } = usePathFocus(true, datapath);
  const [pinDetail,setPinDetail]=useState(false);
  const cables=useCableView(documentProject,circuitId,!pinDetail&&interactive&&mode!=="pcb"&&!visible&&!path&&!explainedParts?.length);
  const cableLayer=useRef<HTMLDivElement>(null);
  const cableView=useRef(cables);
  cableView.current=cables;
  const project = visible ?? cables.project;
  const host = useRef<HTMLDivElement>(null);
  const [hud, setHud] = useState("");
  const signalInstances = useStore(editor, (state) => state.instanceTrail);
  const [hint, setHint] = useState<Hint>("view");
  const [wirePreview, setWirePreview] = useState<WirePreviewState | null>(null);
  const [fitOffer, setFitOffer] = useState<{ sx: number; sy: number; a: AdapterPin; b: AdapterPin; kind: "split" | "merge" } | null>(null);
  const [vignette, setVignette] = useState(false);
  const [tip, setTip] = useState<{ title: string; role: string; value: string; wire?: boolean; timing?: TipTiming } | null>(null);
  const tipLocale = useStore(editor, (state) => state.locale);
  const [cameraAvailability, setCameraAvailability] = useState(EMPTY_CAMERA_AVAILABILITY);
  const tipRef = useRef<HTMLDivElement>(null);
  const live = useRef({ project, circuitId, explainedParts, onSelectionBoundsChange, repair });
  live.current = { project, circuitId, explainedParts, onSelectionBoundsChange, repair };
  const api = useRef<{
    rebuild: (p: Project, id: string, m: Mode3D, animate?: boolean) => void;
    update: (p: Project, id: string) => void;
    setMode: (m: Mode3D, animate: boolean, how?: "frame" | "keep" | "from2d" | "none" | "dive-in" | "dive-out", focus?: string) => void;
    diveInto: (partId: string, open: () => void) => void;
    refresh: () => void;
    cameraAction: (action: CameraAction, pathOnly?: boolean) => void;
  } | null>(null);

  const buses=useMemo(()=>datapath?boardSignals(project,circuitId):undefined,[datapath,project,circuitId]);
  const showingValues = useStore(signalView, s => s.enabled);
  const labels = path?.readings ?? (!path && !showingValues ? buses : undefined);
  const readings = useRef<HTMLDivElement>(null);
  const pathWires = useRef<Set<string> | undefined>(undefined);
  useEffect(() => {
    const ids = visible ? undefined : path?.wires;
    if (!visible && pathWires.current === ids) return;
    pathWires.current = ids;
    api.current?.refresh();
  }, [path, visible]);
  useEffect(() => {
    const el = host.current!;
    const chipTaps = new TouchChipActivation();
    const canEnterPart = (id: string) => {
      const part = partOf(id);
      return !!part && (part.kind === "chip" || (!part.locked && canOpenGateCircuit(part)));
    };
    const openPart = (id: string) => {
      if (partOf(id)?.kind === "chip") enterChip(id);
      else openGateCircuit(id);
    };
    const chipTapContext = () => {
      const s = editor.get();
      return { project: s.project, location: JSON.stringify([s.active, s.instanceTrail]) };
    };
    // Lite mode keeps school laptops and budget phones smooth.
    const nav = navigator as Navigator & { deviceMemory?: number };
    const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionPreference.matches;
    let lite =
      !interactive || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
    const createRenderer = (antialias: boolean) => new THREE.WebGLRenderer({
      antialias,
      powerPreference: lite ? "low-power" : "high-performance",
    });
    let renderer = createRenderer(!lite);
    const gl = renderer.getContext();
    const rendererInfo = gl.getExtension("WEBGL_debug_renderer_info");
    const graphicsName = String(rendererInfo ? gl.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    const softwareGraphics = usesSoftwareGraphics(graphicsName);
    if (softwareGraphics && !lite) {
      // Context antialiasing is immutable. Merely switching later passes to lite
      // leaves software rasterizers paying for hardware-tier multisampling.
      renderer.dispose();
      renderer.forceContextLoss();
      lite = true;
      renderer = createRenderer(false);
    }
    lite ||= softwareGraphics;
    renderer.setPixelRatio(lite ? 1 : Math.min(devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    // Neutral tone mapping keeps the board's exact paper, white and signal colours under daylight.
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = !lite;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    const signalLabels = new SignalLabels3D(el);
    const signalProjection = new SignalProjection3D();
    const junctionFaces = new GateJunctionFaces3D(el);
    let signalEnabled = interactive && signalView.get().enabled;
    let signalDetail = signalView.get().detail;
    const signalFrustum = new THREE.Frustum();
    const signalViewMatrix = new THREE.Matrix4();
    const observedSignalView = new THREE.Matrix4();
    const signalPartBox = new THREE.Box3();
    let signalParts: Set<string> | null = null;
    let signalTracks: Set<number> | null = null;
    let signalLocale = editor.get().locale;
    const signalSamples: {
      value: number;
      unknownMask: number;
      width: number;
      text: string;
      binary: string;
      wire: string;
      x: number;
      y: number;
      h: number;
    }[] = [];
    const breakoutSamples: { part: string; bit: number; text: string; x: number; y: number }[] = [];
    const conveyorSamples: { id: string; wire?: string; part?: string; pin?: string; sequence: number;
      text: string; binary: string; x: number; y: number; h: number; baseline: boolean }[] = [];

    // Colours come from the theme tokens (light bench or night bench); read once now, then on change.
    const themeRoot = el.closest<HTMLElement>(".editor[data-studio]") ?? document.documentElement;
    readTheme3D(themeRoot);
    const scene = new THREE.Scene();
    scene.add(junctionFaces.group);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = lite ? null : new RoomEnvironment();
    const envTex = environment ? pmrem.fromScene(environment, 0.04).texture : null;
    environment?.dispose();
    scene.environment = envTex;
    scene.environmentIntensity = 0.3;

    const aspect = el.clientWidth / Math.max(1, el.clientHeight);
    const persp = new THREE.PerspectiveCamera(38, aspect, 0.01, 200);
    const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 200);
    let camera: THREE.Camera = persp;

    // Soft daylight (or the calm night bench): a sky, a bounce from the board, one gentle key light
    // for contact shadows. Intensities and colours come from STAGE (theme3d.ts).
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd9d2c4, 0.68);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff6ea, 1.3);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.01;
    sun.shadow.radius = 4;
    scene.add(sun, sun.target);
    // a faint cool fill from the opposite side keeps the shaded faces from going grey
    const rim = new THREE.DirectionalLight(0xeef3ff, 0.25);
    scene.add(rim, rim.target);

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
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(el.clientWidth, el.clientHeight),
      0.7,
      0.45,
      0.86,
    );
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    // colour grade: cool shadows / warm highlights, a soft S-curve and a vignette (one cheap pass)
    const grade = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, uAmount: { value: 1 }, uVig: { value: 1 } },
      vertexShader:
        "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `
        uniform sampler2D tDiffuse; uniform float uAmount; uniform float uVig; varying vec2 vUv;
        void main() {
          vec4 c = texture2D(tDiffuse, vUv);
          vec3 col = c.rgb;
          float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
          col += uAmount * mix(vec3(-0.004, 0.0, 0.02), vec3(0.022, 0.01, -0.012), smoothstep(0.12, 0.8, l));
          col = mix(col, col * col * (3.0 - 2.0 * col), 0.16 * uAmount);
          vec2 d = (vUv - 0.5) / vec2(0.75, 0.7);
          col *= mix(1.0 - 0.55 * uVig, 1.0, smoothstep(1.0, 0.55, length(d)));
          gl_FragColor = vec4(clamp(col, 0.0, 1.0), c.a);
        }`,
    });
    composer.addPass(grade);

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
      high: new THREE.MeshStandardMaterial({
        color: 0x34f5a0,
        emissive: 0x34f5a0,
        emissiveIntensity: 1.6,
        roughness: 0.3,
      }),
      bus: new THREE.MeshStandardMaterial({
        color: 0x3a8fc0,
        emissive: 0x2a8cc0,
        emissiveIntensity: 0.3,
        roughness: 0.35,
      }),
      x: new THREE.MeshStandardMaterial({
        color: 0xf5a524,
        emissive: 0x8a5a10,
        emissiveIntensity: 0.6,
        roughness: 0.5,
      }),
      none: new THREE.MeshStandardMaterial({ color: 0x3a4258, roughness: 0.6 }),
      pin: new THREE.MeshStandardMaterial({ color: 0x9aa4bf, roughness: 0.3, metalness: 0.9 }),
      // PCB
      board: new THREE.MeshPhysicalMaterial({
        color: 0x0a3d2a,
        roughness: 0.38,
        metalness: 0.05,
        clearcoat: 0.5,
        clearcoatRoughness: 0.4,
      }),
      boardEdge: new THREE.MeshStandardMaterial({ color: 0xb59a5a, roughness: 0.6 }),
      copper: new THREE.MeshStandardMaterial({ color: 0xd08a45, roughness: 0.32, metalness: 1 }),
      copperHigh: new THREE.MeshStandardMaterial({
        color: 0xffc78a,
        emissive: 0x34f5a0,
        emissiveIntensity: 0.9,
        roughness: 0.3,
        metalness: 0.6,
      }),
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
    const bitPackets = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.034, 0.034, 0.034),
      packetMat,
      PACKET_CAP,
    );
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
    const popMesh = new THREE.InstancedMesh(
      popGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      POPS,
    );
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
    const teachingClock = new TeachingClock();
    let teachingActive = false;
    const packetTime = (wallTime: number) => workshop ? wallTime : teachingClock.now;
    const resetTeachingTrace = (wallTime = performance.now()) => {
      if (workshop) return;
      teachingClock.reset(wallTime);
      teachingActive = false;
      flowSim?.clear();
      flowSim?.observe((net, width) => engine.value(net, width), teachingClock.now);
      flowSim?.clear();
    };
    let hub3d: Hub3D | null = null;
    let hubLay: FlatHubLayout | null = null;
    let dies3d: ReturnType<typeof buildDies3D> | null = null;
    let ghost3d: ReturnType<typeof buildGhost3D> | null = null;
    let geoCache = new Map<string, THREE.BufferGeometry>();
    const cachedGeo = (key: string, make: () => THREE.BufferGeometry) => {
      let g = geoCache.get(key);
      if (!g) geoCache.set(key, (g = make()));
      return g;
    };

    let hovered: string | null = null;
    let hoverWire: string | null = null;
    let wireCaption = "";
    const traceWire = (id: string | null) => {
      if (hoverWire === id) return;
      hoverWire = id;
      wireCaption = id ? describeRoute(id) : "";
      markDirty();
    };
    /** Number inputs by part id, so a click can push the right button down. */
    const numberDevices = new Map<string, NumberInput3D>();
    const timingOverlay = new TimingOverlay3D(S);
    scene.add(timingOverlay.group);
    const timingNow = () => {
      const circuit = live.current.project.circuits[live.current.circuitId];
      return circuit ? circuitTiming(circuit, live.current.project) : null;
    };
    let skylineOn = false;
    const syncSkyline = () => {
      skylineOn = editor.get().timingView;
      if (!skylineOn) timingOverlay.showChain(dyn.rects, []);
      timingOverlay.showSkyline(dyn.rects, skylineOn && currentMode !== "pcb" ? timingNow() : null);
      syncPhysics();
      markDirty();
    };
    // Circuit physics (DESIGN-SYSTEM.md): heat, the clock heartbeat, sparks and loose plugs.
    const physics = new PhysicsOverlay3D(S, () => boardTop);
    scene.add(physics.group);
    const heatMeter = new HeatMeter();
    const clockEdges = new ClockEdges(engine);
    const physicsOn = () => interactive && currentMode !== "pcb" && !workshop;
    const syncPhysics = () => {
      physics.group.visible = physicsOn();
      if (!editor.get().timingView || !physics.group.visible) physics.clearPulses();
      // An open pin is its bare metal pad (pinPad3d): no dangling plug beside it.
      physics.setPlugs([]);
      observePhysics();
    };
    const observePhysics = () => {
      const circuit = live.current.project.circuits[live.current.circuitId];
      if (!circuit || !physicsOn()) return;
      const now = performance.now();
      heatMeter.observe(circuit, live.current.project, engine, now);
      const timing = editor.get().timingView;
      physics.setHeat(dyn.rects, timing ? heatMeter.read(now) : NO_HEAT);
      if (clockEdges.rose(engine) && timing && !reducedMotion) physics.pulse(dyn.rects, new Set(clockedParts(circuit)), now);
      physics.setSparks(conflicts(circuit, live.current.project, engine));
    };

    const disposeGroup = (g: THREE.Object3D, keepGeo?: Set<THREE.BufferGeometry>) => {
      g.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m instanceof THREE.InstancedMesh) m.dispose();
        if (m.geometry && !keepGeo?.has(m.geometry)) m.geometry.dispose();
        (o.userData.tex as THREE.Texture | undefined)?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (
          mat &&
          !Object.values(M).includes(mat as never) &&
          !(mat as THREE.Material).userData?.shared
        ) {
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

    /* ---------- Build bookkeeping (incremental edits) ---------- */

    /** What each built part was made from, so an edit only rebuilds what changed. */
    let builtParts = new Map<string, { part: Part; chip?: Circuit; screenLabel: boolean }>();
    let builtFor = { circuitId: "", pcb: false, workshop: false, termKey: "" };
    let builtCircuit: Circuit | null = null;
    /** Scene-graph holder per part (absent for fully instanced parts). */
    const holders = new Map<string, THREE.Group>();
    let baseGroup = new THREE.Group();
    let hubGroup = new THREE.Group();
    let wireGroup = new THREE.Group();
    /** Belt instances live in their own batches (rebuilt with the wires). */
    let beltBatches = new Batches();
    /** The floor's extent in grid units; it only grows when you build past its edge. */
    let floorRect = { x0: 0, y0: 0, x1: 0, y1: 0 };
    let routes = new Map<string, Vec[]>();
    let renderedRoutes = new Map<string, TrackPoint[]>();
    let wireGeometryRevision = 0;
    let trackWire: string[] = [];
    /** Incremental wire layer: a signature per trace / stub / pin, so an edit only re-lays what changed. */
    let wireLive = false;
    const wireSigs = new Map<string, string>();
    const wireEntries = new Map<string, Dyn["belts"][number]>();
    const pinEntries = new Map<string, { ref: [Batch, number] | null; net: number; w: number }>();
    let notesRef: unknown = null;
    let noteGroup = new THREE.Group();
    let notePlanes: FloorNotePlane[] = [];
    const noteLayout = new FloorNoteLayout3D();
    let boardTop = 0;
    const perf = {
      rebuilds: 0,
      updates: 0,
      lastRebuildMs: 0,
      lastUpdateMs: 0,
      frameMs: 0,
      cpuMs: 0,
      draws: 0,
      idleSkips: 0,
      /** Milestones of the first frame (ms, performance.now()): mounted, scene built, shaders ready, first draw. */
      mountedAt: performance.now(),
      builtAt: 0,
      compiledAt: 0,
      firstDrawAt: 0,
    };
    /** Hooks for build mode (set further down). */
    const onBuilt = { parts: (_added: string[]) => {}, all: () => {} };

    let selectionGeometryRevision = 0;
    const rebuild = (p: Project, id: string, m: Mode3D, animate = true) => {
      chipTaps.cancel();
      selectionGeometryRevision++;
      const t0 = performance.now();
      perf.rebuilds++;
      disposeGroup(root);
      scene.remove(root);
      batches.dispose();
      batches = new Batches();
      beltBatches.dispose();
      beltBatches = new Batches();
      wireLive = false;
      for (const g of geoCache.values()) g.dispose();
      geoCache = new Map();
      disposeWorkshop();
      flowSim = null;
      teachingClock.reset(performance.now());
      teachingActive = false;
      tracks = [];
      trackLane = [];
      trackWire = [];
      pops = [];
      holders.clear();
      builtParts = new Map();
      root = new THREE.Group();
      scene.add(root);
      baseGroup = new THREE.Group();
      hubGroup = new THREE.Group();
      wireGroup = new THREE.Group();
      root.add(baseGroup, hubGroup, wireGroup);
      dyn = emptyDyn();
      setHover(null);
      const circuit = p.circuits[id];
      const pcb = m === "pcb";
      workshop = !!p.workshop && id === p.main && !pcb;
      builtFor = { circuitId: id, pcb, workshop, termKey: "" };
      builtCircuit = circuit ?? null;
      if (!circuit) return;
      buildScene(circuit, p, pcb, animate);
      placeCaptions();
      batches.finalize(root);
      if ((workshop || signalEnabled) && !pcb) {
        flowSim = new PacketFlow(tracks, { ...DEFAULT_FLOW, cap: PACKET_CAP });
        flowSim.observe((n, w) => engine.value(n, w), packetTime(performance.now()));
      }
      if (workshop) {
        rebuildDies(true);
        rebuildGhost(true);
        updateBeacon();
      }
      builtAt = animate ? performance.now() : -1e9;
      onBuilt.all();
      syncSkyline();
      perf.lastRebuildMs = performance.now() - t0;
    };

    /**
     * Apply a document edit without rebuilding the world: only parts whose object changed are
     * removed / re-added (instanced slots are reused), wires are re-laid, nets re-resolved.
     * Returns the ids of brand-new parts (they get a drop animation).
     */
    const update = (p: Project, id: string): string[] => {
      selectionGeometryRevision++;
      const t0 = performance.now();
      const circuit = p.circuits[id];
      const ws = !!p.workshop && id === p.main && currentMode !== "pcb";
      if (
        !circuit ||
        currentMode === "pcb" ||
        id !== builtFor.circuitId ||
        ws !== builtFor.workshop
      ) {
        rebuild(p, id, currentMode, false);
        return [];
      }
      const removed: string[] = [];
      const added: Part[] = [];
      const fresh: string[] = [];
      const seen = new Set<string>();
      for (const part of circuit.parts) {
        seen.add(part.id);
        const chip = part.kind === "chip" ? p.circuits[String(part.props.circuit)] : undefined;
        const prev = builtParts.get(part.id);
        if (!prev) {
          added.push(part);
          fresh.push(part.id);
        } else if (prev.part !== part || prev.chip !== chip || prev.screenLabel !== !!(part.label && readings.current)) {
          removed.push(part.id);
          added.push(part);
        }
      }
      for (const pid of builtParts.keys()) if (!seen.has(pid)) removed.push(pid);
      if (!removed.length && !added.length && circuit === builtCircuit) return [];
      builtCircuit = circuit;
      // a huge change (load, big paste) is cheaper as one rebuild
      if (removed.length + added.length > Math.max(400, circuit.parts.length * 0.6)) {
        rebuild(p, id, currentMode, false);
        return [];
      }
      if (workshop && termKeyOf(circuit, p) !== builtFor.termKey) buildHub(circuit, p, false);
      for (const pid of removed) removePart3D(pid);
      for (const part of added) addPart3D(part, p, false, 0);
      renet();
      buildWires(circuit, p, false);
      placeCaptions();
      batches.flush();
      ensureFloor(circuit, p);
      if (hovered && !builtParts.has(hovered)) setHover(null);
      refresh();
      onBuilt.parts(fresh);
      perf.updates++;
      perf.lastUpdateMs = performance.now() - t0;
      syncSkyline();
      return fresh;
    };

    /** Put each gate's word on the side no cable crosses (run after every wire layout, never per frame). */
    const placeCaptions = () => {
      if (!dyn.captions.length) return;
      // rendered routes are the cables as drawn (rounded bends), in grid units
      const wires = new SegmentIndex([...renderedRoutes.values()].map((r) => r.map((q) => ({ x: q.x * G, y: q.y * G }))));
      const parts = new RectIndex(dyn.rects.map((r) => ({ id: r.id, x0: r.x0 * G, y0: r.y0 * G, x1: r.x1 * G, y1: r.y1 * G })));
      for (const c of dyn.captions) {
        const slot = chooseCaptionSlot(c.below.rect, c.above.rect, wires, parts, c.id);
        for (const side of ["below", "above"] as const) {
          const spot = c[side];
          batches.setShown(spot.plain[0], spot.plain[1], slot.side === side && !slot.backed);
          batches.setShown(spot.backed[0], spot.backed[1], slot.side === side && slot.backed);
        }
      }
    };

    /** Engine net ids change on every recompile: re-resolve every live entry. */
    const renet = () => {
      for (const list of [dyn.gates, dyn.leds, dyn.screens, dyn.clocks, dyn.hardware] as {
        net: number;
        nk?: NetKey;
      }[][])
        for (const e of list) if (e.nk) e.net = engine.netAt(e.nk[0], e.nk[1], e.nk[2]);
      for (const d of dyn.decals)
        for (const pn of d.pins) pn.net = engine.netAt(d.part.id, pn.id, pn.dir);
    };

    const removePart3D = (pid: string) => {
      batches.removePart(pid);
      const h = holders.get(pid);
      if (h) {
        root.remove(h);
        disposeGroup(h, new Set([...geoCache.values(), decalGeo]));
        holders.delete(pid);
      }
      const d = dyn as unknown as Record<string, { pid?: string }[]>;
      for (const k of PART_LISTS) d[k] = d[k]!.filter((e) => e.pid !== pid);
      dyn.pickables = dyn.pickables.filter((o) => o.userData.pid !== pid);
      dyn.tags = dyn.tags.filter((sp) => {
        if (sp.userData.partId !== pid) return true;
        root.remove(sp);
        disposeGroup(sp);
        return false;
      });
      builtParts.delete(pid);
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
      if (!force && g0.parts === ghostRef[0] && g0.wires === ghostRef[1] && g0.step === ghostRef[2]) return;
      ghostRef = [g0.parts, g0.wires, g0.step];
      if (ghost3d) {
        scene.remove(ghost3d.group);
        ghost3d.dispose();
        ghost3d = null;
      }
      if (currentMode === "pcb") return;
      const g = ghost.get();
      if (!g.parts.length && !g.wires.length) return;
      const { project: p, circuitId: id } = live.current;
      ghost3d = buildGhost3D(!g.step ? g.parts : g.step.kind === "part" ? [g.step.part] : [], !g.step ? g.wires : g.step.kind === "wire" ? [g.step.wire] : [], p.circuits[id], withGhostChips(p));
      scene.add(ghost3d.group);
    };
    const unsubDies = dies.subscribe(() => rebuildDies());
    /** Real deliveries (from the hub sim) pop the delivery hall; lane status tints its slots. */
    const lastPop = new Map<number, number>();
    let liveSeq = -1;
    let liveStatus = "";
    const onHubLive = () => {
      const h = hubLive.get();
      if (!hub3d || h.seq === liveSeq) return;
      liveSeq = h.seq;
      const now = performance.now();
      for (const lane of h.lanesDelivered) {
        // rate-limited per lane so fast clocks read as a rhythm, not a strobe
        if (now - (lastPop.get(lane) ?? 0) < 140) continue;
        lastPop.set(lane, now);
        if (!reducedMotion && !document.hidden) hub3d.pulse(lane);
      }
      const key = h.status.join();
      if (key !== liveStatus) {
        liveStatus = key;
        hub3d.setLaneStatus(h.status);
      }
    };
    const unsubHubLive = hubLive.subscribe(onHubLive);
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
      // the same order the 2D canvas shows: the live one, else the current research order
      const liveId = hubLive.get().orderId;
      const o = (liveId ? ORDERS.find((x) => x.id === liveId) : undefined) ?? pref ?? null;
      void ids;
      hub3d.setOrder(
        o
          ? {
              symbol: o.symbol,
              title: tx(o.title, editor.get().locale),
              delivered: Math.min(o.amount, hp.delivered[o.id] ?? 0),
              amount: o.amount,
            }
          : null,
      );
    };

    const termsOf = (circuit: Circuit, p: Project): TerminalBox[] =>
      circuit.parts
        .filter((x) => x.id.startsWith("hub_"))
        .map((x) => ({ id: x.id, ...partBounds(x, p) }));
    const termKeyOf = (circuit: Circuit, p: Project) => JSON.stringify(termsOf(circuit, p));

    /** Supply / delivery buildings around the terminals. */
    const buildHub = (circuit: Circuit, p: Project, animate: boolean) => {
      hub3d?.dispose();
      hub3d = null;
      root.remove(hubGroup);
      hubGroup = new THREE.Group();
      root.add(hubGroup);
      const terms = termsOf(circuit, p);
      builtFor.termKey = JSON.stringify(terms);
      hubLay = terms.length ? flatHubLayout(terms) : null;
      if (!hubLay) return;
      hub3d = buildFlatHub(hubLay, lite, editor.get().locale);
      hub3d.setLaneStatus(hubLive.get().status);
      hubGroup.add(hub3d.group);
      if (animate) dyn.risers.push({ obj: hub3d.group, delay: 0 });
    };

    /** Grid-unit bounds of everything worth framing: parts, wires, hub buildings, dies. */
    const contentBounds = (circuit: Circuit, p: Project) => {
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
      for (const pts of routes.values())
        for (const pt of pts) {
          x0 = Math.min(x0, pt.x);
          x1 = Math.max(x1, pt.x);
          y0 = Math.min(y0, pt.y);
          y1 = Math.max(y1, pt.y);
        }
      if (workshop && hubLay) {
        const u = unionRect([hubLay.bounds, ...dies.get().rects]);
        if (u) {
          x0 = Math.min(x0, u.x);
          y0 = Math.min(y0, u.y - 1);
          x1 = Math.max(x1, u.x + u.w);
          y1 = Math.max(y1, u.y + u.h);
        }
      }
      return { x0, y0, x1, y1 };
    };

    /** The part of the page in use: parts, wires, floor notes and the names beside the outer pins. */
    const usedPage = () => {
      const p = live.current.project;
      const circuit = p.circuits[live.current.circuitId]!;
      const content = circuit.notes.length && !circuit.parts.length && !routes.size
        ? { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }
        : contentBounds(circuit, p);
      return pageBounds(includeFloorNoteBounds(content, circuit.notes.map((note) => {
        const decal = noteDecal(note.text);
        return { x: note.x, y: note.y + 2 / G, width: decal.w / G, height: decal.h / G };
      })));
    };

    /** Room to build: the floor reaches well past the content and grows when you build near its edge. */
    const FLOOR_PAD = 26;
    const buildFloor = (r: { x0: number; y0: number; x1: number; y1: number }) => {
      root.remove(baseGroup);
      disposeGroup(baseGroup);
      baseGroup = new THREE.Group();
      root.add(baseGroup);
      floorRect = r;
      // The floor is the 2D canvas background, unlit and endless: dots on graphite, or the workshop's
      // floor plates. Shadows land on a separate shadow-only layer just above it.
      const SIZE = 600; // world units
      const tile = workshop ? S * 4 : S * 2;
      const tex = (workshop ? plateFloorTexture() : dotFloorTexture()).clone();
      tex.repeat.set(SIZE / tile, SIZE / tile);
      tex.needsUpdate = true;
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(SIZE, SIZE),
        // Unlit, so the page is exactly the 2D canvas: same colour, same dot grid, no edge to fall off.
        new THREE.MeshBasicMaterial({ map: tex, depthWrite: true, toneMapped: workshop }),
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = workshop ? 0 : PAGE_Y;
      floor.renderOrder = -10;
      floor.userData.tex = tex;
      baseGroup.add(floor);
      if (!lite) {
        const shade = new THREE.Mesh(
          new THREE.PlaneGeometry(SIZE, SIZE),
          new THREE.ShadowMaterial({ opacity: workshop ? STAGE.shadow * 1.25 : STAGE.shadow, depthWrite: false, color: STAGE.shadowColor }),
        );
        shade.rotation.x = -Math.PI / 2;
        shade.position.y = workshop ? 0.0004 : PAGE_Y + 0.0004;
        shade.receiveShadow = true;
        shade.renderOrder = -9;
        baseGroup.add(shade);
      }
    };
    const padRect = (b: { x0: number; y0: number; x1: number; y1: number }, pad: number) => ({
      x0: Math.floor(b.x0 - pad),
      y0: Math.floor(b.y0 - pad),
      x1: Math.ceil(b.x1 + pad),
      y1: Math.ceil(b.y1 + pad),
    });
    /** Grow the floor (never shrink it while building) when content gets close to its edge. */
    const ensureFloor = (circuit: Circuit, p: Project) => {
      const b = contentBounds(circuit, p);
      const f = floorRect;
      const m = 6;
      if (b.x0 - m >= f.x0 && b.y0 - m >= f.y0 && b.x1 + m <= f.x1 && b.y1 + m <= f.y1) return;
      floorRect = {
        x0: Math.min(f.x0, Math.floor(b.x0 - FLOOR_PAD)),
        y0: Math.min(f.y0, Math.floor(b.y0 - FLOOR_PAD)),
        x1: Math.max(f.x1, Math.ceil(b.x1 + FLOOR_PAD)),
        y1: Math.max(f.y1, Math.ceil(b.y1 + FLOOR_PAD)),
      };
      fitShadow();
    };

    const buildScene = (circuit: Circuit, p: Project, pcb: boolean, animate: boolean) => {
      routes = routeCircuit(circuit, p);
      if (workshop) buildHub(circuit, p, animate);
      const cb = contentBounds(circuit, p);
      const { x0, y0, x1, y1 } = cb;
      const margin = pcb ? 4 : 6;
      const bx0 = (x0 - margin) * S;
      const bz0 = (y0 - margin) * S;
      const bw = (x1 - x0 + margin * 2) * S;
      const bd = (y1 - y0 + margin * 2) * S;
      center = new THREE.Vector3(bx0 + bw / 2, 0, bz0 + bd / 2);
      radius = Math.max(bw, bd) * 0.62 + 0.4;
      boardTop = pcb ? 0.016 : 0;

      // ground / board
      if (pcb) {
        const shape = roundedRectShape(bw, bd, 0.12);
        const board = new THREE.Mesh(extrude(shape, 0.016, 0.002), M.board);
        board.position.set(bx0, 0, bz0);
        board.receiveShadow = true;
        baseGroup.add(board);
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
          baseGroup.add(ring);
          const hole = new THREE.Mesh(
            new THREE.CircleGeometry(0.03, 24),
            new THREE.MeshBasicMaterial({ color: 0x050607 }),
          );
          hole.rotation.x = -Math.PI / 2;
          hole.position.set(bx0 + hx!, boardTop + 0.0025, bz0 + hz!);
          baseGroup.add(hole);
        }
        // board title silkscreen
        const title = new THREE.Mesh(
          new THREE.PlaneGeometry(Math.min(1.2, bw * 0.6), Math.min(1.2, bw * 0.6) / 8),
          new THREE.MeshBasicMaterial({
            map: labelTexture(`${p.name.toUpperCase()}  ·  REV A`, {
              font: "600 44px JetBrains Mono, monospace",
              color: "#eef0e6",
              w: 1024,
              h: 128,
            }),
            transparent: true,
          }),
        );
        title.rotation.x = -Math.PI / 2;
        title.position.set(center.x, boardTop + 0.002, bz0 + bd - 0.14);
        baseGroup.add(title);
        // floor
        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(60, 60),
          new THREE.MeshStandardMaterial({ color: 0x07080b, roughness: 1, envMapIntensity: 0 }),
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.2;
        floor.receiveShadow = true;
        baseGroup.add(floor);
      } else buildFloor(padRect(cb, FLOOR_PAD));

      buildWires(circuit, p, pcb);

      // parts
      const counters: Record<string, number> = {};
      const bom = new Map<string, number>();
      for (const part of circuit.parts) {
        const def = LIBRARY[part.kind];
        const props = propsOf(part);
        const prefix = REF[part.kind] ?? "U";
        counters[prefix] = (counters[prefix] ?? 0) + 1;
        const ref = `${prefix}${counters[prefix]}`;
        const pkgName =
          part.kind === "chip"
            ? (p.circuits[String(part.props.circuit)]?.name ?? "ASIC")
            : (def?.pkg?.(props) ?? def?.name ?? part.kind);
        if (pcb && !["const", "split", "merge"].includes(part.kind))
          bom.set(pkgName, (bom.get(pkgName) ?? 0) + 1);
        addPart3D(
          part,
          p,
          pcb,
          animate ? (part.x - x0) * 12 + Math.random() * 60 : -1e9,
          ref,
          pkgName,
        );
      }
      onStats?.([...bom.entries()].sort((a, b) => b[1] - a[1]));
      refresh();
    };

    /** Lay out the wires: copper (board), belts (workshop) or tubes (3D). Re-run after every edit. */
    let cableGroup:THREE.Group|undefined;
    const buildWires = (circuit: Circuit, p: Project, pcb: boolean) => {
      const previousRendered = renderedRoutes;
      renderedRoutes = new Map();
      wireGeometryRevision++;
      const plan = pcb ? null : planCircuit(circuit, p);
      routes = plan ? plan.routes : routeCircuit(circuit, p);
      const hopsOver = new Map<string, { x: number; y: number }[]>();
      const junctionsOf = new Map<string, { x: number; y: number }[]>();
      for (const h of bridgedHops(plan, circuit.wires.length))
        (hopsOver.get(h.over) ?? hopsOver.set(h.over, []).get(h.over)!).push(h);
      // A single incoming direction gives us a continuous fork. Reserve a crimp
      // for mixed arrivals, where rounding could imply the wrong connection.
      const nodeKeys = plan ? classifyJunctions(plan).square : new Set<string>();
      for (const j of plan?.junctions ?? []) {
        if (!nodeKeys.has(nodeKey(j.x, j.y))) continue;
        (junctionsOf.get(j.wire) ?? junctionsOf.set(j.wire, []).get(j.wire)!).push(j);
      }
      const squareAt = nodeKeys.size ? (q: Vec) => nodeKeys.has(nodeKey(q.x / G, q.y / G)) : undefined;
      const under = new Map<string, { x: number; y: number }[]>();
      for (const h of bridgedHops(plan, circuit.wires.length))
        (under.get(h.under) ?? under.set(h.under, []).get(h.under)!).push(h);
      // the board always rebuilds; the schematic world only re-lays the traces, pins and stubs that changed
      traceWire(null);
      const fresh = pcb || !wireLive;
      if (fresh) {
        root.remove(wireGroup);
        disposeGroup(wireGroup);
        beltBatches.dispose();
        beltBatches = new Batches();
        wireGroup = new THREE.Group();
        root.add(wireGroup);
        wireSigs.clear();
        wireEntries.clear();
        pinEntries.clear();
        notesRef = null;
        noteGroup = new THREE.Group();
        notePlanes = [];
        wireGroup.add(noteGroup);
      }
      if(cableGroup){
        if(!fresh){
          wireGroup.remove(cableGroup);
          disposeGroup(cableGroup);
        }
        cableGroup=undefined;
      }
      if(!pcb&&cableView.current.closed.length){
        cableGroup=makeCableGroup(cableView.current.closed,PAL.bus);
        wireGroup.add(cableGroup);
      }
      wireLive = !pcb;
      dyn.wires = [];
      dyn.belts = [];
      const seen = new Set<string>();
      /** True if a mark is unchanged (same signature); otherwise its old instances are dropped for a rebuild. */
      const keep = (id: string, sig: string) => {
        seen.add(id);
        if (wireSigs.get(id) === sig) return true;
        if (wireSigs.has(id)) {
          beltBatches.removePart(id);
          wireEntries.delete(id);
          pinEntries.delete(id);
        }
        wireSigs.set(id, sig);
        return false;
      };
      const oldFlow = flowSim;
      const oldTracks = tracks;
      const oldWire = trackWire;
      tracks = [];
      trackLane = [];
      trackWire = [];
      const batches = beltBatches; // belts go to their own batches
      /** Ground height under a point expressed in schematic pixels. */
      const roofAt = (q: Vec) => (workshop ? roofHeight(hubLay, q.x / G, q.y / G) : 0);
      /**
       * A continuous lifted centerline (2D px plus elevation) as instanced shafts and rounded joints.
       * Workshop roof edges add vertical drops; the ground bed stays below the lifted conductor.
       */
      const ribbon = (
        raw: (Vec & { lift?: number })[],
        shapes: BeltShape[],
        bed: number,
        order: number,
        owner: string,
        bits = 1,
      ) => {
        const segKey = order === 2 ? "wseg" : order === 1 ? "wstub" : "whop";
        const y = CABLE_Y;
        // split where the ground height changes (roof edge), found by bisection along the segment
        const pts: (Vec & { h: number; surface: number; lift?: number })[] = [];
        for (let i = 0; i < raw.length; i++) {
          const q = raw[i]!;
          const surface = roofAt(q);
          const h = surface + (q.lift ?? 0) * PXW;
          if (i > 0) {
            const a = raw[i - 1]!;
            const ha = roofAt(a);
            if (ha !== surface) {
              let lo = 0;
              let hi = 1;
              for (let k = 0; k < 14; k++) {
                const m = (lo + hi) / 2;
                if (roofAt({ x: a.x + (q.x - a.x) * m, y: a.y + (q.y - a.y) * m }) === ha) lo = m;
                else hi = m;
              }
              const e = { x: a.x + (q.x - a.x) * lo, y: a.y + (q.y - a.y) * lo };
              const lift = ((a.lift ?? 0) + ((q.lift ?? 0) - (a.lift ?? 0)) * lo) * PXW;
              pts.push({ ...e, h: ha + lift, surface: ha }, { ...e, h: surface + lift, surface });
            }
          }
          pts.push({ ...q, h, surface });
        }
        for (let i = 0; i < pts.length; i++) {
          const q = pts[i]!;
          const before = pts[i - 1], after = pts[i + 1];
          const along = before && after ? { x: after.x - before.x, y: after.y - before.y } : undefined;
          const straight = along && Math.abs((q.x - before!.x) * along.y - (q.y - before!.y) * along.x) < 1e-4 * Math.hypot(along.x, along.y) ? along : undefined;
          shapes.push({
            ref: batches.add(
              segKey + "j",
              () => ({
                geo: conductorJointGeometry(),
                overview: { geo: new THREE.OctahedronGeometry(.5, 0), worldSize: 1, minPixels: 2, scaleAxis: 2 },
                mat: conductorMaterial(),
                rise: false, cast: false, receive: false,
              }),
              I4,
              conductorJointFrame(q, y + q.h, 2, PXW, straight),
              0xffffff,
              0,
              0,
              owner,
            ),
            make: (w) => conductorJointFrame(q, y + q.h, w, PXW, straight),
          });
          if (bed)
            batches.add(
              "bedj",
              () => flatBatch(new THREE.CircleGeometry(0.5, 14), 1),
              I4,
              flatAt(q.x, q.y, 0.0006 + q.surface, bed),
              PAL.bed,
              0,
              0,
              owner,
            );
          if (i === 0) continue;
          const a = pts[i - 1]!;
          if (Math.hypot(q.x - a.x, q.y - a.y) < 1e-6) {
            if (a.h !== q.h) {
              // the drop down a building wall: a little square chute
              const h0 = Math.min(a.h, q.h) + y;
              const h1 = Math.max(a.h, q.h) + y;
              const mk = (w: number) =>
                new THREE.Matrix4().compose(
                  _v.set(q.x * PXW, (h0 + h1) / 2, q.y * PXW),
                  _q.identity(),
                  _sc.set(w * PXW, h1 - h0, w * PXW),
                );
              shapes.push({
                ref: batches.add(
                  "wdrop",
                  () => ({
                    geo: new THREE.BoxGeometry(1, 1, 1),
                    mat: new THREE.MeshBasicMaterial({ color: 0xffffff }),
                    rise: false,
                    cast: false,
                    receive: false,
                    order: 2,
                  }),
                  I4,
                  mk(2),
                  0xffffff,
                  0,
                  0,
                  owner,
                ),
                make: mk,
              });
            }
            continue;
          }
          shapes.push({
            ref: batches.add(
              segKey + ((a.lift ?? 0) || (q.lift ?? 0) ? "bridge" : ""),
              () => ({
                geo: conductorSegmentGeometry(), overview: { geo: new THREE.CylinderGeometry(.5, .5, 1, 4, 1, true).rotateZ(Math.PI / 2), worldSize: 1, minPixels: 2, scaleAxis: 2 },
                mat: conductorMaterial(),
                rise: false, cast: !!((a.lift ?? 0) || (q.lift ?? 0)), receive: false,
              }),
              I4,
              conductorSegmentFrame(a, q, y + a.h, 2, PXW, y + q.h),
              0xffffff,
              0,
              0,
              owner,
            ),
            make: (w) => conductorSegmentFrame(a, q, y + a.h, w, PXW, y + q.h),
          });
          if (!workshop && order === 2) {
            const distance = ((a.lift ?? 0) + (q.lift ?? 0)) / 2;
            const shadow = segAt(a, q, .0002, cableStroke(bits) * 1.9 + distance * .35);
            shadow.elements[14]! += .007 + distance * .003;
            shapes.push({
              ref: batches.add("cable-contact", cableShadowBatch, I4, shadow, 0xffffff, 0, 0, owner),
              contactWidth: Math.hypot(shadow.elements[8]!, shadow.elements[10]!),
              make: null,
            });
          }
          if (bed)
            batches.add(
              "bed",
              () => flatBatch(new THREE.PlaneGeometry(1, 1), 1),
              I4,
              segAt(a, q, 0.0006 + q.surface, bed),
              PAL.bed,
              0,
              0,
              owner,
            );
        }
        return pts.map((q) => ({ x: q.x / G, y: q.y / G, h: (y + q.h) / S }));
      };
      const parts = new Map(circuit.parts.map((x) => [x.id, x]));
      // Clock lines read like a road with lane marks (the 2D board's ticks): every branch of a signal
      // that comes from a clock or reaches a clock input.
      const clockSources = new Set<string>();
      if (!pcb && !workshop) for (const wire of circuit.wires) {
        const target = parts.get(wire.to.part);
        const reachesClock = target ? partGeom(target, p).pins.some((pin) => pin.id === wire.to.pin && pin.clock) : false;
        if (parts.get(wire.from.part)?.kind === "clock" || reachesClock) clockSources.add(`${wire.from.part}:${wire.from.pin}`);
      }
      /** Flat marks printed on a cable's top (strands, cores, clock ticks): exact, unlit board colours. */
      const printed = (key: string, order: number) => () => ({
        geo: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
        mat: new THREE.MeshBasicMaterial({ color: 0xffffff, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
        rise: false, cast: false, receive: false, order, key,
      });
      const cableTop = (lift: number) => CABLE_Y + lift * PXW + CONDUCTOR_THICKNESS / 2 + 0.0004;
      for (const wire of circuit.wires) {
        const pts = routes.get(wire.id);
        if (!pts || pts.length < 2) continue;
        const from = parts.get(wire.from.part);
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
          wireGroup.add(group);
          const mesh = group.children[0] as THREE.Mesh;
          dyn.wires.push({ mesh, net, width, pts, len: polylineLength(pts), to: 0 });
          (mesh.userData as { group: THREE.Group }).group = group;
        } else {
          // Preserve the schematic footprint, raising only the conductor at independent crossings.
          const myHops = hopsOver.get(wire.id) ?? [];
          const myJ = junctionsOf.get(wire.id) ?? [];
          const myUnder = under.get(wire.id) ?? [];
          const square = squareAt ? pts.filter((q, i) => i > 0 && i < pts.length - 1 && squareAt({ x: q.x * G, y: q.y * G })) : [];
          const clock = clockSources.has(`${wire.from.part}:${wire.from.pin}`) && width === 1;
          if (keep(wire.id, JSON.stringify([pts, myHops, myJ, myUnder, square, width, workshop, clock, wire.tag ?? "", wire.label ?? ""]))) {
            const e = wireEntries.get(wire.id);
            if (e) e.net = net;
            const existing = previousRendered.get(wire.id);
            if (existing) renderedRoutes.set(wire.id, existing);
          } else {
            const shapes: BeltShape[] = [];
            const crossings = myHops.map((h) => ({ x: h.x * G, y: h.y * G }));
            const px = roundWirePolyline(pts.map((q) => ({ x: q.x * G, y: q.y * G })), crossings, 10, 6, squareAt);
            const profile = bridgePolyline(px, crossingSpans(px, crossings, BRIDGE_RADIUS, BRIDGE_DECK), JUMPER_RISE / PXW);
            const centerline = crossings.length ? jumperProfile(profile) : profile;
            renderedRoutes.set(wire.id, ribbon(centerline, shapes, workshop ? width > 1 ? 7 : 4.6 : 0, 2, wire.id, width));
            for (const j of myJ) {
              const point = { x: j.x * G, y: j.y * G };
              const height = CABLE_Y + roofAt(point);
              shapes.push({
                ref: batches.add("wjunction", () => ({
                  geo: new RoundedBoxGeometry(1, 1, 1, 2, 0.23),
                  mat: conductorMaterial(),
                  rise: false, cast: true, receive: false,
                }), I4, junctionCrimpFrame(point, height, 2, PXW), 0xffffff, 0, 0, wire.id),
                make: (width) => junctionCrimpFrame(point, height, width, PXW),
              });
            }
            // Where another cable bridges over this one: a soft contact shadow on its top, so the gap reads.
            for (const h of myUnder) {
              const mark = new THREE.Matrix4().compose(
                _v.set(h.x * G * PXW, cableTop(0) + 0.0003, h.y * G * PXW),
                _q.identity(),
                _sc.set(busAppearance(width).stroke * 1.6 * PXW, 1, (BRIDGE_DECK * 2 + 2) * PXW),
              );
              batches.add("bridge-shadow", contactShadow, I4, mark, 0xffffff, 0, 0, wire.id);
            }
            let strands: [Batch, number][][] | undefined;
            if (!workshop && width > 1 && width <= RIBBON_MAX_BITS) {
              // A ribbon cable: blue sheath, paper core, one strand per bit (src/canvas/flowLayer.ts).
              const core = conductorWidth(cableStroke(width), PXW, width) * .74;
              const pitch = core / width;
              strands = Array.from({ length: width }, () => []);
              for (let i = 1; i < centerline.length; i++) {
                const a = centerline[i - 1]!, b = centerline[i]!;
                const len = Math.hypot(b.x - a.x, b.y - a.y);
                if (len < 1e-6) continue;
                const strip = (offset: number, across: number) => strandFrame(a, b, PXW, cableTop(0), offset, across);
                batches.add("ribbon-core", printed("ribbon-core", 3), I4, strip(0, core), PAL.canvas, 0, 0, wire.id);
                for (let bit = 0; bit < width; bit++) {
                  const offset = (bit - (width - 1) / 2) * pitch;
                  strands[bit]!.push(batches.add("ribbon-strand", printed("ribbon-strand", 4), I4, strip(offset, pitch * 0.64), MACHINE_SIGNAL.low, 0, 0, wire.id));
                }
              }
            }
            if (clock) {
              // Fine paper ticks across the cable every 10 px, like lane marks on a road.
              let carry = 5;
              for (let i = 1; i < centerline.length; i++) {
                const a = centerline[i - 1]!, b = centerline[i]!;
                const len = Math.hypot(b.x - a.x, b.y - a.y);
                if (len < 1e-6) continue;
                for (let d = carry; d < len; d += 10) {
                  const t = d / len;
                  batches.add("clock-tick", printed("clock-tick", 4), I4, new THREE.Matrix4().compose(
                    _v.set((a.x + (b.x - a.x) * t) * PXW, cableTop((a.lift ?? 0) + ((b.lift ?? 0) - (a.lift ?? 0)) * t), (a.y + (b.y - a.y) * t) * PXW),
                    _q.setFromAxisAngle(UP, -Math.atan2(b.y - a.y, b.x - a.x)),
                    _sc.set(1 * PXW, 1, cableStroke(1) * 0.8 * PXW),
                  ), "#ffffff", 0, 0, wire.id);
                }
                carry = ((carry - len) % 10 + 10) % 10;
              }
            }
            const sleeves = workshop ? [] : addWireTags3D(batches, wire, width, centerline, partBoxes3D(circuit.parts, p), cableTop);
            wireEntries.set(wire.id, {
              id: wire.id,
              net,
              width,
              refs: shapes.map((x) => x.ref),
              shapes,
              lastW: -1,
              strands,
              ...(sleeves.length ? { sleeves } : {}),
            });
          }
          {
            const sink = isHubOut(wire.to.part) ? wire.to.part : undefined;
            tracks.push(makeTrack(renderedRoutes.get(wire.id) ?? pts, net, width, sink));
            trackWire.push(wire.id);
            trackLane.push(wire.from.part.startsWith("hub_i") ? laneOf(wire.from.part) : null);
          }
        }
      }

      if (!pcb) {
        // notes lie on the floor like the 2D margin annotations
        if (circuit.notes !== notesRef) {
          notesRef = circuit.notes;
          wireGroup.remove(noteGroup);
          disposeGroup(noteGroup);
          noteGroup = new THREE.Group();
          notePlanes = [];
          wireGroup.add(noteGroup);
        }
        for (const n of noteGroup.children.length ? [] : circuit.notes) {
          const d = noteDecal(n.text);
          const m = new THREE.Mesh(
            new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
            new THREE.MeshBasicMaterial({ map: d.tex, transparent: true, depthWrite: false }),
          );
          m.scale.set(d.w * PXW, 1, d.h * PXW);
          m.position.set((n.x * G + d.w / 2) * PXW, 0.0026, (n.y * G + 2 + d.h / 2) * PXW);
          m.renderOrder = 3;
          noteGroup.add(m);
          notePlanes.push({
            mesh: m, x: n.x * G * PXW, y: (n.y * G + 2) * PXW,
            width: d.w * PXW, height: d.h * PXW, fontHeight: NOTE_FONT_PX * PXW,
            scale: 1, id: n.id, text: n.text,
          });
        }
      }
      if (!pcb) {
        // Cable entries preserve the schematic pin position and routing direction.
        for (const part of circuit.parts) {
          let placed;
          try {
            placed = placedPins(part, p);
          } catch {
            continue;
          }
          for (const pin of placed) {
            const key = `${part.id}:${pin.spec.id}`;
            const x = pin.pos.x * G;
            const y = pin.pos.y * G;
            {
              // Continue the conductor inward, including through the curved inlet
              // of OR/XOR. Both source and sink terminals physically meet a lead.
              const len = part.kind === "split" || part.kind === "merge" ? 4 : 10;
              const sid = `stub:${key}`;
              const snet = engine.netAt(part.id, pin.spec.id, pin.spec.dir);
              if (keep(sid, JSON.stringify([x, y, len, pin.dir, pin.spec.width]))) {
                const e = wireEntries.get(sid);
                if (e) e.net = snet;
              } else {
                const shapes: BeltShape[] = [];
                ribbon(
                  [
                    { x, y },
                    { x: x - pin.dir.x * len, y: y - pin.dir.y * len },
                  ],
                  shapes,
                  0,
                  1,
                  sid,
                );
                wireEntries.set(sid, {
                  id: sid,
                  net: snet,
                  width: pin.spec.width,
                  refs: shapes.map((s) => s.ref),
                  shapes,
                  lastW: -1,
                });
              }
            }
          }
        }
      }

      if (!pcb) {
        // whatever was not seen this time is gone
        for (const id of wireSigs.keys())
          if (!seen.has(id)) {
            beltBatches.removePart(id);
            wireSigs.delete(id);
            wireEntries.delete(id);
            pinEntries.delete(id);
          }
        dyn.belts = [...wireEntries.values()];
        dyn.pinDots = [...pinEntries.values()].filter((e) => e.ref);
      }
      if (fresh) batches.finalize(wireGroup);
      else batches.flush();
      if (oldFlow && (workshop || signalEnabled)) {
        // keep packets riding belts that did not change
        const flow = new PacketFlow(tracks, { ...DEFAULT_FLOW, cap: PACKET_CAP });
        const idx = new Map(trackWire.map((w, i) => [w, i]));
        for (const pk of oldFlow.packets) {
          const ni = idx.get(oldWire[pk.track]!);
          if (ni === undefined || tracks[ni]!.len !== oldTracks[pk.track]!.len) continue;
          flow.launch(ni, pk.value, pk.unknown, pk.t0, pk.unknownMask);
        }
        flow.observe((n, w) => engine.value(n, w), packetTime(performance.now()));
        flowSim = flow;
      }
    };

    /** Build one part into the scene (and the shared instanced batches). */
    const addPart3D = (
      part: Part,
      p: Project,
      pcb: boolean,
      delay: number,
      ref = "U1",
      pkgName = "",
    ) => {
      const lens = PART_LISTS.map((k) => dyn[k].length);
      const pickN = dyn.pickables.length;
      const g = partGeom(part, p);
      const props = propsOf(part);
      const holder = new THREE.Group();
      // workshop terminals stand on their building's roof (like the 2D canvas draws them on it)
      const lift =
        !pcb && workshop && part.id.startsWith("hub_")
          ? roofHeight(hubLay, part.x + 0.5, part.y + 0.5)
          : 0;
      holder.position.set(part.x * S, boardTop + lift, part.y * S);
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
      holders.set(part.id, holder);
      // Every pin is a metal contact pad on the part's edge; a wired cable's ferrule seats on it (DESIGN-SYSTEM.md, pins).

      const b = partBounds(part, p);
      const cx = (b.w * S) / 2;
      const cz = (b.h * S) / 2;
      body.updateMatrix();
      cur = {
        id: part.id,
        pre: new THREE.Matrix4().makeTranslation(part.x * S, boardTop + lift, part.y * S),
        bodyM: body.matrix.clone(),
        delay,
      };
      // Thousands of identical metal pads share one draw call. Keep each owner's transforms so
      // incremental movement/removal uses the same batch lifecycle as its gate body and cables.
      if (!pcb && !workshop) for (const pad of pinPadFrames(g.pins, W, H)) {
        const local = new THREE.Matrix4().makeRotationY(pad.angle).setPosition(pad.x, pad.y, pad.z);
        batches.add("pin-pad", () => ({
          geo: new THREE.BoxGeometry(PAD.across, PAD.thick, PAD.along),
          mat: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: .3, roughness: .36 }),
          rise: false, cast: false, receive: true,
        }), cur.pre, cur.bodyM.clone().multiply(local), MACHINE_FINISH.base, 0, 0, part.id);
      }
      dyn.rects.push({
        id: part.id,
        x0: b.x,
        y0: b.y,
        x1: b.x + b.w,
        y1: b.y + b.h,
        top: lift + (pcb ? 0.12 : GATES.has(part.kind) ? GATE_TOP : tokenT(part.kind)),
      });

      const flatLabel = (
        text: string,
        w: number,
        h: number,
        y: number,
        opts: Parameters<typeof labelTexture>[1] = {},
      ) => {
        const plane = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({
            map: labelTexture(text, opts),
            transparent: true,
            depthWrite: false,
          }),
        );
        plane.rotation.x = -Math.PI / 2;
        plane.position.set(cx, y, cz);
        holder.add(plane);
        return plane;
      };

      if (part.kind === "screen" && pcb) {
        const n = 1 << Number(props.res ?? 4);
        const rgb = props.color !== "mono";
        const frame = new THREE.Mesh(extrude(roundedRectShape(W, H, 0.06), 0.05, 0.012), M.ic);
        body.add(frame);
        const data = new Uint8Array(n * n * 4);
        const tex = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.flipY = false;
        const { size: side } = screenArea(W, H);
        const panel = new THREE.Mesh(
          new THREE.PlaneGeometry(side, side),
          new THREE.MeshBasicMaterial({ map: tex, color: 0xcfcfcf }),
        );
        panel.rotation.x = -Math.PI / 2;
        panel.position.set(W / 2, 0.066, H / 2);
        body.add(panel);
        dyn.fbs.push({ panel, tex, data, key: part.id, n, rgb, ver: -1 });
      } else if (pcb) buildPcbPart(part, body, holder, g, W, H, cx, cz, ref, pkgName, flatLabel);
      else {
        const hardwareTop = buildLogicPart(part, body, holder, g, W, H);
        if (hardwareTop !== undefined) dyn.rects.at(-1)!.top = lift + hardwareTop;
      }

      if (!pcb) {
        // lite mode has no shadow map: a soft contact shadow dropped down the screen, like the 2D token
        if (lite) {
          const blob = new THREE.Matrix4().compose(
            new THREE.Vector3(cx + 0.008, 0.0008, cz + 0.019),
            new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2),
            new THREE.Vector3(b.w * S + 0.08, b.h * S + 0.08, 1),
          );
          batches.add(
            "blob",
            () => ({
              geo: new THREE.PlaneGeometry(1, 1),
              mat: new THREE.MeshBasicMaterial({
                map: blobTexture(),
                opacity: 0.44,
                transparent: true,
                depthWrite: false,
                color: 0xffffff,
              }),
              rise: false,
              cast: false,
              receive: false,
              order: 1,
            }),
            cur.pre,
            blob,
            0xffffff,
            0,
            0,
            part.id,
          );
        }
        // the part's name on the floor beside it, placed and styled like the 2D label
        // (a tag carries its name on its own face, like the 2D flag)
        const chip = part.kind === "chip" ? p.circuits[String(part.props.circuit)] : undefined;
        const printedName = chip?.glyph || chip?.name;
        if (!readings.current && part.label && part.label !== printedName && part.kind !== "tag-send" && part.kind !== "tag-recv") {
          const d = floorLabel(part.label, PAL.text, 650);
          const side = labelSide(part);
          const left = side === "left";
          const right = side === "right";
          const bw = b.w * G;
          const bh = b.h * G;
          // Allow short top labels to fill the body width at fit zoom.
          const labelScale = side === "top" ? Math.max(1, Math.min(1.9, (bw + 12) / d.w)) : 1;
          const lx = left ? -6 - d.w / 2 : right ? bw + 6 + d.w / 2 : bw / 2;
          // A label above a part sits behind it in 3D: step back by the part's height so it stays visible.
          const below = part.kind === "mux" && part.rot === 2;
          const gap = 5 + 4.5 * labelScale;
          const ly = left || right ? bh / 2 : below ? bh + gap : -gap - (dyn.rects.at(-1)?.top ?? 0) / PXW * 0.6;
          const lm = new THREE.Mesh(
            decalGeo,
            new THREE.MeshBasicMaterial({ map: d.tex, transparent: true, depthWrite: false }),
          );
          lm.scale.set(d.w * PXW * labelScale, 1, d.h * PXW * labelScale);
          lm.position.set(lx * (S / G), 0.0028, ly * (S / G));
          lm.renderOrder = 3;
          lm.userData.partId = part.id;
          holder.add(lm);
        }
      }

      holder.userData.partId = part.id;
      if (holder.children.length === 1 && body.children.length === 0 && !body.userData.instrumentCandidate) {
        // fully instanced (e.g. gates): nothing left in the scene graph for this part
        root.remove(holder);
        holders.delete(part.id);
      } else {
        holder.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) {
            o.castShadow = !o.userData.noShadow;
            o.receiveShadow = !o.userData.noShadow;
          }
        });
        if (delay > -1e8) dyn.risers.push({ obj: holder, delay });
      }
      // tag everything this part added so it can be removed on its own later
      PART_LISTS.forEach((k, i) => {
        const list = dyn[k] as { pid?: string }[];
        for (let j = lens[i]!; j < list.length; j++) list[j]!.pid = part.id;
      });
      for (let j = pickN; j < dyn.pickables.length; j++) dyn.pickables[j]!.userData.pid = part.id;
      builtParts.set(part.id, {
        part,
        screenLabel: !!(part.label && readings.current),
        chip: part.kind === "chip" ? p.circuits[String(part.props.circuit)] : undefined,
      });
    };

    /** Instancing context for the part being built (logic look). */
    let cur = { id: "", pre: new THREE.Matrix4(), bodyM: new THREE.Matrix4(), delay: 0 };

    /* ---------- Shared case finishes and footprints ---------- */

    const BEVEL = 0.011;
    /** Shared, never disposed per part: one unlit cap and one lit side material per colour. */
    const matCache = new Map<string, THREE.Material>();
    const shared = <T extends THREE.Material>(key: string, make: () => T): T => {
      let m = matCache.get(key) as T | undefined;
      if (!m) {
        m = make();
        m.userData.shared = true;
        matCache.set(key, m);
      }
      return m;
    };
    /** Unlit top cap: the exact 2D fill colour from any angle. */
    const capMat = (hex: string) =>
      shared(`cap${hex}`, () => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55, metalness: 0 }));
    /** Lit sides: the token's darker band, shaded by the sun so the piece reads as an object. */
    const sideMat = (hex: string) =>
      shared(
        `side${hex}`,
        () => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.62, metalness: 0 }),
      );
    /** [top, side] of a gate family: a light tinted top inside a coloured edge. */
    const gateMats = (k: string) => {
      const finish = GATE_FINISH[k] ?? GATE_FINISH.buf!;
      return [capMat(finish.top), sideMat(finish.edge)];
    };
    const decalGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const tokenT = (k: string) =>
      k === "led"
        ? 0.07
        : k === "const"
          ? 0.05
          : k === "switch" || k === "button"
            ? 0.09
            : k === "number"
              ? NUMBER_BODY + 0.01
            : k === "probe"
              ? 0.1
              : 0.1;

    /** Body silhouette in world units (shape y = -z, like gateShape). */
    const silhouette = (
      k: string,
      W: number,
      H: number,
    ): { shape: THREE.Shape; dx: number; dz: number } => {
      const px = S / G;
      if (k === "switch") return { shape: roundedRectShape(W, H, H / 2), dx: 0, dz: 0 };
      if (k === "const")
        return {
          shape: roundedRectShape(W - 2 * px, H - 4 * px, (H - 4 * px) / 2),
          dx: px,
          dz: 2 * px,
        };
      if (k === "led") {
        const sh = new THREE.Shape();
        sh.absarc(W / 2, -H / 2, W / 2 - 0.6 * px, 0, Math.PI * 2, false);
        return { shape: sh, dx: 0, dz: 0 };
      }
      if (k === "mux" || k === "demux") {
        const inset = Math.min(9 * px, H * 0.2);
        const sh = new THREE.Shape();
        if (k === "mux") {
          sh.moveTo(0, 0);
          sh.lineTo(W, -inset);
          sh.lineTo(W, -H + inset);
          sh.lineTo(0, -H);
        } else {
          sh.moveTo(0, -inset);
          sh.lineTo(W, 0);
          sh.lineTo(W, -H);
          sh.lineTo(0, -H + inset);
        }
        sh.closePath();
        return { shape: sh, dx: 0, dz: 0 };
      }
      const r = k === "probe" ? 4 : k === "screen" ? 6 : 5;
      return { shape: roundedRectShape(W, H, r * px), dx: 0, dz: 0 };
    };

    /** Gates are drawn instanced (one call per shape); their top face is the 2D token (off and lit variants). */
    const buildGate = (part: Part, g: ReturnType<typeof partGeom>, W: number, H: number) => {
      const k = part.kind;
      const size = `${k}:${W.toFixed(3)}:${H.toFixed(3)}`;
      const solid = batches.add(`gate:${size}`, () => ({
        geo: gateSolid(k, W, H),
        overview: { geo: gateOverviewSolid(k, W, H), worldSize: Math.max(W, H), minPixels: 36 },
        mat: gateMats(k),
      }), cur.pre, cur.bodyM, 0xffffff, 0, cur.delay, cur.id);
      const d = gateDecal(k, g.w * G, g.h * G, part.rot, Number(propsOf(part).bits ?? 1));
      const post = cur.bodyM.clone().multiply(new THREE.Matrix4().compose(
        new THREE.Vector3(W / 2, GATE_TOP + 0.0015, H / 2),
        new THREE.Quaternion(),
        new THREE.Vector3(d.w * PXW, 1, d.h * PXW),
      ));
      const decal = batches.add(`gdecal:${size}:${part.rot}:${Number(propsOf(part).bits ?? 1)}`, () => ({
        geo: decalGeo.clone(),
        mat: new THREE.MeshBasicMaterial({ map: d.tex, transparent: true, depthWrite: false, toneMapped: false }),
        cast: false,
        receive: false,
        order: 6,
      }), cur.pre, post, 0xffffff, 0, cur.delay, cur.id);
      const junctionHidden = junctionFaces.isVisible(part.id);
      batches.setShown(decal[0], decal[1], !junctionHidden);
      const outPin = g.pins.find((x) => x.dir === "out");
      dyn.gates.push({
        id: part.id,
        net: outPin ? engine.netAt(part.id, outPin.id, "out") : -1,
        hue: new THREE.Color(SYMBOL_HUE[k] ?? PAL.text2),
        refs: [solid],
        nk: outPin ? [part.id, outPin.id, "out"] : undefined,
        decal,
        on: false,
        junctionHidden,
      });
    };

    const buildLogicPart = (
      part: Part,
      body: THREE.Group,
      holder: THREE.Group,
      g: ReturnType<typeof partGeom>,
      W: number,
      H: number,
    ) => {
      const k = part.kind;
      // A requested teaching relay takes precedence over the live pin displays.
      if (part.props.mechanism === "relay" && !Number(part.props.negate ?? 0) && relayGateSupported(k, Number(propsOf(part).bits ?? 1))) {
        const view = createRelayGate3D(k, W, H, g.pins, { cachedGeo, shared,
          label: text => labelTexture(text, { color: MACHINE_FINISH.ceramic, font: "600 56px Inter, sans-serif", w: 256, h: 80 }),
        });
        view.group.traverse(child => { if (child instanceof THREE.Mesh) child.userData.partId = part.id; });
        body.add(view.group); dyn.pickables.push(...view.pickables);
        dyn.relays.push({ pid: part.id, part, view });
        return view.topHeight;
      }
      if ((k === "and" || k === "or" || k === "xor" || k === "nand" || k === "nor" || k === "xnor") && Number(propsOf(part).bits ?? 1) === 1 && !Number(part.props.negate ?? 0)) {
        body.userData.instrumentCandidate = true;
        const before = batches.byPart.get(part.id)?.length ?? 0;
        buildGate(part, g, W, H);
        dyn.instruments.push({ pid: part.id, part, body, w: W, h: H,
          refs: (batches.byPart.get(part.id) ?? []).slice(before),
          create: () => {
            const d = gateDecal(k, g.w * G, g.h * G, part.rot, 1);
            return createLogicMachine3D(W, H, g.pins, { cachedGeo, shared, finish: gateMats(k),
              face: { map: d.tex, w: d.w * PXW, h: d.h * PXW },
              label: (text, color) => labelTexture(text, { color, font: "700 76px Inter, sans-serif", w: 256, h: 128 }),
            }, k, part.rot);
          },
        });
        return GATE_TOP;
      }
      if (GATES.has(k)) {
        buildGate(part, g, W, H);
        return;
      }
      if (k === "led" || k === "switch" || k === "button") {
        const driven = k !== "led" && engine.inputIsDriven(part.id);
        const view = createIOHardware3D({ kind: k, w: W, h: H, color: String(propsOf(part).color ?? PAL.bulbOn), driven, rot: part.rot }, {
          cachedGeo,
          shared,
          label: (text, color) => labelTexture(text, { color, font: "700 90px JetBrains Mono, monospace", w: 128, h: 128 }),
        });
        view.group.userData.partId = part.id;
        body.add(view.group);
        dyn.pickables.push(...view.pickables);
        const pin = k === "led" ? "i" : "o", direction = k === "led" ? "in" : "out";
        dyn.hardware.push({ id: part.id, kind: k, driven, view, net: engine.netAt(part.id, pin, direction), nk: [part.id, pin, direction] });
        view.update(engine.value(engine.netAt(part.id, pin, direction), 1));
        return view.topHeight;
      }
      if (k === "number" && !engine.inputIsDriven(part.id)) {
        const view = createNumberInput3D(W, H, {
          cachedGeo,
          shared,
          label: (text, color) => labelTexture(text, { color, font: "700 84px Inter, sans-serif", w: 128, h: 128 }),
        });
        view.group.traverse((child) => { if (child instanceof THREE.Mesh) child.userData.partId = part.id; });
        body.add(view.group);
        dyn.pickables.push(...view.pickables);
        const bits = Number(propsOf(part).bits ?? 4);
        dyn.screens.push({ mat: view.display, net: engine.netAt(part.id, "o", "out"), nk: [part.id, "o", "out"], width: bits, fmt: bits > 4 ? "hex" : "dec", kind: "number", color: bits > 1 ? PAL.bus : PAL.text });
        numberDevices.set(part.id, view);
        return view.topHeight;
      }
      void holder;
      const chipC =
        k === "chip" ? live.current.project.circuits[String(part.props.circuit)] : undefined;
      const flatOnly = k === "split" || k === "merge";
      const T = flatOnly ? 0 : tokenThickness(k);
      if (flatOnly) {
        const housing = breakoutHousing(W, H, S, g.pins.filter(pin => /^b\d+$/.test(pin.id)).length,
          capMat(MACHINE_FINISH.ceramic), sideMat(MACHINE_FINISH.base));
        housing.traverse(child => {
          if (child instanceof THREE.Mesh) { child.userData.partId = part.id; dyn.pickables.push(child); }
        });
        body.add(housing);
        const view = breakoutChannels(W, S, g.pins.filter(pin => /^b\d+$/.test(pin.id)).length, k === "merge");
        body.add(view.group);
        dyn.breakouts.push({ pid: part.id, part, holder: body, view });
      }
      if (!flatOnly) {
        // White blocks like the 2D board; the chips you make are black IC packages.
        const pkg = isPackage(k) && !workshop;
        const top = pkg ? MACHINE_FINISH.packageTop : MACHINE_FINISH.ceramic;
        const side = pkg ? MACHINE_FINISH.package : MACHINE_FINISH.base;
        const { shape, dx, dz } = silhouette(k, W, H);
        const geo = cachedGeo(`tok:${k}:${W.toFixed(3)}:${H.toFixed(3)}:${T}`, () =>
          extrude(shape, T, BEVEL).translate(dx, 0, dz),
        );
        const mesh = new THREE.Mesh(geo, [capMat(top), sideMat(side)]);
        mesh.userData.partId = part.id;
        body.add(mesh);
        dyn.pickables.push(mesh);
      }
      // the top face: the 2D token drawn into a texture, refreshed when its state changes
      const mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
      const plane = new THREE.Mesh(decalGeo, mat);
      plane.position.set(W / 2, flatOnly ? BREAKOUT_TOP + .0015 : T + BEVEL + 0.0015, H / 2);
      plane.renderOrder = 6;
      plane.visible = false;
      body.add(plane);
      const pins = g.pins.map((x) => ({
        id: x.id,
        dir: x.dir,
        w: x.width,
        net: engine.netAt(part.id, x.id, x.dir),
      }));
      const probe: TopInput = { part, props: propsOf(part), w: g.w, h: g.h, pins: g.pins, sig: {}, inputDriven: engine.inputIsDriven(part.id) };
      const shown = pins.filter((x) => sigShown(probe, x.id));
      dyn.decals.push({
        part,
        geom: g,
        mat,
        plane,
        pins,
        shown,
        chip: chipC ? { name: chipC.name, color: chipC.color, glyph: chipC.glyph, face: chipC.face, symbol: chipC.design?.symbol, machineRole: chipC.machineRole,
          cost: platformCostText(editor.get().locale, circuitGates(chipC, live.current.project), circuitTiming(chipC, live.current.project).slowestPs, partArea(part, live.current.project)) } : undefined,
        key: "\u0000",
      });
      if (k === "screen") {
        const props = propsOf(part);
        const n = 1 << Number(props.res ?? 4);
        const rgb = props.color !== "mono";
        const data = new Uint8Array(n * n * 4);
        const tex = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.flipY = false;
        const { size: area } = screenArea(W, H);
        const panel = new THREE.Mesh(
          new THREE.PlaneGeometry(area, area).rotateX(-Math.PI / 2),
          new THREE.MeshBasicMaterial({ map: tex }),
        );
        panel.position.set(W / 2, T + BEVEL + 0.003, H / 2);
        panel.renderOrder = 7;
        body.add(panel);
        dyn.fbs.push({ panel, tex, data, key: part.id, n, rgb, ver: -1 });
      }
    };
    const tokenThickness = tokenT;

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
      flatLabel: (
        text: string,
        w: number,
        h: number,
        y: number,
        opts?: Parameters<typeof labelTexture>[1],
      ) => THREE.Mesh,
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
        const mat = new THREE.MeshPhysicalMaterial({
          color: color.clone().multiplyScalar(0.55),
          emissive: color,
          emissiveIntensity: 0,
          roughness: 0.08,
          transmission: 0.55,
          thickness: 0.2,
          transparent: true,
          opacity: 0.92,
        });
        const r = W * 0.36;
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, 0.1, 32), mat);
        cyl.position.set(W / 2, 0.06, H / 2);
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
          mat,
        );
        dome.position.set(W / 2, 0.11, H / 2);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.15, r * 1.15, 0.012, 32), mat);
        rim.position.set(W / 2, 0.012, H / 2);
        body.add(cyl, dome, rim);
        const light = new THREE.PointLight(color, 0, 0.9, 2);
        light.position.set(W / 2, 0.2, H / 2);
        body.add(light);
        dyn.leds.push({ mat, net: net("i", "in"), nk: [part.id, "i", "in"], color, light });
        return;
      }
      if (k === "switch" || k === "button" || k === "number") {
        const base = new THREE.Mesh(new THREE.BoxGeometry(W * 0.8, 0.07, H * 0.85), M.tact);
        base.position.set(W / 2, 0.035, H / 2);
        body.add(base);
        dyn.pickables.push(base);
        if (k === "switch") {
          const slot = new THREE.Mesh(
            new THREE.BoxGeometry(W * 0.5, 0.004, H * 0.3),
            new THREE.MeshStandardMaterial({ color: 0x050505 }),
          );
          slot.position.set(W / 2, 0.072, H / 2);
          const pivot = new THREE.Group();
          pivot.position.set(W / 2, 0.07, H / 2);
          const lever = new THREE.Mesh(
            new THREE.BoxGeometry(0.05, 0.06, 0.06),
            new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.4 }),
          );
          lever.position.y = 0.025;
          pivot.add(lever);
          body.add(slot, pivot);
          dyn.levers.push({ obj: pivot, key: part.id, kind: "slide" });
          dyn.pickables.push(lever);
        } else if (k === "button") {
          const cap = new THREE.Mesh(
            new THREE.CylinderGeometry(H * 0.28, H * 0.28, 0.05, 24),
            new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 }),
          );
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
          dyn.screens.push({
            mat: dip,
            net: net("o", "out"),
            nk: [part.id, "o", "out"],
            width: bits,
            fmt: "dipswitch",
            kind: k,
            color: "#ffffff",
          });
          dyn.pickables.push(s);
          s.userData.partId = part.id;
        }
        base.userData.partId = part.id;
        return;
      }
      if (k === "clock") {
        const can = new THREE.Mesh(
          extrude(roundedRectShape(W * 0.8, H * 0.7, 0.05), 0.07, 0.01),
          M.can,
        );
        can.position.set(W * 0.1, 0, H * 0.15);
        body.add(can);
        const mat = new THREE.MeshStandardMaterial({
          color: 0x111111,
          emissive: 0x34f5a0,
          emissiveIntensity: 0,
        });
        const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 12), mat);
        dot.position.set(W * 0.82, 0.08, H * 0.3);
        body.add(dot);
        dyn.clocks.push({ mat, net: net("o", "out"), nk: [part.id, "o", "out"] });
        flatLabel("1.000MHz", W * 0.7, W * 0.17, 0.083, {
          color: "#30343c",
          font: "700 48px JetBrains Mono, monospace",
        });
        return;
      }
      if (k === "probe" || k === "hex" || k === "seg7") {
        const pcbMod = new THREE.Mesh(
          new THREE.BoxGeometry(W * 0.95, 0.03, H * 0.95),
          new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.5 }),
        );
        pcbMod.position.set(W / 2, 0.06, H / 2);
        body.add(pcbMod);
        const color =
          k === "probe" ? "#7dffc4" : String(props.color ?? (k === "hex" ? "#ffb547" : "#ff5a5f"));
        const screen = new THREE.MeshBasicMaterial({ map: labelTexture("", {}) });
        const s = new THREE.Mesh(
          new THREE.PlaneGeometry(W * 0.8, H * (k === "probe" ? 0.65 : 0.85)),
          screen,
        );
        s.rotation.x = -Math.PI / 2;
        s.position.set(cx, 0.077, cz);
        holder.add(s);
        if (k === "seg7")
          dyn.screens.push({
            mat: screen,
            net: -1,
            width: 7,
            fmt: "seg7:" + part.id,
            kind: k,
            color,
          });
        else
          dyn.screens.push({
            mat: screen,
            net: net("i", "in"),
            nk: [part.id, "i", "in"],
            width: k === "hex" ? 4 : Number(props.bits ?? 4),
            fmt: k === "hex" ? "hexdigit" : String(props.format ?? "dec"),
            kind: k,
            color,
          });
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
        const res = new THREE.Mesh(
          new THREE.CapsuleGeometry(Math.min(W, H) * 0.12, Math.max(W, H) * 0.35, 6, 12),
          new THREE.MeshStandardMaterial({ color: 0xc9b38a, roughness: 0.6 }),
        );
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
        const pkg = new THREE.Mesh(
          extrude(roundedRectShape(side, side, 0.015), 0.035, 0.004),
          M.ic,
        );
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
        const dot = new THREE.Mesh(
          new THREE.CircleGeometry(0.012, 16),
          new THREE.MeshBasicMaterial({ color: 0x3a3c44 }),
        );
        dot.rotation.x = -Math.PI / 2;
        dot.position.set(W / 2 - side / 2 + 0.04, 0.05, H / 2 - side / 2 + 0.04);
        body.add(dot);
        flatLabel(pkgName.toUpperCase(), side * 0.85, side * 0.3, 0.051, {
          color: "#8a8f9c",
          font: "700 52px JetBrains Mono, monospace",
        });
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
      const notch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.01, 16, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0x08090b }),
      );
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
      const lbl = flatLabel(pkgName, len * 0.8, bodyW * 0.5, 0.078, {
        color: "#9aa0ad",
        font: "700 54px JetBrains Mono, monospace",
      });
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
    const HEX = [
      0x7e, 0x30, 0x6d, 0x79, 0x33, 0x5b, 0x5f, 0x70, 0x7f, 0x7b, 0x77, 0x1f, 0x4e, 0x3d, 0x4f,
      0x47,
    ];
    const screenKeys = new WeakMap<THREE.Material, string>();

    const BELT_SEL = new THREE.Color(PAL.accent2);
    const WIRE = {
      low: new THREE.Color(MACHINE_SIGNAL.low),
      high: new THREE.Color(MACHINE_SIGNAL.high),
      bus: new THREE.Color(MACHINE_SIGNAL.bus),
      x: new THREE.Color(MACHINE_SIGNAL.x),
      none: new THREE.Color(PAL.none),
    };
    const PIN_IDLE = new THREE.Color(PAL.pinIn);
    const cableShade = new THREE.Color("#101e39");
    const quietWire = new THREE.Color(STAGE.name === "dark" ? "#555e73" : "#d7ddea");
    let decalCursor = 0;
    let packageOverview = true;
    const refreshInstanced = () => {
      const tracedNet = hoverWire ? wireEntries.get(hoverWire)?.net ?? -1 : -1;
      const focus = pathWires.current;
      for (const bt of dyn.belts) {
        const { v, u } = engine.value(bt.net, bt.width);
        const st =
          bt.net < 0
            ? "none"
            : u === mask(bt.width)
              ? "x"
              : bt.width > 1
                ? "bus"
                : !u && v === 1
                  ? "high"
                  : "low";
        const picked = selSet.has(bt.id);
        const traced = tracedNet >= 0 && bt.net === tracedNet && !picked;
        const quiet = focus && !focus.has(bt.id) && !picked && !traced;
        const tag = (quiet ? "quiet" : traced ? "trace" : "") + (picked ? "sel" : st) + (bt.strands ? `${v}.${u}` : "");
        if (tag === bt.last) continue;
        bt.last = tag;
        if (bt.strands)
          bt.strands.forEach((refs, bit) => {
            const strand = (u >>> bit) & 1 ? WIRE.x : (v >>> bit) & 1 ? WIRE.high : WIRE.low;
            for (const [b, i] of refs) beltBatches.setColor(b, i, quiet ? quietWire : strand);
          });
        const col = quiet ? quietWire : picked ? BELT_SEL : WIRE[st];
        // Keep the workshop’s narrower belts and the heavier title-screen traces.
        const w = workshop
          ? conductorWidth((bt.fixedW ?? (bt.width > 1 ? 3 : st === "high" ? 2.4 : 1.3)) + (picked ? 0.9 : 0), PXW, bt.width)
          : ((bt.fixedW ?? cableStroke(bt.width)) * (quiet ? .62 : 1) + (picked ? 0.9 : traced ? .7 : 0)) * (interactive ? 1 : 1.3);
        const resize = w !== bt.lastW;
        if (resize) wireGeometryRevision++;
        bt.lastW = w;
        if (bt.shapes) {
          for (const sh of bt.shapes) {
            if (sh.contactWidth) {
              const [batch, index] = sh.ref;
              // Project an accent wash beneath the complete net. The insulation
              // above it retains its live signal colour, even at a fan-out.
              beltBatches.setColor(batch, index, traced ? BELT_SEL : cableShade);
              const footprint = batch.items[index]!.post;
              const scale = Math.hypot(footprint.elements[8]!, footprint.elements[10]!);
              const target = sh.contactWidth * (quiet ? .4 : traced ? 1.9 : 1);
              if (Math.abs(scale - target) > .0001) beltBatches.setPost(batch, index,
                footprint.clone().scale(_sc.set(1, 1, target / scale)));
              continue;
            }
            beltBatches.setColor(sh.ref[0], sh.ref[1], col);
            if (resize && sh.make) beltBatches.setPost(sh.ref[0], sh.ref[1], sh.make(w));
          }
        } else {
          for (const [b, i] of bt.refs) beltBatches.setColor(b, i, col);
        }
        if (resize && bt.sleeves) for (const sh of bt.sleeves) if (sh.make) beltBatches.setPost(sh.ref[0], sh.ref[1], sh.make(w));
      }
      for (const pd of dyn.pinDots) {
        if (!pd.ref) continue;
        let st: keyof typeof WIRE | "idle" = "idle";
        if (pd.net >= 0) {
          const { v, u } = engine.value(pd.net, pd.w);
          st = u === mask(pd.w) ? "x" : pd.w > 1 ? "bus" : !u && v === 1 ? "high" : "low";
        }
        if (st === pd.last) continue;
        pd.last = st;
        beltBatches.setColor(pd.ref[0], pd.ref[1], st === "idle" ? PIN_IDLE : WIRE[st]);
      }
      // redraw at most a few top faces per frame; the rest catch up on the next ones
      let budget = 12;
      const nd = dyn.decals.length;
      for (let n = 0; n < nd; n++) {
        const d = dyn.decals[(decalCursor + n) % nd]!;
        if (budget <= 0) {
          decalCursor = (decalCursor + n) % nd;
          dirty = true;
          break;
        }
        // a cheap key from just what this top face shows; build the full input only when it changed
        const k = d.part.kind;
        const inp =
          k === "switch" || k === "button" || k === "number"
            ? engine.getInput(d.part.id)
            : undefined;
        const inputDriven = engine.inputIsDriven(d.part.id);
        let dynKey = inputDriven ? "driven" : String(inp ?? "");
        for (const pn of d.shown) {
          if (pn.net < 0) continue;
          const { v, u } = engine.value(pn.net, pn.w);
          dynKey += `|${v}.${u}`;
        }
        const overview = packageOverview && !!d.chip && !workshop && d.part.rot === 0 && d.geom.w * G >= 64 && d.geom.h * G >= 40;
        if (overview) dynKey += "|overview";
        if (dynKey === d.key) continue;
        d.key = dynKey;
        budget--;
        const g = d.geom;
        const sig: Record<string, { v: number; u: number; w: number }> = {};
        for (const pn of d.shown)
          if (pn.net >= 0) sig[pn.id] = { ...engine.value(pn.net, pn.w), w: pn.w };
        const input: TopInput = {
          part: d.part,
          props: propsOf(d.part),
          w: g.w,
          h: g.h,
          pins: g.pins,
          sig,
          input: inp,
          inputDriven,
          chip: overview && d.chip ? { ...d.chip, overview } : d.chip,
          factory: workshop,
        };
        const dec = partDecal(input);
        d.mat.map = dec.tex;
        d.mat.needsUpdate = true;
        d.plane.scale.set(dec.w * (S / G), 1, dec.h * (S / G));
        d.plane.visible = true;
        if(overview && d.chip?.symbol && !d.die && d.plane.parent) {
          const lid=raisedDie(d.part.props.circuit,d.chip.symbol,g.w*G,g.h*G,PXW,dec,d.mat);
          if(lid){
            lid.position.y=d.plane.position.y;
            d.plane.parent.add(lid);
            d.die=lid;
          }
        }
        if(d.die)d.die.visible=overview;
      }
    };
    let dirty = false;
    let drawRequested = true;
    // Native wheel/gesture handlers may update OrbitControls before our idle loop runs.
    // Its change event must wake rendering even when the next controls.update() returns false.
    const requestCameraDraw = () => { drawRequested = true; };
    controls.addEventListener("change", requestCameraDraw);
    const markDirty = () => {
      dirty = true;
      drawRequested = true;
    };
    // Read overlay geometry only when controls change; camera frames reuse the cache.
    let signalOcclusions: ReturnType<typeof canvasOcclusions> = [];
    let signalOcclusionsDirty = true;
    const stopSignalControlObservation = observeCanvasControls(el, () => {
      signalOcclusionsDirty = true;
      drawRequested = true;
    });
    const syncSignalAnnotations = () => {
      if (!signalEnabled || currentMode === "pcb") {
        signalLabels.sync([]);
        junctionFaces.sync([], "");
        signalParts = signalTracks = null;
        return;
      }
      const { project: p, circuitId: id } = live.current;
      const selected = editor.get().selection;
      signalParts = focusedSignalParts(p, id, selected, signalDetail);
      const circuit = p.circuits[id];
      const focusedWires = circuit ? focusedSignalWires(circuit, selected, signalParts) : new Set<string>();
      signalTracks = focusedWires === null ? null : new Set(trackWire.flatMap((wireId, index) => focusedWires.has(wireId) ? [index] : []));
      const bounds = new Map(dyn.rects.map((rect) => [rect.id, rect]));
      const heightOf = (part: string) => bounds.get(part)?.top ?? 0.2;
      let visiblePart: ((part: Part) => boolean) | undefined;
      if (signalDetail === "all") {
        camera.updateMatrixWorld();
        signalViewMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        if (!observedSignalView.equals(signalViewMatrix)) observedSignalView.copy(signalViewMatrix);
        signalFrustum.setFromProjectionMatrix(signalViewMatrix);
        visiblePart = (part) => {
          const rect = bounds.get(part.id);
          if (!rect) return false;
          signalPartBox.min.set(rect.x0 * S, boardTop, rect.y0 * S);
          signalPartBox.max.set(rect.x1 * S, boardTop + rect.top + 0.03, rect.y1 * S);
          return signalFrustum.intersectsBox(signalPartBox);
        };
      }
      const locale = editor.get().locale;
      junctionFaces.sync([], "");
      signalLabels.sync(
        observedSignalAnnotations(p, id, engine, selected, heightOf, {
          detail: signalDetail, visiblePart, explainedParts: live.current.explainedParts,
          fanout: (count) => translate(locale, "signal.fanout", { n: count }),
          portHeight: (x, y) => workshop ? roofHeight(hubLay, x, y) : 0,
          partName: (part) =>
            part.label ?? partLabel(locale, part.kind, LIBRARY[part.kind]?.name ?? part.kind),
          clocked: translate(locale, "signal.clocked"),
        }),
        {
          label: translate(locale, "signal.values"),
          description: `${translate(locale, "signal.legend")} ${translate(locale, "signal.illustration")}`,
        },
      );
    };
    const refresh = () => {
      drawRequested = true;
      dirty = false;
      const pcb = currentMode === "pcb";
      refreshInstanced();
      for (const relay of dyn.relays) {
        const outputPin = partGeom(relay.part, live.current.project).pins.find(pin => pin.dir === "out")!;
        relay.view.update(relay.view.inputPins.map(pin => engine.value(engine.netAt(relay.pid, pin.id, "in"), 1)),
          engine.value(engine.netAt(relay.pid, outputPin.id, "out"), 1), !reducedMotion);
      }
      for (const entry of dyn.breakouts) entry.view.update(entry.view.paths.map((_, bit) =>
        engine.value(engine.netAt(entry.part.id, `b${bit}`, entry.part.kind === "split" ? "out" : "in"), 1)));
      syncSignalAnnotations();
      if (
        flowSim &&
        signalMotionAllowed(workshop || signalEnabled, reducedMotion, document.hidden)
      ) {
        flowSim.observe(
          (n, w) => engine.value(n, w),
          packetTime(performance.now()),
          (ti) => {
            const lane = trackLane[ti];
            if (lane !== undefined && lane !== null) hub3d?.emit(lane);
          },
        );
        if (!workshop && !teachingActive) flowSim.clear();
      }
      updateTip();
      for (const w of dyn.wires) {
        const { v, u } = engine.value(w.net, w.width);
        const high = w.width === 1 && !u && v === 1;
        const mat = pcb
          ? high
            ? M.copperHigh
            : M.copper
          : w.net < 0
            ? M.none
            : u === mask(w.width)
              ? M.x
              : w.width > 1
                ? M.bus
                : high
                  ? M.high
                  : M.low;
        const group = (w.mesh.userData as { group?: THREE.Group }).group;
        if (group)
          group.children.forEach(
            (c, i) => i < w.pts.length - 1 && ((c as THREE.Mesh).material = mat),
          );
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
      for (const hardware of dyn.hardware) {
        // A bare bulb rests unlit. A wire fed by a floating parent carries X.
        const bare = hardware.kind === "led" && hardware.net < 0 && !engine.inputConnected(hardware.id, "i");
        hardware.view.update(bare ? undefined : engine.value(hardware.net, 1), !reducedMotion);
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
        const st = engine.nodeAt(f.key)?.state;
        const fb = st?.fb as Uint8Array | undefined;
        const ver = (st?.ver as number | undefined) ?? 0;
        if (!fb || (ver === f.ver && f.ver !== -1 && ver !== 0)) continue;
        f.ver = ver;
        for (let i = 0; i < f.n * f.n; i++) {
          const c = fb[i] ?? 0;
          const col = f.rgb ? RGB3[c & 7]! : c ? [52, 245, 160] : [6, 7, 10];
          const offset = framebufferTexelOffset(i % f.n, Math.floor(i / f.n), f.n);
          f.data[offset] = col[0]!;
          f.data[offset + 1] = col[1]!;
          f.data[offset + 2] = col[2]!;
          f.data[offset + 3] = 255;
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
          const { v, u } =
            s.kind === "number"
              ? { v: engine.value(s.net, s.width).v, u: 0 }
              : engine.value(s.net, s.width);
          const text = formatValue(v, u, s.width, s.fmt);
          key = text;
          if (screenKeys.get(s.mat) === key) continue;
          tex = labelTexture(text, {
            color: u ? PAL.x : s.color,
            bg: s.kind === "inline" || s.kind === "number" ? undefined : PAL.lcdBg,
            font: "700 90px JetBrains Mono, monospace",
          });
        }
        screenKeys.set(s.mat, key);
        s.mat.map = tex;
        s.mat.needsUpdate = true;
      }
    };

    /* ---------- Camera ---------- */

    const poseFor = (m: Mode3D) => {
      const r = radius / zoom;
      // 2.5D is a drawing with height: no perspective, no turn. Rows stay level, columns stay upright and
      // every name reads left to right; only the front faces show that the parts are solid.
      if (m === "iso")
        return {
          dir: (workshop ? new THREE.Vector3(0.3, 1.5, 1) : new THREE.Vector3(0, 1.25, 1)).normalize(),
          dist: r * 3,
          fov: 0,
        };
      if (m === "pcb")
        return { dir: new THREE.Vector3(0.18, 1.6, 1.0).normalize(), dist: r * 3.1, fov: 32 };
      // A portrait phone looks down more steeply: a wide board then fills more of the tall screen and
      // its mono print stays legible, instead of a thin strip in a sea of desk.
      const portrait = el.clientWidth < el.clientHeight * 0.8;
      return {
        dir: (workshop
          ? new THREE.Vector3(-0.4, 1.25, 1.1)
          : new THREE.Vector3(0, portrait ? 2.7 : 1.15, 1)
        ).normalize(),
        dist: r * 2.6,
        fov: workshop ? 38 : 22,
      };
    };

    let anim: {
      t0: number;
      dur: number;
      from: THREE.Vector3;
      to: THREE.Vector3;
      tFrom: THREE.Vector3;
      tTo: THREE.Vector3;
      zFrom: number;
      zTo: number;
    } | null = null;

    const setOrthoFrustum = () => {
      const a = el.clientWidth / Math.max(1, el.clientHeight);
      const h = radius * 0.72;
      ortho.left = -h * a;
      ortho.right = h * a;
      ortho.top = h;
      ortho.bottom = -h;
      ortho.updateProjectionMatrix();
    };

    /** Sun + shadow frustum cover the content (and follow it as the factory grows). */
    const fitShadow = () => {
      const f = floorRect;
      const fx = ((f.x0 + f.x1) / 2) * S;
      const fz = ((f.y0 + f.y1) / 2) * S;
      const r = Math.max(
        radius,
        // The floor reaches FLOOR_PAD past the content; spending shadow pixels there blurs the real ones.
        Math.min((Math.max(f.x1 - f.x0, f.y1 - f.y0) * 0.5 - (workshop ? 0 : FLOOR_PAD - 6)) * S, radius * 2.2),
      );
      const target =
        currentMode === "pcb" || !(f.x1 > f.x0) ? center : new THREE.Vector3(fx, 0, fz);
      // light from the top of the screen (north), like the 2D tokens: shadows and dark side bands fall down-screen
      sun.position.copy(target).add(workshop ? new THREE.Vector3(-r * 0.25, r * 2.6, -r * 1.0) : new THREE.Vector3(-r * 1.1, r * 2.2, -r * 0.45));
      sun.target.position.copy(target);
      rim.position.copy(target).add(workshop ? new THREE.Vector3(r * 1.4, r * 0.9, -r * 1.6) : new THREE.Vector3(r * 1.4, r * 1.2, r * 1.2));
      rim.target.position.copy(target);
      const sc = sun.shadow.camera as THREE.OrthographicCamera;
      sc.left = -r * 1.6;
      sc.right = r * 1.6;
      sc.top = r * 1.6;
      sc.bottom = -r * 1.6;
      sc.near = 0.1;
      sc.far = r * 8;
      sc.updateProjectionMatrix();
      // big factories need a sharper shadow map
      const want = workshop && r > 4 ? 4096 : 2048;
      if (sun.shadow.mapSize.x !== want) {
        sun.shadow.mapSize.set(want, want);
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
      }
    };

    /**
     * How a mode change moves the camera:
     * - "frame": fly in from above and frame the whole circuit (first open, another circuit);
     * - "keep": same spot and scale, only the angle changes (2.5D ↔ 3D);
     * - "from2d": start exactly where the 2D canvas was looking, top-down, then tilt up.
     */
    type How = "frame" | "keep" | "from2d" | "none" | "dive-in" | "dive-out";
    /** Background, fog and lights for a mode in the current theme (cheap: no rebuild). */
    const applyStage = (m: Mode3D) => {
      const daylight = m !== "pcb";
      const bg = m === "pcb" ? 0x0b0d12 : new THREE.Color(workshop ? PAL.floorGap : PAL.desk).getHex();
      scene.background = new THREE.Color(bg);
      scene.fog = m === "pcb" ? null : new THREE.Fog(bg, radius * 7, radius * 18);
      hemi.intensity = daylight ? STAGE.hemi : 0.65;
      hemi.color.set(daylight ? STAGE.hemiSky : 0xc6dce9);
      hemi.groundColor.set(daylight ? STAGE.hemiGround : 0x263039);
      sun.color.set(daylight ? STAGE.sunColor : 0xfff6ea);
      sun.intensity = daylight ? STAGE.sun : 2.4;
      rim.color.set(daylight ? STAGE.rimColor : 0xeef3ff);
      rim.intensity = daylight ? STAGE.rim : 1.1;
      scene.environmentIntensity = daylight ? STAGE.environment : 0.65;
    };
    // An automatic 3D fit must not overwrite the user's 2D framing on a round trip.
    let returnCamera: Camera | undefined;
    const forgetFraming = () => { returnCamera = undefined; };
    controls.addEventListener("start", forgetFraming);
    const setMode = (m: Mode3D, animate: boolean, how: How = animate ? "frame" : "none", focus?: string) => {
      chipTaps.cancel();
      const before = how === "keep" ? currentPose() : null;
      if (how !== "keep") forgetFraming();
      if (how === "from2d") returnCamera = editor.get().camera;
      cancelCameraFlight();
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
      const start = animate
        ? target.clone().add(new THREE.Vector3(0, pose.dist * 1.05, 0.0001))
        : end.clone();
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
      fitShadow();
      // the board's own colours in daylight; only the dark PCB keeps its film look
      const daylight = m !== "pcb";
      renderer.toneMapping = daylight ? THREE.NeutralToneMapping : THREE.ACESFilmicToneMapping;
      grade.uniforms.uAmount!.value = m === "pcb" ? 1 : 0;
      grade.uniforms.uVig!.value = m === "pcb" ? 0.45 : 0;
      setVignette(false);
      bloom.strength = m === "pcb" ? 0.3 : 0;
      applyStage(m);
      anim = animate
        ? {
            t0: performance.now(),
            dur: 1100,
            from: start,
            to: end,
            tFrom: target,
            tTo: target,
            zFrom: 1,
            zTo: 1,
          }
        : null;
      poseAnim = null;
      controls.minZoom = orthoBase() / (radius * 12);
      controls.maxZoom = orthoBase() / 0.2;
      if (before) {
        anim = null;
        startPose(before, modePose(m, before), 360);
      } else if (how === "from2d") {
        anim = null;
        const top = topPoseFrom2D();
        // When the 2D board showed the whole circuit, land on the same framing as Fit: tilting keeps
        // the scale, which pushed tall boards under the dock and wide ones off the side.
        const fit = isFirstPixelProject(live.current.project) ? null : fittedPose(m);
        // The perspective tilt and the camera dock leave less room than the flat board, so "showed the
        // whole circuit" is measured on the 2D view itself, not only by comparing scales.
        startPose(top, fit && (top.vh >= fit.vh * 0.85 || showed2DWhole()) ? fit : modePose(m, top), 480, undefined, "enter");
      } else if (how === "frame" && animate && interactive) {
        // First open: fly in from above onto exactly what Fit shows, clear of the order card and dock.
        const fit = fittedPose(m);
        if (fit) {
          anim = null;
          const above: Pose = { target: fit.target.clone(), dir: new THREE.Vector3(0, 1, 0.02).normalize(), vh: fit.vh * 1.05, fov: fit.fov };
          startPose(above, fit, 1100);
        }
      } else if (how === "dive-in" || how === "dive-out") {
        // Opening a chip: the camera arrives inside, close to the middle, and pulls back until the
        // whole inner circuit (running live for this exact instance) fits. Backing out starts on
        // the chip you were inside and pulls back to the whole circuit.
        anim = null;
        const points = cameraPoints();
        if (points.length) {
          const seed: Pose = { target: center.clone(), dir: poseFor(m).dir.clone(), vh: radius, fov: pose.fov };
          const end = frameCameraPose(seed, points, el.clientWidth, el.clientHeight, cameraRegion());
          const chip = how === "dive-out" && focus ? dyn.rects.find((rect) => rect.id === focus) : undefined;
          const start: Pose = chip
            ? { target: new THREE.Vector3(((chip.x0 + chip.x1) / 2) * S, 0, ((chip.y0 + chip.y1) / 2) * S), dir: end.dir.clone(), vh: Math.max(chip.x1 - chip.x0, chip.y1 - chip.y0) * S * 1.4, fov: end.fov }
            : { ...end, target: end.target.clone(), dir: end.dir.clone(), vh: end.vh * 0.22 };
          startPose(start, end, 720);
        }
      }
      // the schematic is calm (DESIGN.md): wires show state by colour, no particles
      flow.visible = false;
      bitPackets.visible = busPackets.visible = workshop && !signalEnabled && !reducedMotion;
      popMesh.visible = workshop && !reducedMotion;
      // build modes: left-drag pans the floor, right-drag orbits; the board stays a showcase
      const build = interactive && m !== "pcb";
      controls.mouseButtons = build ? { ...BUILD_MOUSE } : { ...VIEW_MOUSE };
      controls.touches = build
        ? { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE }
        : { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
      controls.zoomToCursor = interactive;
      fx.setGhost(build && placing ? ghostSpec(placing) : null);
      if (!build) {
        fx.setRings([]);
        fx.setFrames([]);
      } else syncFrames();
      syncHint();
      markDirty();
    };

    /** The pose Fit would choose for a mode's angle: every part, wire and note inside the free area. */
    const fittedPose = (m: Mode3D): Pose | null => {
      const points = cameraPoints();
      if (!points.length || el.clientWidth < 1 || el.clientHeight < 1) return null;
      const p = poseFor(m);
      return frameCameraPose({ target: center.clone(), dir: p.dir.clone(), vh: radius, fov: p.fov }, points, el.clientWidth, el.clientHeight, cameraRegion());
    };
    /** Smoothly fly the camera to look at a point from the current direction. */
    const flyTo = (target: THREE.Vector3, size: number) => {
      const dir = camera.position.clone().sub(controls.target);
      const curDist = dir.length();
      dir.normalize();
      const isOrtho = camera === ortho;
      const dist = isOrtho ? curDist : Math.max(0.45, size * 3.4 + 0.35);
      const zTo = isOrtho ? Math.min(14, Math.max(1, (radius * 1.44) / (size * 3.2 + 0.5))) : 1;
      anim = {
        t0: performance.now(),
        dur: 750,
        from: camera.position.clone(),
        to: target.clone().add(dir.multiplyScalar(dist)),
        tFrom: controls.target.clone(),
        tTo: target.clone(),
        zFrom: isOrtho ? ortho.zoom : 1,
        zTo,
      };
    };
    const focusPart = (id: string) => {
      const r = dyn.rects.find((x) => x.id === id);
      if (!r) return;
      flyTo(
        new THREE.Vector3(((r.x0 + r.x1) / 2) * S, 0.06, ((r.y0 + r.y1) / 2) * S),
        Math.max(r.x1 - r.x0, r.y1 - r.y0) * S,
      );
    };
    const reframe = () => cameraAction("fit");
    /** Double-clicking a chip in 3D dives into it: a short flight onto its lid, then the inside opens. */
    const diveInto = (id: string, open: () => void) => {
      const r = dyn.rects.find((x) => x.id === id);
      if (!r || reducedMotion || !interactive) { open(); return; }
      const from = currentPose();
      const size = Math.max(r.x1 - r.x0, r.y1 - r.y0) * S;
      const to: Pose = { target: new THREE.Vector3(((r.x0 + r.x1) / 2) * S, r.top, ((r.y0 + r.y1) / 2) * S), dir: from.dir.clone(), vh: size * 1.1, fov: from.fov };
      startPose(from, to, 360, open);
      markDirty();
    };

    /* ---------- Camera poses: switching views is only a camera move ---------- */

    interface Pose {
      target: THREE.Vector3;
      /** Unit vector from the target to the camera. */
      dir: THREE.Vector3;
      /** World height visible at the target. */
      vh: number;
      /** Vertical field of view in degrees; 0 = orthographic. */
      fov: number;
    }
    /** "Top-down" leans 8.6° toward the viewer: a 20 px tall piece shows the same 3 px side band as a 2D token. */
    const TOP_TILT = THREE.MathUtils.degToRad(8.6);
    const TOP_DIR = new THREE.Vector3(0, Math.cos(TOP_TILT), Math.sin(TOP_TILT));
    const ISO_DIR = new THREE.Vector3(-0.75, 1.15, 1).normalize();
    /** A perspective camera this narrow is indistinguishable from the 2D canvas (dolly-zoom start). */
    const NEAR_ORTHO = 1.5;
    const orthoBase = () => radius * 1.44;
    const deg = THREE.MathUtils.degToRad;
    const applyPose = (p: Pose, forcePersp = false) => {
      if (p.fov <= 0 && !forcePersp) {
        setOrthoFrustum();
        ortho.zoom = orthoBase() / p.vh;
        ortho.updateProjectionMatrix();
        ortho.position.copy(p.target).addScaledVector(p.dir, Math.max(radius * 3, 4));
        ortho.lookAt(p.target);
        camera = ortho;
      } else {
        const fov = p.fov > 0 ? p.fov : NEAR_ORTHO;
        const D = p.vh / (2 * Math.tan(deg(fov / 2)));
        persp.fov = fov;
        persp.near = Math.max(0.01, D * 0.02);
        persp.far = D + Math.max(radius, 4) * 16;
        persp.updateProjectionMatrix();
        persp.position.copy(p.target).addScaledVector(p.dir, D);
        persp.lookAt(p.target);
        camera = persp;
      }
      renderPass.camera = camera;
      controls.object = camera as THREE.PerspectiveCamera;
      controls.target.copy(p.target);
    };
    const currentPose = (): Pose => {
      const target = controls.target.clone();
      const off = camera.position.clone().sub(target);
      const D = off.length();
      const dir = off.normalize();
      if (camera === ortho)
        return { target, dir, vh: (ortho.top - ortho.bottom) / ortho.zoom, fov: 0 };
      return { target, dir, vh: 2 * D * Math.tan(deg(persp.fov / 2)), fov: persp.fov };
    };
    /** The same spot and scale, seen at a mode's angle. */
    /** Where the view's centre line meets the floor (panning can leave the orbit target above or below it). */
    const onFloor = (p: Pose) =>
      Math.abs(p.dir.y) < 1e-3
        ? new THREE.Vector3(p.target.x, 0, p.target.z)
        : p.target.clone().addScaledVector(p.dir, -p.target.y / p.dir.y);
    const modePose = (m: Mode3D, from: Pose): Pose => {
      const p = poseFor(m);
      const pose = { target: onFloor(from), dir: p.dir.clone(), vh: from.vh, fov: p.fov };
      if (!isFirstPixelProject(live.current.project)) return pose;
      const card = el.closest(".editor")?.querySelector(".cs-first-pixel")?.getBoundingClientRect();
      if (!card) return pose;
      const hostBox = el.getBoundingClientRect();
      const width = el.clientWidth, height = el.clientHeight;
      const side = card.width < width * 0.7;
      const x = side ? Math.max(48, card.right - hostBox.left + 100) : 48;
      const y = side ? 40 : Math.max(40, card.bottom - hostBox.top + 36);
      const points = dyn.rects.flatMap((rect) => [rect.x0, rect.x1].flatMap((x) => [rect.y0, rect.y1].flatMap((z) => [0, rect.top].map((h) => new THREE.Vector3(x * S, h, z * S)))));
      return fitLearningPose(pose, points, width, height, { x, y, w: width - x - 64, h: height - y - 96 });
    };
    /** Exactly the region the 2D canvas shows (editor.camera is in world px, G px per grid unit). */
    /** Did the 2D board show every part when the view switched? Then 3D lands on Fit, never cut off. */
    const showed2DWhole = () => {
      const c = editor.get().camera;
      const k = S / G;
      const x0 = c.x * k, z0 = c.y * k, x1 = (c.x + el.clientWidth / c.zoom) * k, z1 = (c.y + el.clientHeight / c.zoom) * k;
      const points = cameraPoints();
      return points.length > 0 && points.every((p) => p.x >= x0 && p.x <= x1 && p.z >= z0 && p.z <= z1);
    };
    const topPoseFrom2D = (c = editor.get().camera): Pose => {
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      const k = S / G;
      return {
        target: new THREE.Vector3((c.x + w / (2 * c.zoom)) * k, 0, (c.y + h / (2 * c.zoom)) * k),
        dir: SCHEMATIC_DIRECTION.clone(),
        vh: (h / c.zoom) * k,
        fov: 0,
      };
    };
    type Handoff = "enter" | "exit";
    let poseAnim: { t0: number; dur: number; a: Pose; b: Pose; done?: () => void; handoff?: Handoff; progress: number } | null = null;
    let savedFog: THREE.Fog | null = null;
    const startPose = (a: Pose, b: Pose, dur: number, done?: () => void, handoff?: Handoff) => {
      chipTaps.cancel();
      anim = null;
      el.style.opacity = handoff === "enter" && !reducedMotion ? "0" : "";
      if (reducedMotion || dur <= 0) {
        applyPose(b);
        poseAnim = null;
        if (savedFog) scene.fog = savedFog;
        savedFog = null;
        done?.();
        return;
      }
      // a long, narrow lens is far away: fog would swallow the scene mid-flight
      if (scene.fog) savedFog = scene.fog as THREE.Fog;
      scene.fog = null;
      poseAnim = { t0: performance.now(), dur, a, b, done, handoff, progress: 0 };
      applyPose(a, !(a.fov <= 0 && b.fov <= 0));
    };
    const cancelCameraFlight = () => {
      el.style.opacity = "";
      anim = null;
      poseAnim = null;
      if (savedFog) scene.fog = savedFog;
      savedFog = null;
    };
    const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const stepPose = (now: number) => {
      const pa = poseAnim!;
      // dev/e2e: hold the transition at its first frame to compare it with the 2D canvas
      if (import.meta.env.DEV && (window as unknown as { __v3hold?: boolean }).__v3hold)
        pa.t0 = now;
      const t = reducedMotion ? 1 : THREE.MathUtils.clamp((now - pa.t0) / pa.dur, 0, 1);
      pa.progress = t;
      if (t >= 1) {
        poseAnim = null;
        el.style.opacity = pa.handoff === "exit" ? "0" : "";
        applyPose(pa.b);
        if (savedFog) scene.fog = savedFog;
        savedFog = null;
        pa.done?.();
        return;
      }
      const bridge = pa.handoff && boardTransition(pa.a.dir, pa.b.dir, t, pa.handoff === "exit");
      if (bridge) el.style.opacity = bridge.opacity < 1 ? String(bridge.opacity) : "";
      const k = bridge?.amount ?? easeIO(t);
      const ortho2 = pa.a.fov <= 0 && pa.b.fov <= 0;
      const fa = pa.a.fov > 0 ? pa.a.fov : NEAR_ORTHO;
      const fb = pa.b.fov > 0 ? pa.b.fov : NEAR_ORTHO;
      applyPose(
        {
          target: pa.a.target.clone().lerp(pa.b.target, k),
          dir: bridge?.direction ?? pa.a.dir.clone().lerp(pa.b.dir, k).normalize(),
          vh: pa.a.vh * Math.pow(pa.b.vh / pa.a.vh, k),
          fov: ortho2 ? 0 : fa + (fb - fa) * k,
        },
        !ortho2,
      );
    };

    /** 3D → 2D: fly to the top-down frame, then hand the same view over to the 2D canvas. */
    let leaving = false;
    // Reuse the same endpoints and the last painted frame when a click reverses the tilt.
    const reverseHandoff = (handoff: Handoff, done?: () => void) => {
      const flight = poseAnim;
      if (!flight?.handoff || reducedMotion) return false;
      const progress = 1 - flight.progress;
      poseAnim = {
        a: flight.b, b: flight.a, handoff, done, progress, dur: flight.dur,
        t0: performance.now() - progress * flight.dur,
      };
      return true;
    };
    const leaveTo2D = () => {
      if (leaving) return;
      leaving = true;
      if (reverseHandoff("exit", () => finishView(returnCamera))) return;
      const from = currentPose();
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      const k = S / G;
      const zoom = Math.min(MAX_ZOOM_2D, Math.max(MIN_ZOOM_2D, h / (from.vh / k)));
      const target = onFloor(from);
      const flat = returnCamera ?? { zoom, x: target.x / k - w / (2 * zoom), y: target.z / k - h / (2 * zoom) };
      // Prepare the underlying SVG before the last few frames expose it.
      if (editor.get().camera !== flat) editor.set({ camera: flat });
      startPose(from, topPoseFrom2D(flat), 400, () => finishView(flat), "exit");
    };

    /** Camera commands share the view-transition pose path; no edit or engine state is touched. */
    const cameraPoints = (selected = false, pathOnly = false) => {
      const ids = selected ? new Set(editor.get().selection) : null;
      const project = live.current.project;
      const parts = new Map(project.circuits[live.current.circuitId]?.parts.map((part) => [part.id, part]));
      const points = dyn.rects.filter((r) => !ids || ids.has(r.id)).flatMap((r) => {
        const part = parts.get(r.id);
        const side = part && !part.id.startsWith("hub_") ? labelSide(part) : "top";
        return [...componentCameraPoints(r, part ? placedPins(part, project) : []), ...sideLabelCameraPoints(r, part?.label, side === "top" ? null : side)];
      });
      // Workshop: the supply and delivery buildings (and the order sign) are part of the picture, not
      // just the terminals on them, so Fit never cuts a building off at the screen edge.
      const full = editor.get().project;
      if (!pathOnly && !selected && full.id === project.id && full !== project && live.current.circuitId === full.main && (isMipsDatapath(full)||machineKind(full))) {
        // Frame the entire workspace once so the diagram stays put while stepping.
        const board = full.circuits[full.main]!;
        const b = contentBounds(board, full);
        for (const x of [b.x0,b.x1]) for (const z of [b.y0,b.y1]) points.push(new THREE.Vector3(x * S,0,z * S));
        for (const wire of board.wires) for (const pt of wire.via ?? []) points.push(new THREE.Vector3(pt.x * S, 0, pt.y * S));
      }
      const hall = !selected ? hubLay?.bounds : null;
      if (hall) for (const x of [hall.x, hall.x + hall.w]) for (const z of [hall.y, hall.y + hall.h])
        for (const height of [0, ROOF_H])
          points.push(new THREE.Vector3(x * S, height, z * S));
      for (const [id, route] of routes) {
        if (ids && !ids.has(id)) continue;
        const rendered = renderedRoutes.get(id) ?? route;
        points.push(...rendered.map((p: TrackPoint) => new THREE.Vector3(p.x * S, (p.h ?? .4) * S, p.y * S)));
      }
      if (!selected) for (const note of notePlanes) {
        const level = note.mesh.position.y;
        points.push(
          new THREE.Vector3(note.x, level, note.y),
          new THREE.Vector3(note.x + note.width, level, note.y),
          new THREE.Vector3(note.x + note.width, level, note.y + note.height),
          new THREE.Vector3(note.x, level, note.y + note.height),
        );
      }
      return points;
    };
    const instrumentMatrix = new THREE.Matrix4();
    const previousInstrumentMatrix = new THREE.Matrix4();
    let instrumentRevision = -1;
    let instrumentSelection: ReadonlySet<string> | null = null;
    let instrumentViewport = "";
    const instrumentPoint = new THREE.Vector3();
    const syncInstrumentDetail = () => {
      camera.updateMatrixWorld();
      instrumentMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      const viewport = `${el.clientWidth}:${el.clientHeight}`;
      if (instrumentRevision === selectionGeometryRevision && instrumentSelection === selSet && instrumentViewport === viewport && previousInstrumentMatrix.equals(instrumentMatrix)) return;
      previousInstrumentMatrix.copy(instrumentMatrix); instrumentRevision = selectionGeometryRevision; instrumentSelection = selSet; instrumentViewport = viewport;
      const active = new Set(dyn.instruments.filter(item => item.view).map(item => item.pid));
      const candidates = dyn.instruments.map(item => {
        item.body.updateWorldMatrix(true, false);
        let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity, visible = true;
        for (const [x, z] of [[0, 0], [item.w, 0], [0, item.h], [item.w, item.h]]) {
          instrumentPoint.set(x!, .04, z!).applyMatrix4(item.body.matrixWorld).project(camera);
          visible &&= instrumentPoint.z >= -1 && instrumentPoint.z <= 1;
          const sx = (instrumentPoint.x + 1) * el.clientWidth / 2, sy = (1 - instrumentPoint.y) * el.clientHeight / 2;
          left = Math.min(left, sx); right = Math.max(right, sx); top = Math.min(top, sy); bottom = Math.max(bottom, sy);
        }
        return { id: item.pid, x: left, y: top, width: right - left, height: bottom - top, visible };
      });
      const wanted = instrumentDetail(candidates, el.clientWidth, el.clientHeight, selSet, active);
      for (const [index, item] of dyn.instruments.entries()) {
        // Reveal digits only when their windows are large enough to read.
        const box = candidates[index]!;
        const reveal = selSet.has(item.pid) || box.width / item.w >= 310;
        if (wanted.has(item.pid) === !!item.view) {
          item.view?.setDetail(reveal);
          continue;
        }
        const gate = dyn.gates.find(gate => gate.id === item.pid);
        if (item.view) {
          const meshes = new Set<THREE.Object3D>(item.view.pickables);
          dyn.pickables = dyn.pickables.filter(mesh => !meshes.has(mesh));
          item.view.group.removeFromParent();
          for (const material of item.view.ownedMaterials) material.dispose();
          dyn.relays = dyn.relays.filter(relay => relay.view !== item.view);
          item.view = undefined;
          if (gate) gate.instrumentActive = false;
          for (const [batch, index] of item.refs) batches.setShown(batch, index, true);
          if (gate?.decal) batches.setShown(gate.decal[0], gate.decal[1], !gate.junctionHidden);
        } else {
          const view = item.create(); item.view = view;
          view.setDetail(reveal);
          if (gate) gate.instrumentActive = true;
          view.group.traverse(child => { if (child instanceof THREE.Mesh) { child.userData.partId = item.pid; child.userData.pid = item.pid; } });
          item.body.add(view.group); dyn.pickables.push(...view.pickables);
          dyn.relays.push({ pid: item.pid, part: item.part, view });
          const output = partGeom(item.part, live.current.project).pins.find(pin => pin.dir === "out")!;
          view.update(view.inputPins.map(pin => engine.value(engine.netAt(item.pid, pin.id, "in"), 1)), engine.value(engine.netAt(item.pid, output.id, "out"), 1));
          for (const [batch, index] of item.refs) batches.setShown(batch, index, false);
        }
        drawRequested = true;
      }
    };
    const selectionProjection = new SelectionBoundsProjection3D();
    const selectionEnvelope = new SelectionBoundsAccumulator();
    const selectionReporter = new SelectionBoundsReporter();
    let selectionPoints: THREE.Vector3[] = [];
    let selectionPointRevision = -1;
    let selectionPointIds: ReadonlySet<string> | null = null;
    const selectionPortKeys = new Set<string>();
    const syncSelectionBounds = () => {
      const callback = live.current.onSelectionBoundsChange;
      if (!callback) return;
      if (selectionPointRevision !== selectionGeometryRevision || selectionPointIds !== selSet) {
        selectionPointRevision = selectionGeometryRevision;
        selectionPointIds = selSet;
        selectionPoints = cameraPoints(true);
        for (const point of selectionPoints) point.y += boardTop;
        selectionPortKeys.clear();
        for (const wire of live.current.project.circuits[live.current.circuitId]?.wires ?? []) {
          if (!selSet.has(wire.id)) continue;
          selectionPortKeys.add(`${wire.from.part}:out:${wire.from.pin}`);
          selectionPortKeys.add(`${wire.to.part}:in:${wire.to.pin}`);
        }
      }
      const geometry = selectionProjection.project(selectionPoints, camera, el.clientWidth, el.clientHeight);
      selectionEnvelope.reset();
      if (geometry) selectionEnvelope.include(geometry.x, geometry.y, geometry.w, geometry.h);
      signalLabels.includeSelectedPorts(selSet, selectionEnvelope, selectionPortKeys);
      selectionReporter.publish(selectionEnvelope.value, callback);
    };
    const cameraRegion = () => {
      const box = el.getBoundingClientRect();
      const width = el.clientWidth, height = el.clientHeight;
      // Phones keep a slimmer side margin: the board is the thing to see.
      const side = width < 600 ? 14 : 40;
      let x = side, y = 40, right = width - side, bottom = height - 78;
      const stage = el.closest(".editor");
      const heading = el.parentElement?.querySelector("[data-instruction-result]")?.getBoundingClientRect();
      if (heading?.height) y = Math.max(y, heading.bottom - box.top + 24);
      const overlay = stage?.querySelector(".cs-first-pixel, .lv-card, .gm-order, [data-art-goal]");
      const card = overlay?.getBoundingClientRect();
      if (card) {
        if (card.width < width * 0.42 && (width > 900 || overlay?.matches("[data-art-goal]"))) x = Math.max(x, card.right - box.left + 24);
        else y = Math.max(y, card.bottom - box.top + 24);
        // Game screens draw the stage under the top bar; the card's top edge is where free space starts.
        y = Math.max(y, card.top - box.top);
      }
      // Game screens float the camera dock at the top-right: frame the board below it.
      const dock = stage?.classList.contains("gm") ? el.parentElement?.querySelector(":scope > .cs-camera-dock")?.getBoundingClientRect() : undefined;
      if (dock && dock.height > 0) y = Math.max(y, dock.bottom - box.top + 12);
      const hotbar = stage?.querySelector(".gm-hotbar-wrap")?.getBoundingClientRect();
      if (hotbar) bottom = Math.min(bottom, hotbar.top - box.top - 20);
      // A short viewport still needs a useful framing region.
      if (right - x < 100) { x = 30; right = width - 30; }
      if (bottom - y < 100) { y = 30; bottom = height - 78; }
      return { x, y, w: right - x, h: bottom - y };
    };
    const cameraHeightLimits = (pose = currentPose()) => pose.fov <= 0
      ? { min: orthoBase() / controls.maxZoom, max: orthoBase() / controls.minZoom }
      : { min: 2 * controls.minDistance * Math.tan(deg(pose.fov / 2)), max: 2 * controls.maxDistance * Math.tan(deg(pose.fov / 2)) };
    const cameraAction = (action: CameraAction, pathOnly = false) => {
      if (!interactive || !compiled || leaving || (drag && drag.t !== "cam")) return;
      const from = currentPose();
      // A projection flight briefly uses a near-orthographic perspective lens. Commands compose
      // with its destination, so Fit cannot strand that lens beyond OrbitControls' distance limit.
      const intended = poseAnim?.b ?? from;
      let to: Pose;
      if (action === "in" || action === "out") {
        const limits = cameraHeightLimits(intended);
        to = scaledCameraPose(intended, action === "in" ? 1 / 1.25 : 1.25, limits.min, limits.max);
      } else if (action === "left" || action === "right") {
        // An eighth of a turn around whatever is in the middle of the view; repeated clicks add up.
        to = { ...intended, target: onFloor(intended), dir: intended.dir.clone().applyAxisAngle(UP, (action === "left" ? -1 : 1) * Math.PI / 4) };
      } else {
        const points = cameraPoints(action === "selection", pathOnly);
        if (!points.length) return;
        // Reset returns to the mode's own angle; Top looks straight down like the 2D board; Iso is a
        // classic three-quarter view. Each frames the whole circuit.
        const dir = action === "reset" ? poseFor(currentMode).dir : action === "top" ? TOP_DIR.clone() : action === "iso" ? ISO_DIR.clone() : null;
        const seed = dir ? { ...intended, dir } : intended;
        // A focused port word can be about100px wide. Leave it outside the body with room to read.
        to = frameCameraPose(seed, points, el.clientWidth, el.clientHeight, cameraRegion(), action === "selection" ? { x: 112, y: 48 } : undefined);
      }
      forgetFraming();
      startPose(from, to, action === "reset" || action === "top" || action === "iso" ? 450 : 280);
      markDirty();
    };
    let availabilityKey = "";
    const syncCameraAvailability = () => {
      if (!interactive) return;
      const limits = cameraHeightLimits();
      const height = currentPose().vh;
      const ready = compiled && !leaving && (!drag || drag.t === "cam");
      const selected = selSet.size > 0 && (dyn.rects.some((r) => selSet.has(r.id)) || editor.get().selection.some((id) => routes.has(id)));
      const next = { ready, content: !!dyn.rects.length || !!routes.size || !!notePlanes.length, selection: selected,
        zoomIn: height > limits.min * 1.001, zoomOut: height < limits.max * .999 };
      const key = Object.values(next).join();
      if (key !== availabilityKey) { availabilityKey = key; setCameraAvailability(next); }
    };

    /* ---------- Picking ---------- */

    const ray = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    /** Mid-height plane for part picking, floor plane for placing, pin plane for wiring. */
    const partPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.08);
    const floorPlane0 = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const pinPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.03);
    const hitPt = new THREE.Vector3();
    const aim = (e: { clientX: number; clientY: number }) => {
      const r = renderer.domElement.getBoundingClientRect();
      mouse.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1,
      );
      ray.setFromCamera(mouse, camera);
    };
    /** Grid point where the cursor ray meets a horizontal plane (null if it misses). */
    const gridAt = (e: { clientX: number; clientY: number }, plane: THREE.Plane): Vec | null => {
      aim(e);
      if (!ray.ray.intersectPlane(plane, hitPt)) return null;
      return { x: hitPt.x / S, y: hitPt.z / S };
    };
    /** Grid units per screen pixel around a world point (for pixel-sized pick tolerances). */
    const gridPerPx = (at: Vec) => {
      const h = Math.max(1, el.clientHeight);
      if (camera === ortho) return (ortho.top - ortho.bottom) / ortho.zoom / h / S;
      const d = camera.position.distanceTo(new THREE.Vector3(at.x * S, 0, at.y * S));
      return (2 * Math.tan(THREE.MathUtils.degToRad(persp.fov / 2)) * d) / h / S;
    };
    const projectedRoutes = new Map<string, ProjectedWirePoint[]>();
    const wireProjection = new THREE.Matrix4();
    const observedWireProjection = new THREE.Matrix4();
    const wirePoint = new THREE.Vector3();
    let projectedWireRevision = -1;
    let projectedWireSize = "";
    /** Pick the same elevated centerline that is rendered, including after orbiting the camera. */
    const projectWires = () => {
      camera.updateMatrixWorld();
      wireProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      const rect = renderer.domElement.getBoundingClientRect();
      const size = `${rect.width},${rect.height}`;
      if (projectedWireRevision !== wireGeometryRevision || !observedWireProjection.equals(wireProjection) || projectedWireSize !== size) {
        projectedWireRevision = wireGeometryRevision;
        projectedWireSize = size;
        observedWireProjection.copy(wireProjection);
        projectedRoutes.clear();
        for (const [id, points] of renderedRoutes) {
          const projected: ProjectedWirePoint[] = [];
          for (const point of points) {
            wirePoint.set(point.x * S, (point.h ?? 0) * S, point.y * S).project(camera);
            projected.push({ x: (wirePoint.x + 1) * rect.width / 2, y: (1 - wirePoint.y) * rect.height / 2, depth: wirePoint.z });
          }
          const shaftWidth = wireEntries.get(id)?.lastW ?? 2;
          for (let i = 1; i < points.length; i++) {
            const a = points[i - 1]!, b = points[i]!;
            const frame = conductorSegmentFrame(
              { x: a.x * G, y: a.y * G }, { x: b.x * G, y: b.y * G },
              (a.h ?? 0) * S, shaftWidth, PXW, (b.h ?? 0) * S,
            );
            projected[i]!.strokeRadius = conductorStrokeRadius(frame, wireProjection, rect.width, rect.height);
          }
          projectedRoutes.set(id, projected);
        }
      }
      return rect;
    };
    const wireAtScreen = (e: { clientX: number; clientY: number }) => {
      const rect = projectWires();
      return projectedWireUnder(projectedRoutes, e.clientX - rect.left, e.clientY - rect.top, 7);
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
      const g = gridAt(e, partPlane);
      return g ? rectUnder(dyn.rects, g.x, g.y) : null;
    };
    const inspectDisplay = (e:PointerEvent) => {
      const {project,circuitId}=live.current;
      if (circuitId!==project.main||!isPixelComputer(project)||inputSelectionModifier(e))return;
      const fb=dyn.fbs.find(f=>f.key==="display"&&f.n===16);
      if(!fb)return;
      aim(e);
      const uv=ray.intersectObject(fb.panel,false)[0]?.uv;
      if(uv){
        const column=Math.min(15,Math.floor(uv.x*16));
        const row=Math.min(15,Math.floor((1-uv.y)*16));
        pickPixel(editor.get().project,row*16+column);
      }
    };
    const partOf = (id: string) =>
      live.current.project.circuits[live.current.circuitId]?.parts.find((p) => p.id === id);
    const kindOf = (id: string) => partOf(id)?.kind;
    const inputControlPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const inputControlAt = (part: Part, e: { clientX: number; clientY: number } & InputModifiers) => {
      // A physical DIP package has no logical ▲/▼ controls; its value stays editable in the inspector.
      if (currentMode === "pcb" && part.kind === "number") return null;
      if (part.kind !== "number") return inputActionAt(part, live.current.project, null, e);
      // Resolve the actual top face, rather than the picking plane through the middle of the housing.
      const top = dyn.rects.find((rect) => rect.id === part.id)?.top ?? 0;
      inputControlPlane.constant = -(boardTop + top + 0.0105);
      return inputActionAt(part, live.current.project, gridAt(e, inputControlPlane), e);
    };
    const clickable = (id: string | null, point?: { clientX: number; clientY: number } & InputModifiers) => {
      const k = id ? kindOf(id) : undefined;
      return !!id && !engine.inputIsDriven(id) && (k === "switch" || k === "button" || (k === "number" && !!point && typeof inputControlAt(partOf(id!)!, point) === "number"));
    };

    /* ---------- Build mode: pins ---------- */

    const building = () => interactive && currentMode !== "pcb";
    let pinCache: { c: Circuit | null; pins: PinPick[] } = { c: null, pins: [] };
    const pins = () => {
      const { project: p, circuitId: id } = live.current;
      const c = p.circuits[id] ?? null;
      if (pinCache.c !== c) pinCache = { c, pins: c ? pinsOf(c, p).filter(pin=>!cableView.current.pins.has(pin.part+":"+pin.pin)) : [] };
      return pinCache.pins;
    };
    const projectedPin = new THREE.Vector3();
    const pinScreen = (pin: PinPick, rect: DOMRect) => {
      projectedPin.set(pin.x * S, .03, pin.y * S).project(camera);
      if (projectedPin.z < -1 || projectedPin.z > 1) return null;
      return { x: rect.left + (projectedPin.x + 1) * rect.width / 2, y: rect.top + (1 - projectedPin.y) * rect.height / 2 };
    };
    /** Project actual ports: perspective foreshortening must not shrink their acquisition area. */
    const pinAt = (e: { clientX: number; clientY: number }, px = PORT_ACQUISITION_PX, accept?: (pin: PinPick) => boolean) => {
      const rect = renderer.domElement.getBoundingClientRect();
      return acquirePort(pins(), { x: e.clientX, y: e.clientY }, (pin) => pinScreen(pin, rect), px, accept);
    };
    // Interior switches and readouts retain their own click targets; empty canvas gets the full magnet.
    const startPinRadius = (e: { clientX: number; clientY: number }) => pick(e) ? 8 : PORT_ACQUISITION_PX;
    const wireEnds = () => {
      const circuit = activeCircuit();
      const allPins = pins();
      return circuit.wires.filter((wire) => editor.get().selection.includes(wire.id)).flatMap((wire) =>
        (["from", "to"] as const).flatMap((end) => {
          const pin = allPins.find((candidate) => candidate.part === wire[end].part && candidate.pin === wire[end].pin);
          return pin ? [{ wire: wire.id, end, pin }] : [];
        }));
    };
    const wireEndAt = (e: { clientX: number; clientY: number }) => {
      const rect = renderer.domElement.getBoundingClientRect();
      return acquirePort(wireEnds(), { x: e.clientX, y: e.clientY }, (end) => pinScreen(end.pin, rect), startPinRadius(e));
    };
    const selectedEndRings = () => wireEnds().map(({ pin }) => ({ x: pin.x, y: pin.y, dir: pin.dir, strong: true }));

    /** Match the picked elevated conductor back to its logical segment, including raised crossings. */
    const wireSegmentAt = (id: string, e: { clientX: number; clientY: number }) => {
      const projected = projectedRoutes.get(id), rendered = renderedRoutes.get(id), points = routes.get(id);
      if (!projected || !rendered || !points) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      const cursor = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      let distance = Infinity, at: Vec | null = null, height = .03;
      for (let i = 1; i < projected.length; i++) {
        const a = projected[i - 1]!, b = projected[i]!;
        const dx = b.x - a.x, dy = b.y - a.y, length = dx * dx + dy * dy;
        const t = length ? Math.max(0, Math.min(1, ((cursor.x - a.x) * dx + (cursor.y - a.y) * dy) / length)) : 0;
        const d = Math.hypot(cursor.x - a.x - t * dx, cursor.y - a.y - t * dy);
        if (d >= distance) continue;
        distance = d;
        const wa = rendered[i - 1]!, wb = rendered[i]!;
        at = { x: wa.x + (wb.x - wa.x) * t, y: wa.y + (wb.y - wa.y) * t };
        height = ((wa.h ?? 0) + ((wb.h ?? 0) - (wa.h ?? 0)) * t) * S;
      }
      if (!at) return null;
      let k = -1, nearest = Infinity;
      for (let i = 1; i < points.length; i++) {
        const d = distToSegment(at, points[i - 1]!, points[i]!);
        if (d < nearest) { nearest = d; k = i - 1; }
      }
      return k < 0 ? null : { k, points, at, plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -height) };
    };

    let attachmentScene: { circuit: Circuit; project: Project; scene: Scene } | null = null;
    const visibleWireTarget = (e: { clientX: number; clientY: number }) => {
      const id = wireAtScreen(e), segment = id ? wireSegmentAt(id, e) : null;
      if (!id || !segment) return null;
      const circuit = activeCircuit(), project = editor.get().project;
      if (attachmentScene?.circuit !== circuit || attachmentScene.project !== project)
        attachmentScene = { circuit, project, scene: buildCanvasScene(circuit, project) };
      const wire = attachmentScene.scene.wires.find(w => w.wire.id === id);
      return wire ? { wire: { ...wire, pts: segment.points }, point: segment.at, scene: attachmentScene.scene } : null;
    };
    const branchTarget = (e: { clientX: number; clientY: number }) => {
      const hit = visibleWireTarget(e);
      const branch = hit && wireBranchAt(hit.wire, hit.point);
      return hit && branch ? { ...branch, wire: hit.wire.wire.id } : null;
    };
    type SpatialBranch = NonNullable<ReturnType<typeof branchTarget>>;
    const branchPin = (p: PinPick) => ({ pos: { x: p.x, y: p.y }, dir: { x: p.dx, y: p.dy } });

    /* ---------- Hover + tooltip ---------- */

    let pinTip: PinPick | null = null;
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
      if (pinTip && pinTip.part === id) {
        const { v, u } = engine.value(engine.netAt(id, pinTip.pin, pinTip.dir), pinTip.width);
        if (signalEnabled) {
          const spec = partGeom(part, proj).pins.find((candidate) => candidate.id === pinTip!.pin)!;
          const actual = observedPinValue(engine, id, spec);
          const observed = signalDisplay(actual.v, actual.u, pinTip.width);
          const copies =
            pinTip.dir === "out"
              ? proj.circuits[live.current.circuitId]!.wires.filter(
                  (wire) => wire.from.part === id && wire.from.pin === pinTip!.pin,
                ).length
              : 0;
          return {
            title: `${pinTip.label ?? pinTip.pin} · ${name}`,
            role: pinTip.dir === "in" ? "Input pin" : "Output pin",
            value: `${observed.text}${pinTip.width > 1 ? ` · ${pinTip.width}b · ${observed.binary}` : ""}${copies > 1 ? ` · ${translate(locale, "signal.fanout", { n: copies })}` : ""}`,
          };
        }
        return {
          title: `${pinTip.label ?? pinTip.pin} · ${name}`,
          role: pinTip.dir === "in" ? "Input pin" : "Output pin",
          value: `${formatValue(v, u, pinTip.width, "dec")}${pinTip.width > 1 ? ` (${pinTip.width}-bit)` : ""}`,
        };
      }
      if (!bodyExplanationVisible(id, live.current.explainedParts)) return null;
      const role =
        id.startsWith("hub_i") || id === "hub_clk"
          ? "Supply"
          : id.startsWith("hub_o")
            ? "Delivery"
            : "";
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
          const { v, u } = engine.value(
            engine.netAt(id, pin.id, outs.length ? "out" : "in"),
            pin.width,
          );
          const txt = formatValue(v, u, pin.width, "dec");
          return shown.length > 1 ? `${pin.label ?? pin.id}=${txt}` : txt;
        })
        .join("  ");
      const timing = editor.get().timingView ? timingNow() : null;
      const own = timing?.parts.get(id);
      const nameFor = (pid: string) => {
        const p2 = partOf(pid);
        if (!p2) return "";
        if (p2.label) return p2.label;
        if (GATES.has(p2.kind)) return p2.kind.toUpperCase();
        if (p2.kind === "chip") return proj.circuits[String(p2.props.circuit)]?.name ?? "";
        return partLabel(locale, p2.kind, LIBRARY[p2.kind]?.name ?? p2.kind);
      };
      const chain = timing && own ? pathTo(timing.parts, id) : [];
      return {
        title,
        role,
        value: value ? `${outs.length ? "out" : "in"} ${value}` : "",
        timing: timing && own && !role
          ? {
              ownPs: own.ownPs,
              readyPs: own.readyPs,
              role: own.role,
              slowestPs: timing.slowestPs,
              onSlowestPath: timing.slowestPs > 0 && timing.path.includes(id),
              chain: chain.map((pid) => ({ id: pid, name: nameFor(pid), ownPs: timing.parts.get(pid)?.ownPs ?? 0 })),
            }
          : undefined,
      };
    };
    // Resolve endpoints only on entry. Simulation ticks update just the value.
    const describeRoute = (id: string) => {
      const project = live.current.project;
      const circuit = project.circuits[live.current.circuitId];
      const wire = circuit?.wires.find(w => w.id === id);
      if (!wire || !circuit) return "";
      const endpoint = (ref: Wire["from"]) => {
        const part = partOf(ref.part);
        if (!part) return ref.part;
        const label = part.label || (part.kind === "chip" && project.circuits[String(part.props.circuit)]?.name)
          || partLabel(editor.get().locale, part.kind, LIBRARY[part.kind]?.name ?? part.kind);
        const pin = partGeom(part, project).pins.find(p => p.id === ref.pin);
        return pin?.label && pin.label !== label ? label + "." + pin.label : label;
      };
      const destinations = [endpoint(wire.to)];
      let extra = 0;
      for (const sibling of circuit.wires) {
        if (sibling.id === id || sibling.from.part !== wire.from.part || sibling.from.pin !== wire.from.pin) continue;
        if (destinations.length < 2) destinations.push(endpoint(sibling.to));
        else extra++;
      }
      return endpoint(wire.from) + " → " + destinations.join(", ") + (extra ? " +" + extra : "");
    };
    const wireTip = () => {
      const entry = hoverWire && wireEntries.get(hoverWire);
      if (!entry || !wireCaption || signalEnabled || workshop) return null;
      const word = engine.value(entry.net, entry.width);
      const reading = signalDisplay(word.v, word.u, entry.width, word);
      return { wire: true, title: wireCaption, role: "", value: reading.text };
    };
    let lastTip = "";
    const updateTip = () => {
      const d = !interactive || drag ? null : hovered ? describe(hovered) : wireTip();
      const key = JSON.stringify(d);
      if (key === lastTip) return;
      lastTip = key;
      setTip(d);
    };
    const setHover = (id: string | null) => {
      if (id === hovered) return;
      hovered = id;
      const r = id ? dyn.rects.find((x) => x.id === id) : undefined;
      const timing = editor.get().timingView && id && r && currentMode !== "pcb" ? timingNow() : null;
      timingOverlay.showChain(dyn.rects, timing && id ? pathTo(timing.parts, id) : []);
      markDirty();
      updateTip();
    };

    /* ---------- Build mode: state ---------- */

    const fx = new BuildFx(lite);
    scene.add(fx.group);
    type Drag =
      | { t: "press"; id: string }
      | {
          t: "part";
          id: string;
          sx: number;
          sy: number;
          moved: boolean;
          g0: Vec;
          origin: Map<string, Vec>;
          vias: Map<string, Vec[]>;
          originalRotation: Part["rot"];
          attachment?: IndicatorAttachment | null;
          shiftToggle?: string;
          inputAction: InputAction | null;
          /** Selection before the press, restored when the press only operated an input. */
          before: string[];
          dx: number;
          dy: number;
        }
      | { t: "wire"; origin: Circuit; from: PinPick; target: PinPick | null; cur: Vec; branch?: SpatialBranch | null; originBranch?: SpatialBranch; departed?: boolean; tone?: WireTone; reattach?: WireHandle }
      | { t: "seg"; wire: string; k: number; pts: Vec[]; horiz: boolean; a: { pos: Vec; dir: Vec }; b: { pos: Vec; dir: Vec }; origVia: Vec[] | undefined; plane: THREE.Plane; g0: Vec; sx: number; sy: number; moved: boolean; last: number }
      | { t: "box"; a: Vec; b: Vec; base: string[] }
      | { t: "place"; last: string }
      | { t: "cam"; sx: number; sy: number; button: number; inputAction?: InputAction | null };
    let drag: Drag | null = null;
    let wirePreviewKey = "";
    let wirePreviewLayout: Project["circuits"] | null = null;
    /** Latest pointer position, processed once per frame. */
    let ptr: { clientX: number; clientY: number; shiftKey: boolean } | null = null;
    let ptrDirty = false;
    /** Per-part animations: drop (placed), lift (being moved), land (just moved). */
    const anims = new Map<
      string,
      { kind: "drop" | "lift" | "land"; t0: number; ms?: number; dusted?: boolean }
    >();
    let selSet = new Set<string>(editor.get().selection);
    let placing: Placing | null = editor.get().placing ?? null;

    const hintFor = (): Hint => {
      if (!building()) return "view";
      if (drag?.t === "wire") return drag.target && (drag.tone === "ready" || drag.tone === "replace") ? "wire-ok" : "wire";
      if ((drag?.t === "part" || drag?.t === "seg") && drag.moved) return "move";
      if (drag?.t === "box") return "box";
      if (placing) return "place";
      return selSet.size ? "selected" : "idle";
    };
    let lastHint: Hint | "" = "";
    const syncHint = () => {
      const h = hintFor();
      if (h !== lastHint) {
        lastHint = h;
        setHint(h);
      }
    };

    const syncFrames = () => {
      fx.setFrames(dyn.rects.filter((r) => selSet.has(r.id)));
    };
    onBuilt.parts = (fresh) => {
      pinCache.c = null;
      const now = performance.now();
      if (!readings.current && fresh.length && fresh.length <= 64)
        for (const id of fresh) anims.set(id, { kind: "drop", t0: now });
      // parts still being dragged keep floating
      if (drag?.t === "part" && drag.moved)
        for (const id of drag.origin.keys())
          anims.set(
            id,
            anims.get(id)?.kind === "lift" ? anims.get(id)! : { kind: "lift", t0: now },
          );
      syncFrames();
    };
    onBuilt.all = () => {
      pinCache.c = null;
      anims.clear();
      syncFrames();
    };

    const ghostSpec = (pl: Placing, landing?: NonNullable<ReturnType<typeof heldLanding>>): GhostSpec | null => {
      const def = LIBRARY[pl.kind];
      const g = landing && def ? def.geom({ ...def.defaults, ...landing.props }) : footprint(pl.kind, pl.chip);
      const family = pl.chip ? "chips" : (LIBRARY[pl.kind]?.category ?? "io");
      return { kind: pl.kind, family, w: g.w, h: g.h, rot: landing?.rotation ?? pl.rot, pins: g.pins };
    };
    /** Where the held part would land for a cursor position (null if off the floor). */
    const placeRect = (e: { clientX: number; clientY: number }) => {
      if (!placing) return null;
      const g = gridAt(e, floorPlane0);
      if (!g) return null;
      const hit = visibleWireTarget(e), pointer = hit?.point ?? g;
      const options = { wire: hit?.wire ?? null };
      const r = heldLanding(pointer.x, pointer.y, options);
      if (!r) return null;
      if (editor.get().project.workshop) {
        const raw = ghostRect(placing.kind, placing.chip, placing.rot, g.x, g.y);
        return { ...r, ...raw, pointer: g, options, ok: !overlaps(dyn.rects, raw.x, raw.y, raw.w, raw.h) };
      }
      return { ...r, pointer, options, ok: true };
    };
    let stampedAt = "";
    const placeHere = (e: { clientX: number; clientY: number; shiftKey?: boolean }) => {
      const r = placeRect(e);
      if (!r) return "";
      const key = `${r.x},${r.y}`;
      if (!r.ok) {
        fx.moveGhost(r.x, r.y, false);
        return key;
      }
      const placed = editor.get().project.workshop ? placeHeld(r.pointer.x, r.pointer.y) : placeHeldFree(r.pointer.x, r.pointer.y, r.options);
      fx.setBelt(null);
      finishPlacement(placed, !!e.shiftKey);
      // the hologram steps aside until the cursor leaves this cell, so the drop is visible
      stampedAt = key;
      fx.hideGhost(true);
      return key;
    };

    let lastFitRequest = fitSignal.get();
    let lastTapContext = chipTapContext();
    const unsubEditor = editor.subscribe(() => {
      const s = editor.get();
      const tapContext = chipTapContext();
      if (tapContext.project !== lastTapContext.project || tapContext.location !== lastTapContext.location) chipTaps.cancel();
      lastTapContext = tapContext;
      if (lastFitRequest !== fitSignal.get()) {
        lastFitRequest = fitSignal.get();
        cameraAction("fit");
      }
      if (s.locale !== signalLocale) {
        signalLocale = s.locale;
        markDirty();
      }
      if (s.viewLeaving === "2d" && interactive && currentMode !== "pcb") leaveTo2D();
      else if (leaving && s.view !== "2d" && !s.viewLeaving) {
        leaving = false;
        // A different mode is handled by the React effect. A second click on the
        // current mode needs to reverse the flight even though the mode didn't change.
        if (s.view === currentMode && !reverseHandoff("enter")) {
          startPose(currentPose(), fittedPose(currentMode) ?? modePose(currentMode, currentPose()), 320);
        }
      }
      if (s.timingView !== skylineOn) syncSkyline();
      const pl = s.placing ?? null;
      if (pl !== placing) {
        chipTaps.cancel();
        drawRequested = true;
        placing = pl;
        if (!placing) fx.setBelt(null);
        fx.setGhost(placing && building() ? ghostSpec(placing) : null);
        if (placing && ptr) ptrDirty = true;
        syncHint();
        setCursor();
      }
      if (s.selection.length !== selSet.size || s.selection.some((x) => !selSet.has(x))) {
        selSet = new Set(s.selection);
        syncFrames();
        markDirty();
        syncHint();
        ptrDirty = true;
      }
    });

    /* ---------- Build mode: pointer ---------- */

    let cursorKind = "";
    const setCursor = (over?: "pin" | "part" | "click" | "wire" | "") => {
      const c = !building()
        ? over === "click"
          ? "pointer"
          : "grab"
        : placing
          ? "copy"
          : drag?.t === "wire"
            ? "crosshair"
            : drag?.t === "seg"
              ? drag.horiz ? "ns-resize" : "ew-resize"
            : drag?.t === "part" && drag.moved
              ? "grabbing"
              : drag?.t === "cam"
                ? "grabbing"
                : over === "pin"
                  ? "crosshair"
                  : over === "click"
                    ? "pointer"
                    : over === "part"
                      ? "move"
                      : over === "wire"
                        ? "pointer"
                        : "grab";
      if (c !== cursorKind) renderer.domElement.style.cursor = cursorKind = c;
    };

    const BUILD_MOUSE = {
      LEFT: THREE.MOUSE.PAN,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.ROTATE,
    };
    const VIEW_MOUSE = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.PAN,
    };
    let originalWireGhost: THREE.Line<THREE.BufferGeometry, THREE.LineDashedMaterial> | null = null;
    let liftedWire: { batch: Batch; index: number; shown: boolean }[] = [];
    const restoreLiftedWire = () => {
      if (originalWireGhost) {
        root.remove(originalWireGhost);
        originalWireGhost.geometry.dispose(); originalWireGhost.material.dispose();
        originalWireGhost = null;
      }
      for (const { batch, index, shown } of liftedWire) beltBatches.setShown(batch, index, shown);
      liftedWire = [];
    };
    const startOwnDrag = (e: PointerEvent, d: Drag) => {
      restoreLiftedWire();
      if (d.t === "wire" && d.reattach) {
        const original = renderedRoutes.get(d.reattach.wire);
        if (original) {
          originalWireGhost = new THREE.Line(new THREE.BufferGeometry().setFromPoints(original.map(p => new THREE.Vector3(p.x * S, (p.h ?? .4) * S, p.y * S))), new THREE.LineDashedMaterial({ color: PAL.text, transparent: true, opacity: .28, dashSize: .035, gapSize: .025, depthWrite: false }));
          originalWireGhost.computeLineDistances(); root.add(originalWireGhost);
        }
        liftedWire = (beltBatches.byPart.get(d.reattach.wire) ?? []).map(([batch, index]) => ({ batch, index, shown: !batch.items[index]?.hidden }));
        for (const { batch, index } of liftedWire) beltBatches.setShown(batch, index, false);
      }
      drawRequested = true;
      drag = d;
      setCameraGestureEnabled(controls, true, e.pointerType === "touch");
      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {
        /* synthetic events */
      }
      setHover(drag.t === "part" ? hovered : null);
      syncHint();
      setCursor();
    };

    /** Capture phase on the host: runs before OrbitControls so we can claim the gesture. */
    const touchPointers = new Set<number>();
    let multiTouchCamera = false;
    const onDownCapture = (e: PointerEvent) => {
      setFitOffer(null);
      traceWire(null);
      if (!interactive) return;
      if (leaving) {
        e.stopPropagation();
        return;
      }
      // Keep the first touch registered with OrbitControls, even when it is editing a part or pin.
      // The second finger then joins the same gesture instead of starting another edit.
      if (e.pointerType === "touch") {
        touchPointers.add(e.pointerId);
        if (touchPointers.size > 1 || multiTouchCamera) {
          chipTaps.cancel();
          multiTouchCamera = true;
          endDrag(null, true);
          setCameraGestureEnabled(controls, false, true);
          cancelCameraFlight();
          return;
        }
      } else chipTaps.cancel();
      const build = building();
      controls.mouseButtons = build ? { ...BUILD_MOUSE } : { ...VIEW_MOUSE };
      if (build && e.button === 0 && e.altKey) controls.mouseButtons.LEFT = THREE.MOUSE.ROTATE;
      controls.enabled = interactive;
      cancelCameraFlight();
      ptr = { clientX: e.clientX, clientY: e.clientY, shiftKey: e.shiftKey };
      if (!build) {
        chipTaps.cancel();
        const id = pickAny(e);
        const part = id ? partOf(id) : undefined;
        const inputAction = part ? inputControlAt(part, e) : null;
        if (id && !engine.inputIsDriven(id) && e.button === 0 && inputAction === "press") {
          setUserInput(id, 1);
          startOwnDrag(e, { t: "press", id });
        } else drag = { t: "cam", sx: e.clientX, sy: e.clientY, button: e.button, inputAction };
        return;
      }
      if (e.button !== 0 || e.altKey) {
        chipTaps.cancel();
        drag = { t: "cam", sx: e.clientX, sy: e.clientY, button: e.button };
        return;
      }
      if (placing) {
        chipTaps.cancel();
        const key = placeHere(e);
        startOwnDrag(e, { t: "place", last: key });
        return;
      }
      const end = !e.shiftKey ? wireEndAt(e) : null;
      const pin = pinAt(e, startPinRadius(e));
      const body = pickAny(e);
      // The second tap keeps the first chip's identity if a contextual panel shifts its body.
      // Initial port gestures keep their normal priority over body selection.
      const touchChip = e.pointerType === "touch" && !inputSelectionModifier(e) && !end && !pin
        ? chipTaps.begin(e, body ? canEnterPart(body) ? body : false : null, chipTapContext()) : null;
      if (e.pointerType === "touch" && !touchChip) chipTaps.cancel();
      if (end && !touchChip) {
        const wire = activeCircuit().wires.find((candidate) => candidate.id === end.wire)!;
        const fixed = wire[end.end === "from" ? "to" : "from"];
        const from = pins().find((pin) => pin.part === fixed.part && pin.pin === fixed.pin);
        if (from) {
          sfx("pick");
          startOwnDrag(e, { t: "wire", origin: activeCircuit(), from, target: null, cur: { x: end.pin.x, y: end.pin.y }, departed: true, reattach: { wire: wire.id, end: end.end } });
          updateWireDrag(e);
          return;
        }
      }
      if (pin && !touchChip && pin.dir === "in" && editor.get().tool !== "wire") {
        const wire = activeCircuit().wires.find(w => w.to.part === pin.part && w.to.pin === pin.pin);
        const from = wire && pins().find(p => p.part === wire.from.part && p.pin === wire.from.pin);
        if (wire && from) {
          sfx("pick");
          startOwnDrag(e, { t: "wire", origin: activeCircuit(), from, target: null, cur: { x: pin.x, y: pin.y }, departed: true, reattach: { wire: wire.id, end: "to" } });
          updateWireDrag(e);
          return;
        }
      }
      if (pin && !touchChip) {
        sfx("pick");
        startOwnDrag(e, { t: "wire", origin: activeCircuit(), from: pin, target: null, cur: { x: pin.x, y: pin.y } });
        updateWireDrag(e);
        return;
      }
      const id = touchChip ?? body;
      if (id) {
        const s = editor.get();
        const part = partOf(id);
        const inputAction = part ? inputControlAt(part, e) : null;
        if (!engine.inputIsDriven(id) && inputAction === "press") {
          setUserInput(id, 1);
          sfx("click");
          startOwnDrag(e, { t: "press", id });
          return;
        }
        const before = s.selection;
        let sel = s.selection;
        let shiftToggle: string | undefined;
        if (e.shiftKey) {
          if (selSet.has(id)) shiftToggle = id;
          else sel = [...sel, id];
        } else if (!selSet.has(id)) sel = [id];
        if (!inputAction || engine.inputIsDriven(id)) editor.set({ selection: sel });
        const { origin, vias } = captureSelectionMove(activeCircuit(), sel);
        const g0 = gridAt(e, partPlane) ?? { x: 0, y: 0 };
        startOwnDrag(e, {
          t: "part",
          originalRotation: part?.rot ?? 0,
          id,
          sx: e.clientX,
          sy: e.clientY,
          moved: false,
          g0,
          origin,
          vias,
          shiftToggle,
          inputAction,
          before,
          dx: 0,
          dy: 0,
        });
        return;
      }
      const g = gridAt(e, floorPlane0);
      const wid = wireAtScreen(e);
      if (wid) {
        if (editor.get().tool === "wire" && !e.shiftKey) {
          const branch = branchTarget(e), wire = activeCircuit().wires.find(w => w.id === wid);
          const source = wire && pins().find(p => p.part === wire.from.part && p.pin === wire.from.pin);
          if (branch && source) {
            startOwnDrag(e, { t: "wire", origin: activeCircuit(), from: { ...source, ...branch.point }, target: null, cur: branch.point, originBranch: branch });
            return;
          }
        }
        const selected = editor.get().selection;
        editor.set({ selection: e.shiftKey ? selected.includes(wid) ? selected.filter((id) => id !== wid) : [...selected, wid] : [wid] });
        sfx("click");
        if (e.shiftKey) return;
        const segment = wireSegmentAt(wid, e);
        const wire = activeCircuit().wires.find((candidate) => candidate.id === wid);
        const a = wire && pins().find((pin) => pin.part === wire.from.part && pin.pin === wire.from.pin);
        const b = wire && pins().find((pin) => pin.part === wire.to.part && pin.pin === wire.to.pin);
        const g0 = segment && gridAt(e, segment.plane);
        if (wire && segment && a && b && g0) startOwnDrag(e, {
          t: "seg", wire: wid, k: segment.k, pts: segment.points, horiz: segmentIsHorizontal(segment.points, segment.k),
          a: { pos: { x: a.x, y: a.y }, dir: { x: a.dx, y: a.dy } },
          b: { pos: { x: b.x, y: b.y }, dir: { x: b.dx, y: b.dy } },
          origVia: wire.via, plane: segment.plane, g0, sx: e.clientX, sy: e.clientY, moved: false, last: 0,
        });
        return;
      }
      if (e.shiftKey && g) {
        startOwnDrag(e, { t: "box", a: g, b: g, base: editor.get().selection });
        return;
      }
      // empty floor: OrbitControls pans; a plain click clears the selection (see onUp)
      drag = { t: "cam", sx: e.clientX, sy: e.clientY, button: 0 };
      setCursor();
    };

    const updateWireDrag = (e: { clientX: number; clientY: number }) => {
      if (drag?.t !== "wire") return;
      const d = drag;
      const from = d.from;
      const ok = (p: PinPick) => canConnect(from, p);
      const g = gridAt(e, pinPlane);
      if (!g) return;
      d.cur = g;
      const movedPixels = Math.hypot(g.x - from.x, g.y - from.y) / gridPerPx(g);
      if (movedPixels > 16) d.departed = true;
      const candidate = (p: PinPick) => d.departed || p.part !== from.part || p.pin !== from.pin;
      let target = d.departed || movedPixels > 3 ? pinAt(e, PORT_ACQUISITION_PX, candidate) : null;
      if (!target && (d.departed || movedPixels > 3)) {
        // A direct pin hit stays authoritative, even when invalid. Only an empty body hit can
        // choose a nearby compatible port; when none matches, retain its nearest invalid port.
        const id = pickAny(e);
        if (id && (d.departed || id !== from.part)) {
          const bodyPins = pins().filter((p) => p.part === id && candidate(p));
          target = nearestPin(bodyPins, g.x, g.y, 99, ok) ?? nearestPin(bodyPins, g.x, g.y, 99);
        }
      }
      const { project, circuitId } = live.current;
      const circuit = project.circuits[circuitId]!;
      d.branch = null;
      if (!target && from.dir === "in" && !d.reattach) {
        const branch = branchTarget(e), wire = branch && circuit.wires.find(w => w.id === branch.wire);
        const source = wire && pins().find(p => p.part === wire.from.part && p.pin === wire.from.pin);
        if (branch && source) { d.branch = branch; target = { ...source, ...branch.point }; }
      }
      const previewKey = JSON.stringify([from.part, from.pin, target?.part, target?.pin]);
      if (previewKey !== wirePreviewKey || layoutRevision(project) !== wirePreviewLayout) {
        wirePreviewKey = previewKey;
        wirePreviewLayout = layoutRevision(project);
        const state = previewWire(project, circuit, from, target, d.reattach);
        d.tone = connectionTone(state.assessment);
        setWirePreview(state);
      }
      const tone = d.tone ?? connectionTone(null);
      if (target?.part !== d.target?.part || target?.pin !== d.target?.pin) {
        if (target) sfx("tick");
      }
      d.target = target;
      syncHint();
      const feedbackOwner = target?.part === from.part ? circuit.parts.find(part => part.id === from.part) : undefined;
      const branch = d.branch ?? d.originBranch, input = d.branch ? from : target;
      const preview = branch && input?.dir === "in" ? wireBranchLeg(branch, branchPin(input)) : previewRoute(from, target, g, feedbackOwner ? partBounds(feedbackOwner, project) : undefined);
      fx.setBelt(preview, tone);
      const rings = pins()
        .filter(ok)
        .map((p) => ({ x: p.x, y: p.y, dir: p.dir, strong: p === target, tone: p === target ? tone : "neutral" as WireTone }));
      if (target && !ok(target)) rings.push({ x: target.x, y: target.y, dir: target.dir, strong: true, tone });
      if (!target || target.part !== from.part || target.pin !== from.pin) rings.push({ x: from.x, y: from.y, dir: from.dir, strong: true, tone: "neutral" });
      fx.setRings(rings);
    };

    const processDrag = (e: { clientX: number; clientY: number; shiftKey: boolean }) => {
      const d = drag;
      if (!d) return;
      if (d.t === "wire") updateWireDrag(e);
      else if (d.t === "seg") {
        if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 4) return;
        const g = gridAt(e, d.plane);
        if (!g) return;
        if (!d.moved) { d.moved = true; beginGesture(); }
        const { delta, via } = draggedSegmentVia(d, d.horiz ? g.y - d.g0.y : g.x - d.g0.x);
        if (delta !== d.last) { d.last = delta; setWireViaLive(d.wire, via); }
      } else if (d.t === "place") {
        const r = placeRect(e);
        if (r) {
          if (placing) fx.setGhost(ghostSpec(placing, r));
          const key = `${r.x},${r.y}`;
          if (key !== stampedAt) fx.hideGhost(false);
          fx.moveGhost(r.x, r.y, r.ok);
          // paint: keep stamping while dragging across free cells
          if (key !== d.last && r.ok) d.last = placeHere(e);
        }
      } else if (d.t === "box") {
        const g = gridAt(e, floorPlane0);
        if (!g) return;
        d.b = g;
        fx.setBox({ x0: d.a.x, y0: d.a.y, x1: g.x, y1: g.y });
        editor.set({
          selection: [...new Set([...d.base, ...rectsInBox(dyn.rects, d.a.x, d.a.y, g.x, g.y)])],
        });
      } else if (d.t === "part") {
        if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 5) return;
        if (!d.origin.size) return;
        const g = gridAt(e, partPlane);
        if (!g) return;
        const dx = Math.round(g.x - d.g0.x);
        const dy = Math.round(g.y - d.g0.y);
        if (!d.moved) {
          d.moved = true;
          if (d.inputAction && !d.before.includes(d.id)) editor.set({ selection: [d.id] });
          beginGesture();
          const now = performance.now();
          for (const id of d.origin.keys()) anims.set(id, { kind: "lift", t0: now });
          sfx("pick");
          setHover(null);
          fx.setRings([]);
          syncHint();
          setCursor();
        }
        const canAttach = d.origin.size === 1 && ["led", "probe", "hex"].includes(partOf(d.id)?.kind ?? "");
        if (dx === d.dx && dy === d.dy && !canAttach) return;
        d.dx = dx;
        d.dy = dy;
        liveEdit((c) => {
          const moved = applySelectionMove(c, d, dx, dy);
          return d.attachment ? { ...moved, parts: moved.parts.map(p => p.id === d.id ? { ...p, rot: d.originalRotation } : p) } : moved;
        });
        d.attachment = null;
        if (canAttach) {
          const hit = visibleWireTarget(e), c = activeCircuit(), part = c.parts.find(p => p.id === d.id);
          if (hit && part) {
            const scene = { ...hit.scene, wires: [hit.wire] };
            d.attachment = planIndicatorAttachment(c, editor.get().project, part, hit.point, 1, scene);
          }
        }
        if (d.attachment) {
          const plan = d.attachment;
          liveEdit(c => ({ ...c, parts: c.parts.map(p => p.id === plan.part.id ? plan.part : p) }));
          fx.setBelt(plan.leg, "ready");
        } else fx.setBelt(null);
      }
    };

    const endDrag = (e: PointerEvent | null, cancel = false) => {
      if (cancel) chipTaps.cancel();
      const d = drag;
      drag = null;
      restoreLiftedWire();
      setCameraGestureEnabled(controls, false, false);
      controls.enabled = interactive;
      if (!d) return;
      drawRequested = true;
      if (d.t === "press") setUserInput(d.id, 0);
      else if (d.t === "wire") {
        setWirePreview(null);
        wirePreviewKey = "";
        wirePreviewLayout = null;
        fx.setBelt(null);
        fx.setRings([]);
        if (!cancel && d.target && d.origin === activeCircuit()) {
          const branch = d.branch ?? d.originBranch, input = d.branch ? d.from : d.target;
          const via = branch && input.dir === "in" ? wireBranchVia(branch, branchPin(input)) : undefined;
          if (dropWire(d, via)) sfx("connect");
          else if (!d.reattach && e) {
            const plan = insertWidthAdapter(activeCircuit(), editor.get().project, d.from, d.target);
            const rect = renderer.domElement.getBoundingClientRect();
            if (plan) setFitOffer({ sx: e.clientX - rect.left, sy: e.clientY - rect.top, a: d.from, b: d.target, kind: plan.kind });
          }
        }
      } else if (d.t === "seg") {
        if (d.moved) {
          if (cancel) cancelGesture();
          else { endGesture(); sfx("drop"); }
        }
      } else if (d.t === "box") fx.setBox(null);
      else if (d.t === "part") {
        if (d.moved) {
          if (cancel) { cancelGesture(); anims.clear(); }
          else {
            if (d.attachment) liveEdit(c => applyIndicatorAttachment(c, d.attachment!, uid("w_")));
            endGesture();
          }
          fx.setBelt(null);
          const now = performance.now();
          if (!cancel) {
            for (const id of d.origin.keys()) anims.set(id, { kind: "land", t0: now });
            sfx("drop");
          }
        } else if (e && !cancel) {
          if (d.shiftToggle)
            editor.set((s) => ({ selection: s.selection.filter((x) => x !== d.shiftToggle) }));
          const part = partOf(d.id);
          if(part?.kind==="screen"&&part.id==="display")inspectDisplay(e);
          if (part?.kind === "switch" && !engine.inputIsDriven(part.id) && d.inputAction === "toggle" && !inputSelectionModifier(e)) {
            setUserInput(part.id, engine.getInput(part.id) ^ 1);
            sfx(engine.getInput(part.id) ? "on" : "off");
            // Flipping a switch is not a request to inspect it: the panel stays as it was.
            editor.set({ selection: d.before });
          } else if (part?.kind === "number" && !engine.inputIsDriven(part.id) && (d.inputAction === 1 || d.inputAction === -1) && inputControlAt(part, e) === d.inputAction) {
            const bits = Number(propsOf(part).bits ?? 4);
            setUserInput(
              part.id,
              (engine.getInput(part.id) + d.inputAction + 2 ** bits) % 2 ** bits,
            );
            sfx("click");
            numberDevices.get(part.id)?.press(d.inputAction, markDirty);
            editor.set({ selection: d.before });
          }
        }
      } else if (
        d.t === "cam" &&
        e &&
        !cancel &&
        Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 5
      ) {
        if (d.button === 0 && building() && !e.altKey) {
          if (editor.get().selection.length) editor.set({ selection: [] });
        } else if (d.button === 2 && placing) cancelPlacing();
        else if (!building() && d.button === 0) {
          // view-only modes (board): click switches / number inputs
          const id = pickAny(e);
          const kind = id ? kindOf(id) : undefined;
          if(kind==="screen"&&id==="display")inspectDisplay(e);
          if (id && kind === "switch" && !engine.inputIsDriven(id) && d.inputAction === "toggle" && !inputSelectionModifier(e)) setUserInput(id, engine.getInput(id) ^ 1);
          if (id && kind === "number") {
            const selection = editor.get().selection;
            editor.set({ selection: e.shiftKey ? selection.includes(id) ? selection.filter((key) => key !== id) : [...selection, id] : [id] });
          }
        }
      }
      syncHint();
      setCursor();
      ptrDirty = true;
    };

    const onMove = (e: PointerEvent) => {
      if (!interactive) return;
      if (e.pointerType === "touch") chipTaps.move(e);
      if (multiTouchCamera) return;
      ptr = { clientX: e.clientX, clientY: e.clientY, shiftKey: e.shiftKey };
      ptrDirty = true;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") touchPointers.delete(e.pointerId);
      if (multiTouchCamera) {
        if (!touchPointers.size) multiTouchCamera = false;
        return;
      }
      if (drag && ptr)
        processDrag({ clientX: e.clientX, clientY: e.clientY, shiftKey: e.shiftKey });
      const chipTap = e.pointerType === "touch" && drag?.t === "part" && !drag.moved && canEnterPart(drag.id);
      endDrag(e);
      if (e.pointerType === "touch") {
        const id = chipTap ? chipTaps.end(e, chipTapContext()) : null;
        if (!chipTap) chipTaps.cancel();
        if (id && canEnterPart(id)) openPart(id);
      }
    };
    const onCancel = (e: PointerEvent) => {
      touchPointers.delete(e.pointerId);
      if (!touchPointers.size) multiTouchCamera = false;
      endDrag(null, true);
    };
    const onBlur = () => endDrag(null, true);
    const onLeave = () => {
      if (drag) return;
      drawRequested = true;
      ptr = null;
      traceWire(null);
      setHover(null);
      fx.setRings(building() ? selectedEndRings() : []);
      if (placing) { fx.setGhost(null); fx.setBelt(null); }
    };
    const onEnter = () => {
      drawRequested = true;
      if (placing && building()) fx.setGhost(ghostSpec(placing));
    };
    const onDbl = (e: MouseEvent) => {
      // Some browsers synthesize a mouse dblclick after touch; the pointer path already
      // handled it and may now be showing a different chip at the same screen location.
      if (chipTaps.suppressMouse(e)) return;
      if (placing) return;
      const id = pickAny(e);
      if (id && canEnterPart(id)) diveInto(id, () => openPart(id));
      else if (id && !clickable(id, e)) focusPart(id);
      else if (!id) reframe();
    };
    const onContext = (e: MouseEvent) => e.preventDefault();
    const onWheel = () => { chipTaps.cancel(); traceWire(null); };

    /** Per frame: hover (part, pin, ghost) and the active drag, from the latest pointer. */
    const processPointer = () => {
      if (!ptrDirty) return;
      ptrDirty = false;
      if (!ptr) return;
      if (drag || !building() || placing) traceWire(null);
      if (drag) {
        processDrag(ptr);
        return;
      }
      if (!building()) {
        setHover(pickAny(ptr));
        setCursor(clickable(hovered, ptr) ? "click" : "");
        return;
      }
      if (placing) {
        const r = placeRect(ptr);
        if (r) {
          fx.setGhost(ghostSpec(placing, r));
          const input = r.branch ? placedPins({ id: "preview", kind: placing.kind, x: r.x, y: r.y, rot: r.rotation, props: r.props }, editor.get().project)[0] : null;
          fx.setBelt(r.branch && input ? wireBranchLeg(r.branch, input) : null, "ready");
          if (`${r.x},${r.y}` !== stampedAt) {
            stampedAt = "";
            fx.hideGhost(false);
          }
          fx.moveGhost(r.x, r.y, r.ok);
        }
        setHover(null);
        fx.setRings([]);
        setCursor();
        return;
      }
      const pin = pinAt(ptr, startPinRadius(ptr));
      const id = pin ? pin.part : pickAny(ptr);
      const pinChanged = pin?.part !== pinTip?.part || pin?.pin !== pinTip?.pin;
      pinTip = pin;
      if (pinChanged) lastTip = "";
      setHover(id);
      if (pinChanged) updateTip();
      // the hovered part shows its pins so you can see where belts plug in
      if (id)
        fx.setRings(
          pins()
            .filter((p) => p === pin)
            .map((p) => ({ x: p.x, y: p.y, dir: p.dir, strong: p === pin }))
            .concat(selectedEndRings()),
        );
      else fx.setRings(selectedEndRings());
      let over: "pin" | "part" | "click" | "wire" | "" = pin
        ? "pin"
        : id
          ? clickable(id, ptr)
            ? "click"
            : "part"
          : "";
      const wire = !id ? wireAtScreen(ptr) : null;
      traceWire(wire);
      if (wire) over = "wire";
      setCursor(over);
    };

    /** Keys that mean something special while building in 3D (the rest are the editor's). */
    const onKey = (e: KeyboardEvent) => {
      if (!interactive || e.defaultPrevented || e.isComposing) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='dialog'], [aria-modal='true']")) return;
      if (editor.get().palette || editor.get().shortcuts) return;
      const k = e.key.toLowerCase();
      if (k === "escape") setFitOffer(null);
      const zoomKey = (e.metaKey || e.ctrlKey) && ["=", "+", "-"].includes(k);
      const fitSelection = !e.metaKey && !e.ctrlKey && e.shiftKey && (e.code === "Digit2" || e.key === "@");
      if (zoomKey || fitSelection) {
        e.preventDefault();
        e.stopImmediatePropagation();
        cameraAction(fitSelection ? "selection" : k === "-" ? "out" : "in");
        return;
      }
      if (!building()) return;
      if (k === "escape" && drag && drag.t !== "cam") {
        e.preventDefault();
        e.stopImmediatePropagation();
        endDrag(null, true);
        return;
      }
      if (!placing || e.metaKey || e.ctrlKey) return;
      if (k === "r") {
        e.preventDefault();
        e.stopImmediatePropagation();
        rotatePlacing(e.shiftKey ? -1 : 1);
      } else if (k === "escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        cancelPlacing();
      }
    };

    /** Parts dragged from the parts panel land where they are dropped (instead of jumping to 2D). */
    const onDragOver = (e: DragEvent) => {
      if (!building() || !e.dataTransfer?.types.includes(DND_TYPE)) return;
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = "copy";
    };
    const onDrop = (e: DragEvent) => {
      if (!building()) return;
      const raw = e.dataTransfer?.getData(DND_TYPE);
      if (!raw) return;
      e.preventDefault();
      e.stopPropagation();
      const { kind, chip } = JSON.parse(raw) as { kind: string; chip?: string };
      const g = gridAt(e, floorPlane0);
      if (!g) return;
      const r = ghostRect(kind, chip, 0, g.x, g.y);
      addPart(kind, r.x, r.y, kind === "chip" ? { circuit: chip! } : {});
      sfx("drop");
    };

    if (interactive) {
      el.addEventListener("pointerdown", onDownCapture, { capture: true });
      renderer.domElement.addEventListener("pointerup", onUp);
      renderer.domElement.addEventListener("pointercancel", onCancel);
      renderer.domElement.addEventListener("pointermove", onMove);
      renderer.domElement.addEventListener("pointerleave", onLeave);
      renderer.domElement.addEventListener("pointerenter", onEnter);
      renderer.domElement.addEventListener("dblclick", onDbl);
      renderer.domElement.addEventListener("wheel", onWheel, { passive: true });
      renderer.domElement.addEventListener("contextmenu", onContext);
      el.addEventListener("dragover", onDragOver);
      el.addEventListener("drop", onDrop);
      window.addEventListener("keydown", onKey, { capture: true });
      window.addEventListener("blur", onBlur);
    }

    /** Lift / drop / land animations, applied on top of the parts' resting transforms. */
    const animM = new THREE.Matrix4();
    const animT = new THREE.Matrix4();
    const runAnims = (now: number, dt: number) => {
      const byId = anims.size > 8 ? new Map(dyn.rects.map((x) => [x.id, x])) : null;
      for (const [id, a] of anims) {
        const r = byId ? byId.get(id) : dyn.rects.find((x) => x.id === id);
        if (!r) {
          if (a.kind !== "lift") anims.delete(id);
          continue;
        }
        // animation time advances at most ~1.5 frames per frame, so a hitch (shader compile on the
        // first part of a kind) never swallows the drop
        const ms = (a.ms = a.ms === undefined ? 0 : a.ms + Math.min(dt * 1000, 24));
        let pose: { y: number; sx: number; sy: number; impact: boolean; done: boolean };
        if (a.kind === "lift")
          pose = {
            y: Math.min(1, ms / 90) * 0.07 + Math.sin(now / 200) * 0.006,
            sx: 1,
            sy: 1,
            impact: false,
            done: false,
          };
        else if (a.kind === "land") pose = dropPose(DROP_FALL - 80 + ms * 1.4, 0.07);
        else pose = dropPose(ms);
        // Editor components remain seated on the board; only their mechanisms move.
        if (reducedMotion || (interactive && !workshop)) pose = { y: 0, sx: 1, sy: 1, impact: false, done: true };
        const cx = ((r.x1 - r.x0) * S) / 2;
        const cz = ((r.y1 - r.y0) * S) / 2;
        animM
          .makeTranslation(cx, pose.y, cz)
          .multiply(animT.makeScale(pose.sx, pose.sy, pose.sx))
          .multiply(animT.makeTranslation(-cx, 0, -cz));
        if (pose.done) {
          batches.setPartLocal(id, null);
          const h = holders.get(id);
          if (h) h.matrixAutoUpdate = true;
          anims.delete(id);
          continue;
        }
        batches.setPartLocal(id, animM);
        const h = holders.get(id);
        if (h) {
          h.matrixAutoUpdate = false;
          h.matrix.makeTranslation(h.position.x, h.position.y, h.position.z).multiply(animM);
          h.matrixWorldNeedsUpdate = true;
        }
        if (pose.impact && !a.dusted) {
          a.dusted = true;
          const big = a.kind === "drop";
          fx.puff(
            ((r.x0 + r.x1) / 2) * S,
            ((r.y0 + r.y1) / 2) * S,
            Math.max(r.x1 - r.x0, r.y1 - r.y0) * S * (big ? 0.6 : 0.45),
            now,
          );
        }
      }
    };

    /* ---------- Loop ---------- */

    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const riseCurve = (t: number) => (t === 1 ? 1 : 1 - Math.pow(1 - t, 3) * Math.cos(t * 4));
    const dummy = new THREE.Object3D();
    const smp = { x: 0, y: 0, dx: 1, dy: 0, h: 0 };
    const rgb: [number, number, number] = [0, 0, 0];
    const tipPos = new THREE.Vector3();
    /** The hover card's highest allowed top: below the editor's top bar, which may overlap the stage. */
    let tipTop = 8;
    const measureTipTop = () => {
      const bar = el.closest(".editor")?.querySelector(".topbar, .cs-game-bar")?.getBoundingClientRect();
      tipTop = Math.max(8, (bar ? bar.bottom - el.getBoundingClientRect().top : 0) + 8);
    };
    measureTipTop();
    const showJunctionFace = (id: string, visible: boolean) => {
      const gate = dyn.gates.find((candidate) => candidate.id === id);
      if (!gate?.decal) return;
      gate.junctionHidden = visible;
      if (gate.instrumentActive) return;
      batches.setShown(gate.decal[0], gate.decal[1], !visible);
    };
    let raf = 0;
    let compiled = false;
    let started = false;
    let lastNow = performance.now();
    let lastBeacon = 0;
    let lastDraw = 0;
    let frame = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) {
        lastNow = now;
        return;
      }
      // CPU rasterizers need time for native input and simulation between frames.
      if (softwareGraphics && now - lastDraw < 1000 / 30) return;
      lastDraw = now;
      // shaders compile in the background first (the 2D canvas stays visible meanwhile), then the
      // camera move starts from its first frame
      if (!compiled) {
        lastNow = now;
        return;
      }
      if (!started) {
        started = true;
        if (poseAnim) poseAnim.t0 = now;
        if (anim) anim.t0 = now;
        builtAt = builtAt > 0 ? now : builtAt;
      }
      // OrbitControls reports real camera/damping changes. Keep its cheap update alive so an
      // otherwise sleeping scene still follows native pan, orbit, wheel and touch gestures.
      const cameraChanged = !poseAnim && !anim && controls.update();
      if (hoverWire && (cameraChanged || poseAnim || anim)) traceWire(null);
      // Reduced motion has no ambient signal travel. Once its explicit changes are painted,
      // skip expensive layout, instance writes and WebGL work until another change arrives.
      // Workshop and ordinary motion retain their continuous animation loop.
      if (interactive && reducedMotion && !workshop && frame >= 2 &&
        !drawRequested && !dirty && !cameraChanged && !poseAnim && !anim && !ptrDirty &&
        !anims.size && !dyn.risers.length && batches.isSettled) {
        lastNow = now;
        perf.idleSkips++;
        return;
      }
      const elapsedMs = Math.max(0, now - lastNow);
      const dt = Math.min(0.1, elapsedMs / 1000);
      lastNow = now;
      perf.frameMs += (elapsedMs - perf.frameMs) * 0.1;
      frame++;
      if (poseAnim) stepPose(now);
      else if (anim) {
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
      }
      if (notePlanes.length) {
        noteLayout.setCamera(camera, el.clientWidth, el.clientHeight);
        for (const note of notePlanes) noteLayout.layout(note);
      }
      syncCameraAvailability();
      // Advance existing explanations before observing this frame's new engine
      // values, so a freshly captured packet starts at its actual source.
      if (teachingActive) teachingClock.advance(now);
      if (signalEnabled && currentMode !== "pcb" && signalDetail === "all") {
        camera.updateMatrixWorld();
        signalViewMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        if (!observedSignalView.equals(signalViewMatrix)) dirty = true;
      }
      const pixelsPerGrid =
        camera === ortho
          ? (el.clientHeight * ortho.zoom * S) / (ortho.top - ortho.bottom)
          : (el.clientHeight * S) /
            (2 *
              Math.max(0.01, camera.position.distanceTo(controls.target)) *
              Math.tan(THREE.MathUtils.degToRad(persp.fov / 2)));
      const overview = showPackageOverview(pixelsPerGrid, packageOverview);
      if (overview !== packageOverview) {
        packageOverview = overview;
        setPinDetail(!overview);
        dirty = true;
      }
      if (dirty) refresh();
      for (const relay of dyn.relays) if (relay.view.advance(dt, reducedMotion)) drawRequested = true;
      for (const hardware of dyn.hardware) if (hardware.view.advance(dt)) drawRequested = true;
      syncInstrumentDetail();
      // Geometry detail follows projected size: tiny gates and cable cross-sections do not need
      // thousands of invisible bores/bevels. Restore the same detailed meshes when zooming in.
      const bodyDetailChanged = batches.updateDetail(camera, el.clientHeight);
      const wireDetailChanged = beltBatches.updateDetail(camera, el.clientHeight);
      if (bodyDetailChanged || wireDetailChanged) drawRequested = true;
      const explainClose = signalEnabled && currentMode !== "pcb" && pixelsPerGrid >= 9;
      // Ribbon strands only when each one is clearly wider than a pixel; otherwise one solid blue cable.
      const strandsVisible = pixelsPerGrid / G * 0.8 >= 3.2;
      for (const key of ["ribbon-core", "ribbon-strand"]) {
        const mesh = beltBatches.map.get(key)?.mesh;
        if (mesh && mesh.visible !== strandsVisible) { mesh.visible = strandsVisible; drawRequested = true; }
      }
      const teachingVisible =
        !workshop &&
        signalMotionAllowed(explainClose, reducedMotion, document.hidden) &&
        (!signalTracks || signalTracks.size > 0);
      if (teachingVisible) {
        if (!teachingActive) teachingClock.rebase(now);
      } else if (teachingActive) resetTeachingTrace(now);
      teachingActive = teachingVisible;
      if (explainClose) signalProjection.setCamera(camera, el.clientWidth, el.clientHeight);
      // Gate faces stay the board's symbol; the inner wiring is one click away in the inspector.
      junctionFaces.layout(false, camera, pixelsPerGrid, anims, showJunctionFace);
      if (signalOcclusionsDirty) {
        signalOcclusions = canvasOcclusions(el);
        signalOcclusionsDirty = false;
      }
      signalLabels.layout(explainClose, signalProjection.project, el.clientWidth, el.clientHeight,
        (id, pin) => junctionFaces.explains(id, pin), signalOcclusions);
      syncSelectionBounds();
      // A net has one value everywhere: nothing travels along a cable. Only the workshop's
      // delivery belts carry items (above); the board shows signals by cable colour alone.
      signalSamples.length = 0;
      conveyorSamples.length = 0;
      breakoutSamples.length = 0;
      processPointer();
      // parts rise out of the board after a rebuild
      const since = now - builtAt;
      if (dyn.risers.length) {
        let busy = false;
        for (const r of dyn.risers) {
          const t = reducedMotion || (interactive && !workshop) ? 1 : Math.min(1, Math.max(0, (since - r.delay) / 420));
          if (t < 1) busy = true;
          r.obj.scale.y = Math.max(0.001, riseCurve(t));
        }
        if (!busy) dyn.risers = [];
      }
      batches.rise(reducedMotion || (interactive && !workshop) ? Infinity : since, riseCurve);
      if (anims.size) runAnims(now, dt);
      fx.update(now, dt, reducedMotion);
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
      bitPackets.visible = busPackets.visible = workshop && !signalEnabled && !reducedMotion;
      popMesh.visible = workshop && !reducedMotion;
      if (
        flowSim &&
        signalMotionAllowed(workshop || signalEnabled, reducedMotion, document.hidden)
      ) {
        let nb = 0;
        let nbus = 0;
        const arrivals = flowSim.step(packetTime(now), (p, d, prog) => {
          const t = tracks[p.track]!;
          sampleTrack(t, d, smp);
          // Historical packet delivery is a factory/trace concept. Live teaching markers
          // use current net values below, so an old 1 cannot contradict an already-low gate.
          if (signalEnabled) return;
          const bus = t.width > 1;
          const born = Math.min(1, (now - p.t0) / 160);
          const fade = Math.min(1, ((1 - prog) * t.len) / 0.7);
          dummy.position.set(
            smp.x * S,
            smp.h * S +
              (bus ? 0.037 : 0.033 + Math.abs(Math.sin((now - p.t0) / 140)) * 0.006),
            smp.y * S,
          );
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
      if ((reducedMotion || frame % 6 === 0) && dyn.tags.length) {
        const close =
          camera === ortho
            ? ortho.zoom > 1.9
            : camera.position.distanceTo(controls.target) < radius * 1.2;
        const reach = radius * 1.1;
        for (const sp of dyn.tags)
          sp.visible =
            close && (camera === ortho || sp.position.distanceTo(camera.position) < reach);
      }
      // heat cools and pulses / sparks move between engine changes
      if (physicsOn()) {
        if (heatMeter.warm && frame % 6 === 0) {
          physics.setHeat(dyn.rects, editor.get().timingView ? heatMeter.read(now) : NO_HEAT);
          drawRequested = true;
        }
        if (physics.frame(now, reducedMotion)) drawRequested = true;
      }
      // A wire has no fixed centre. Keep its reading beside the pointer.
      if (hoverWire && ptr && tipRef.current && !hovered) {
        const tip = tipRef.current;
        const rect = el.getBoundingClientRect();
        const x = Math.max(8, Math.min(rect.width - tip.offsetWidth - 8, ptr.clientX - rect.left - tip.offsetWidth / 2));
        const y = ptr.clientY - rect.top;
        tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y > tipTop + tip.offsetHeight + 16 ? y - tip.offsetHeight - 16 : y + 18)}px)`;
      } else if (hovered && tipRef.current) {
        const r = dyn.rects.find((x) => x.id === hovered);
        if (r) {
          // Above the part when there is room; below it near the top bar; never off the sides.
          const tip = tipRef.current;
          tipPos.set(((r.x0 + r.x1) / 2) * S, r.top + 0.08, r.y0 * S).project(camera);
          const x = ((tipPos.x + 1) / 2) * el.clientWidth;
          let y = ((1 - tipPos.y) / 2) * el.clientHeight - 10 - tip.offsetHeight;
          if (y < tipTop) {
            tipPos.set(((r.x0 + r.x1) / 2) * S, 0, r.y1 * S).project(camera);
            y = ((1 - tipPos.y) / 2) * el.clientHeight + 14;
          }
          const half = tip.offsetWidth / 2;
          const cx = Math.min(el.clientWidth - half - 8, Math.max(half + 8, x));
          tip.style.transform = `translate(${Math.round(cx - half)}px, ${Math.round(y)}px)`;
        }
      }
      let reserved:ReturnType<typeof placeCables>|undefined;
      if(cableLayer.current){
        const width=el.clientWidth,height=el.clientHeight;
        reserved=placeCables(cableLayer.current,cableView.current.groups,p=>{
          wirePoint.set(p.x*S,cableHeight+.014,p.y*S).project(camera);
          return {x:(1+wirePoint.x)*width/2,y:(1-wirePoint.y)*height/2};
        });
      }
      if (readings.current) {
        const viewport = projectWires();
        if (live.current.repair) placeRepair(readings.current,live.current.repair,p=>{
          wirePoint.set(p.x*S,.03,p.y*S).project(camera);
          return {x:(1+wirePoint.x)*viewport.width/2,y:(1-wirePoint.y)*viewport.height/2};
        });
        // Keep names upright at fit zoom. Anchor to the projected silhouette
        // so an orbit never puts a label underneath its own component.
        placeReadings(readings.current, projectedRoutes, (id, below) => {
          const box = dyn.rects.find(r => r.id === id);
          if (!box) return;
          let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
          for (const x of [box.x0, box.x1]) for (const z of [box.y0, box.y1]) for (const h of [0, box.top]) {
            wirePoint.set(x * S, h, z * S).project(camera);
            if (wirePoint.z > 1 || wirePoint.z < -1) return;
            const px = (1 + wirePoint.x) * viewport.width / 2;
            const py = (1 - wirePoint.y) * viewport.height / 2;
            left = Math.min(left, px);
            right = Math.max(right, px);
            top = Math.min(top, py);
            bottom = Math.max(bottom, py);
          }
          return { x: (left + right) / 2, y: below ? bottom + 12 : top - 12 };
        },reserved);
      }
      perf.cpuMs += (performance.now() - now - perf.cpuMs) * 0.1;
      drawRequested = false;
      // Outside the board, render straight to the canvas: blending then happens in sRGB, exactly like the
      // 2D canvas composites its translucent paint (lanes, halos, text edges). The board keeps its bloom.
      // the title-screen showcase gets a gentle bloom so lit traces glow; the editor stays exact
      if (lite || currentMode !== "pcb") renderer.render(scene, camera);
      else composer.render();
      if (!perf.draws) perf.firstDrawAt = performance.now();
      perf.draws++;
      // the first frame is on screen: the 2D canvas kept underneath can go
      if (interactive && frame > 1 && !el.style.opacity && !editor.get().view3dReady && !editor.get().viewLeaving)
        editor.set({ view3dReady: true });
    };
    raf = requestAnimationFrame(loop);

    const ro = new ResizeObserver(() => {
      measureTipTop();
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h);
      composer.setSize(w, h);
      persp.aspect = w / Math.max(1, h);
      persp.updateProjectionMatrix();
      setOrthoFrustum();
      markDirty();
    });
    ro.observe(el);

    api.current = { rebuild, update, setMode, refresh, cameraAction, diveInto };
    // coming from the 2D canvas: no "rise" (the parts were already there), start on its exact frame
    const from2d = interactive && mode !== "pcb" && editor.get().viewFrom === "2d";
    rebuild(project, circuitId, mode, !from2d);
    setMode(mode, true, from2d ? "from2d" : "frame");
    perf.builtAt = performance.now();
    // Light bench <-> night bench: new colours everywhere, one rebuild, the camera stays put.
    const retheme = () => {
      for (const material of matCache.values()) material.dispose();
      matCache.clear();
      WIRE.low.set(MACHINE_SIGNAL.low);
      WIRE.high.set(MACHINE_SIGNAL.high);
      WIRE.bus.set(MACHINE_SIGNAL.bus);
      WIRE.x.set(MACHINE_SIGNAL.x);
      WIRE.none.set(PAL.none);
      BELT_SEL.set(PAL.accent2);
      PIN_IDLE.set(PAL.pinIn);
      physics.retheme();
      fx.retheme();
      const { project: p, circuitId: id } = live.current;
      rebuild(p, id, currentMode, false);
      applyStage(currentMode);
      syncPhysics();
      markDirty();
    };
    const unwatchTheme = watchTheme3D(retheme, themeRoot);
    renderer
      .compileAsync(scene, camera)
      .catch(() => undefined)
      .finally(() => {
        compiled = true;
        perf.compiledAt = performance.now();
      });
    // engine notifications can arrive many times per frame (every hub input); coalesce them
    const unsub = engine.subscribe(markDirty);
    const unsubPhysics = engine.subscribe(observePhysics);
    const unsubSignalView = signalView.subscribe(() => {
      signalEnabled = interactive && signalView.get().enabled;
      signalDetail = signalView.get().detail;
      resetTeachingTrace();
      if (signalEnabled && !flowSim && currentMode !== "pcb") {
        flowSim = new PacketFlow(tracks, { ...DEFAULT_FLOW, cap: PACKET_CAP });
        flowSim.observe((net, width) => engine.value(net, width), packetTime(performance.now()));
      }
      if (!signalEnabled) signalLabels.element.hidden = true;
      markDirty();
    });
    const onSignalMotion = () => {
      reducedMotion = motionPreference.matches;
      resetTeachingTrace();
      if (reducedMotion) {
        flowSim?.clear();
        pops = [];
        }
      markDirty();
    };
    const onSignalVisibility = () => {
      resetTeachingTrace();
      flowSim?.clear();
      pops = [];
      if (document.hidden) signalLabels.element.hidden = true;
      else markDirty();
      if (document.hidden) junctionFaces.layout(false, camera, 0, anims, showJunctionFace);
    };
    motionPreference.addEventListener("change", onSignalMotion);
    document.addEventListener("visibilitychange", onSignalVisibility);
    if (import.meta.env.DEV)
      ((window as unknown as { __forge3dAll?: unknown[] }).__forge3dAll ??= []).push({
        renderer,
        scene,
        perf,
        interactive,
        graphics: { name: graphicsName, software: softwareGraphics, lite },
      });
    if (import.meta.env.DEV && interactive) {
      // test hook (dev only): lets e2e scripts drive the 3D builder
      const v = new THREE.Vector3();
      (window as unknown as { __forge3d?: unknown }).__forge3d = {
        editor,
        perf,
        screenOf: (gx: number, gy: number, y = 0.03) => {
          v.set(gx * S, y, gy * S).project(camera);
          const r = renderer.domElement.getBoundingClientRect();
          return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
        },
        pins: () => pins(),
        wires: () => [...renderedRoutes].map(([id, points]) => ({
          id, points: points.map((point) => ({ x: point.x, y: point.y, h: (point.h ?? 0) * S })),
          track: tracks[trackWire.indexOf(id)],
        })),
        machines: () => dyn.relays.filter(entry => entry.view.group.userData.machine).map(entry => ({ id: entry.pid, ...entry.view.group.userData.machine })),
        relays: () => dyn.relays.filter(relay => relay.view.group.userData.relay).map(relay => ({ id: relay.pid, ...relay.view.group.userData.relay, angles: relay.view.inputPins.map((_, index) => { const pivot = relay.view.group.getObjectByName(`relay-contact-${index}`)!; return Math.abs(relay.part.kind === "and" ? pivot.rotation.x : pivot.rotation.z); }) })),
        ioHardware: () => dyn.hardware.map((hardware) => {
          const object = hardware.view.group;
          object.updateWorldMatrix(true, true);
          const box = new THREE.Box3().setFromObject(object);
          const viewport = renderer.domElement.getBoundingClientRect();
          const project = (point: THREE.Vector3) => {
            point.project(camera);
            return { x: viewport.left + (point.x + 1) * viewport.width / 2, y: viewport.top + (1 - point.y) * viewport.height / 2 };
          };
          const at = project(object.localToWorld(hardware.view.controlTop.clone()));
          let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
            const p = project(new THREE.Vector3(x, y, z));
            x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
          }
          return { id: hardware.id, kind: hardware.kind, at, bounds: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 },
            state: object.userData.state, driven: hardware.driven };
        }),
        wireAt: (x: number, y: number) => wireAtScreen({ clientX: x, clientY: y }),
        calls: () => renderer.info.render.calls,
        junctions: () => junctionFaces.snapshot(),
        floorNotes: () => notePlanes.map((note) => ({
          id: note.id, text: note.text, x: note.x, y: note.y, width: note.width, height: note.height, scale: note.scale,
          fontPixels: noteLayout.fontPixels(note),
          origin: { x: note.mesh.position.x - note.mesh.scale.x / 2, y: note.mesh.position.z - note.mesh.scale.z / 2 },
          visible: note.mesh.visible,
        })),
        noteDeckBounds: usedPage,
        signals: () => ({
          breakoutCarriers: breakoutSamples.map(sample => ({ ...sample })),
          enabled: signalEnabled,
          motionReady: teachingActive,
          labels:
            signalLabels.element.hidden || signalLabels.billboards.hidden
              ? 0
              : signalLabels.element.querySelectorAll("[data-signal-port]:not([hidden])").length,
          glyphs: 0,
          words: [],
          labelBoxes: signalLabels.occupied.map((box) => ({ ...box })),
          captured: signalSamples.map((sample) => ({ ...sample })),
          carriers: [] as typeof conveyorSamples,
        }),
        pose: () => {
          const p = currentPose();
          return {
            t: p.target.toArray(),
            dir: p.dir.toArray(),
            vh: p.vh,
            fov: p.fov,
            radius,
            anim: !!poseAnim || !!anim,
            ortho: camera === ortho,
            zoom: ortho.zoom,
            top: ortho.top,
          };
        },
        state: () => ({
          drag: drag?.t ?? null,
          placing,
          controls: controls.enabled,
          hovered,
          partMotion: [...holders].map(([id, holder]) => ({ id, lift: holder.matrixAutoUpdate ? 0 : holder.matrix.elements[13]! - holder.position.y, scaleY: holder.scale.y })),
          anims: [...anims.entries()].map(([k, a]) => [k, a.kind, Math.round(a.ms ?? -1)]),
        }),
      };
    }
    setHud(
      interactive
        ? "drag to orbit · right-drag to pan · scroll to zoom · click switches · double-click to focus"
        : "",
    );
    syncHint();

    return () => {
      restoreLiftedWire();
      if (interactive && !returnCamera && !leaving && !poseAnim && !anim && currentMode !== "pcb" && editor.get().view === "2d" && editor.get().project.id === live.current.project.id) {
        const p = currentPose();
        const t = onFloor(p);
        const k = S / G;
        // React may have detached the host by cleanup. The renderer still has
        // the last viewport in CSS pixels, including on high-DPI displays.
        const { x: w, y: h } = renderer.getSize(new THREE.Vector2());
        const zoom = Math.min(MAX_ZOOM_2D, Math.max(MIN_ZOOM_2D, h / (p.vh / k)));
        queueMicrotask(() =>
          editor.set({
            camera: { zoom, x: t.x / k - w / (2 * zoom), y: t.z / k - h / (2 * zoom) },
          }),
        );
      }
      unsub();
      unsubPhysics();
      physics.dispose();
      unsubSignalView();
      motionPreference.removeEventListener("change", onSignalMotion);
      document.removeEventListener("visibilitychange", onSignalVisibility);
      stopSignalControlObservation();
      signalLabels.dispose();
      junctionFaces.dispose();
      unsubEditor();
      endDrag(null, true);
      el.removeEventListener("pointerdown", onDownCapture, { capture: true });
      renderer.domElement.removeEventListener("wheel", onWheel);
      el.removeEventListener("dragover", onDragOver);
      el.removeEventListener("drop", onDrop);
      window.removeEventListener("keydown", onKey, { capture: true });
      window.removeEventListener("blur", onBlur);
      fx.dispose();
      beltBatches.dispose();
      unwatchTheme();
      unsubDies();
      unsubHubLive();
      unsubGhost();
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.removeEventListener("start", forgetFraming);
      controls.removeEventListener("change", requestCameraDraw);
      controls.dispose();
      disposeGroup(root);
      batches.dispose();
      for (const g of geoCache.values()) g.dispose();
      for (const material of matCache.values()) material.dispose();
      disposeWorkshop();
      for (const m of [bitPackets, busPackets, popMesh, flow]) {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
        m.dispose();
      }
      timingOverlay.dispose();
      composer.dispose();
      renderer.dispose();
      pmrem.dispose();
      envTex?.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine]);

  // Edits update the world in place; circuit, instance context and board changes rebuild it.
  // The camera only moves when the mode or the circuit being viewed changes, never on an edit.
  const lastMode = useRef(mode);
  const lastProject = useRef(project);
  const lastId = useRef(circuitId);
  const lastInstances = useRef(signalInstances);
  useEffect(() => {
    const a = api.current;
    if (!a) return;
    const idChanged = lastId.current !== circuitId;
    const projectChanged = lastProject.current !== project;
    const modeChanged = lastMode.current !== mode;
    const instanceChanged = lastInstances.current !== signalInstances;
    const pcbToggle = modeChanged && (lastMode.current === "pcb" || mode === "pcb");
    const before = lastInstances.current, after = signalInstances;
    const diveIn = idChanged && after.length === before.length + 1 && before.every((part, i) => after[i] === part);
    const diveOut = idChanged && before.length === after.length + 1 && after.every((part, i) => before[i] === part);
    if ((diveIn || diveOut) && !pcbToggle) {
      a.rebuild(project, circuitId, mode, false);
      a.setMode(mode, true, diveIn ? "dive-in" : "dive-out", diveOut ? before.at(-1) : undefined);
      lastMode.current = mode;
      lastProject.current = project;
      lastId.current = circuitId;
      lastInstances.current = signalInstances;
      return;
    }
    if (idChanged || pcbToggle) a.rebuild(project, circuitId, mode);
    // Two placed occurrences share a circuit definition but have different parent nets.
    // Rebind their instruments and wires without moving the camera or replaying an entrance.
    else if (instanceChanged) a.rebuild(project, circuitId, mode, false);
    else if (projectChanged) a.update(project, circuitId);
    if (idChanged || pcbToggle) a.setMode(mode, true, "frame");
    else if (modeChanged) a.setMode(mode, true, "keep");
    lastMode.current = mode;
    lastProject.current = project;
    lastId.current = circuitId;
    lastInstances.current = signalInstances;
  }, [project, circuitId, mode, signalInstances]);

  // A user-requested close-up follows the chosen path, never the clock.
  // Restore the overview when that trace ends, including before editing.
  const closeUp = useRef<string | undefined>(undefined);
  useEffect(()=>{
    if(closeUp.current && closeUp.current!==path?.id){
      closeUp.current=undefined;
      api.current?.cameraAction("fit");
    }
  },[path?.id]);
  useEffect(() => { api.current?.refresh(); }, [explainedParts]);

  return (
    <div className="scene3d">
      <div ref={host} className="scene3d-gl" />
      <CableControls view={cables} layer={cableLayer}/>
      {labels && <InstructionReadings signals={labels===buses} repair={repair} parts={project.circuits[circuitId]?.parts} values={labels} ref={readings} />}
      {guide && <PathPicker paths={guide.paths} current={path} onChange={choose} fitPath={()=>{closeUp.current=path?.id;api.current?.cameraAction("fit", true)}} />}
      {vignette && <div className="v3-vignette" aria-hidden />}
      {interactive && (toolbar ? <div className="cs-3d-construction-dock">{toolbar}<CameraDock3D mode={mode} availability={cameraAvailability} onAction={(action) => api.current?.cameraAction(action)} /></div> : <CameraDock3D mode={mode} availability={cameraAvailability} onAction={(action) => api.current?.cameraAction(action)} />)}
      <div
        ref={tipRef}
        data-wire-reading={tip?.wire || undefined}
        className={`v3-tip${tip ? "" : " forge-layout-display"}`}
        style={{ "--forge-layout-display": tip ? undefined : "none" } as CSSProperties}
        aria-hidden={!tip}
      >
        {tip && (
          <>
            {tip.role && (
              <i className={tip.role === "Supply" ? "v3-tip-supply" : "v3-tip-delivery"}>
                {tip.role}
              </i>
            )}
            <b>{tip.title}</b>
            {tip.value && <span>{tip.value}</span>}
            {tip.timing && <TimingTip timing={tip.timing} locale={tipLocale} />}
          </>
        )}
      </div>
      {wirePreview && <WirePreview state={wirePreview} />}
      {fitOffer && <button className="cs-fit-offer cs-canvas-overlay"
        style={{ "--canvas-overlay-x": `${fitOffer.sx + 12}px`, "--canvas-overlay-y": `${fitOffer.sy - 16}px` } as CSSProperties}
        onPointerDown={e => e.stopPropagation()}
        onClick={() => {
          const plan = insertWidthAdapter(activeCircuit(), editor.get().project, fitOffer.a, fitOffer.b);
          setFitOffer(null);
          if (plan) { commit(() => plan.circuit, { selection: [plan.part] }); sfx("connect"); }
        }}>{boardText(tipLocale, fitOffer.kind === "split" ? "insertSplitter" : "insertMerger")}</button>}
      {!wirePreview && hud && (hint === "place" || hint === "move" || hint === "box") ? (
        <HintBar hint={hint} mode={mode} />
      ) : null}
    </div>
  );
}

const K = ({ children }: { children: string }) => <kbd>{children}</kbd>;

/** Tiny context-sensitive hint bar for building in 2.5D / 3D. */
function HintBar({ hint, mode }: { hint: Hint; mode: Mode3D }) {
  const t = useT();
  const workshop = useStore(editor, (state) => !!state.project.workshop);
  const touch = useTouchCamera();
  const mod = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘Z" : "Ctrl Z";
  let body;
  switch (hint) {
    case "place":
      body = (
        <>
          <span className="v3-hint-lead">{t("placement.place")}</span>
          <span>{t(workshop ? "placement.paintHint" : "placement.repeatHint")}</span>
          <span>{t("placement.cancelHint")}</span>
        </>
      );
      break;
    case "wire":
      body = (
        <>
          <span className="v3-hint-lead">Drop on a glowing pin</span>
          <span>
            <K>Esc</K> cancel
          </span>
        </>
      );
      break;
    case "wire-ok":
      body = <span className="v3-hint-lead v3-hint-ok">Let go to connect</span>;
      break;
    case "move":
      body = (
        <>
          <span className="v3-hint-lead">Moving</span>
          <span>
            <K>Esc</K> cancel
          </span>
        </>
      );
      break;
    case "box":
      body = <span className="v3-hint-lead">Selecting…</span>;
      break;
    case "selected":
      body = touch ? (
        <><span>drag to move</span><span>two fingers rotate · pinch to zoom</span></>
      ) : (
        <>
          <span>drag to move</span>
          <span>
            <K>R</K> rotate
          </span>
          <span>
            <K>Del</K> remove
          </span>
          <span>
            <K>{mod}</K> undo
          </span>
        </>
      );
      break;
    default:
      body = touch ? (
        <><span>drag a pin to wire · drag floor to pan</span><span>two fingers rotate · pinch to zoom</span></>
      ) : (
        <>
          <span>drag a pin to wire</span>
          <span>drag parts to move</span>
          <span>
            <K>⇧</K>drag box-select
          </span>
          <span>drag floor to pan</span>
          <span>right-drag orbit</span>
        </>
      );
  }
  return (
    <div className={`v3-hint v3-hint-${hint}`} role="status">
      <b>{mode === "iso" ? "2.5D" : "3D"}</b>
      {body}
    </div>
  );
}
