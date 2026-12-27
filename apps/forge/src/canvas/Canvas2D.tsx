import {ForwardingPath} from "./ForwardingPath";
import {CableControls,CableRuns,placeCables,useCableView} from "./CableView";
import {boardSignals} from "../game/machinePaths";
import { screenPixel } from "../model/screen";
import {machineKind} from "../game/machineWorkbench";
import { InstructionReadings, placeReadings, placeRepair } from "./InstructionReadings";
import {useFollowedStage} from "../ui/pipelineSelection";
import { isPixelComputer } from "../game/pixelComputer";
import { pickPixel, VectorScope, ReturnToPixel } from "../ui/PixelComputer";
import {HardwareScope} from "../ui/PipelineLab";
import {isPipelineCpu} from "../game/pipelineCpu";
import {samplePipeline} from "../game/pipelineSignals";
import {usePathFocus} from "./pathFocus";
import {PathPicker} from "./PathPicker";
import {isMips,mipsDetails,sampleMips,registerName} from "../game/mips";
import {stageDrawings} from "../render/StageDrawing";
import { isCoreArray } from "../game/coreArray";
import {DuoFace,DuoScope,DuoFlow,DuoNavigator} from "../ui/DuoLab";
import {isDuo} from "../game/duoPrograms";
import { CoreReadout } from "./CoreReadout";
import {ChipInset} from "./ChipInset";
import {ChipDisplay} from "../render/ChipFace";
import { canOpenGateCircuit } from "../model/gateCircuit";
import { openGateCircuit } from "../state/gateCircuit";
import { memo, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { G, type Circuit, type Note, type Project, type Part, type Vec } from "../model/types";
import { LIBRARY, partGeom, propsOf } from "../model/library";
import { traceOutput } from "../ui/traceLogic";
import { labelSide, partBounds, placedPins, roundedPath, routeCircuit, routeWire, segmentIsHorizontal } from "../model/geometry";
import { applyIndicatorAttachment, planIndicatorAttachment, type IndicatorAttachment } from "./moveIndicator";
import { wireBranchAt, wireBranchVia, wireBranchLeg } from "./wireBranch";
import { freePortOnBody } from "./wireDrop";
import { wheelAction } from "./wheel";
import { hoverTip, type HoverRef } from "./hoverTip";
import { WireProbes2D } from "./WireProbes2D";
import { isProbed, toggleWireProbe } from "./wireProbes";
import { probeText } from "./wireProbeCopy";
import {
  activeCircuit,
  beginGesture,
  cancelGesture,
  commit,
  dropWire,
  editor,
  endGesture,
  engine,
  enterChip,
  fitSignal,
  live,
  setLabel,
  setNoteText,
  setWireVia,
  setWireViaLive,
  type Camera,
} from "../state/editor";
import { createStore, useStore, uid } from "../state/store";
import { MachineBase, PartBody, PartLod, SvgDefs, machineRound, partHue, rotTransform, sigColor, type Sig } from "../render/PartBody";
import { keyState } from "../ui/keys";
import { viewport } from "./place";
import { dies, ghost, withGhostChips } from "../game/ghost";
import { hasGateClue } from "../game/clueCircuit";
import { I } from "../ui/icons";
import { openChipDialog } from "../ui/Overlays";
import { setProp, addNote, deleteSelection, duplicateSelection, requestFit, rotateSelection, selectAll, setWireTags } from "../state/editor";
import { sfx } from "../ui/sound";
import { useT } from "../ui/useT";
import { DETAIL_ZOOM, buildScene, computeNets, isLod, setFittedZoom, pickSegment, pickWire, pointAtLength, viewRect, type PartInfo, type PinInfo, type Scene, type WireInfo } from "./scene";
import { wireDirections } from "./wireDirections";
import { FlowLayer } from "./flowLayer";
import { DiePlatforms, FloorDefs, HubTerminal, LaneTracks, hubKey, hubLayout } from "./FactoryFloor";
import { currentOrder } from "../ui/Hub";
import { hubLive } from "../game/hubLive";
import { orderById } from "../game/hub";
import { partPreview } from "./partPreview";
import { signalView } from "../state/signalView";
import { SignalFlow2D } from "./SignalFlow2D";
import { MachineGuide } from "./MachineGuide";
import { OpenInputCues } from "./OpenInputCues";
import { WireGuide2D } from "./WireGuide2D";
import { BuildZone2D } from "./BuildZone2D";
import { setUserInput } from "../state/inputInteraction";
import { LessonZoom, busLessonInsets, isBitFan } from "./LessonZoom";
import { canvasControlBox } from "./canvasOcclusion";
import { STAGED_FILL, STAGED_FILL_PHONE, createFitRequestTracker, createLayoutMemory, fitViewport, lessonFitInsets } from "./fitViewport";
import { LONG_PRESS_MS, TOUCH_SLOP_PX, touchPartAt } from "./touchTarget";
import "./canvasInteraction.css";
import { isFirstPixelProject } from "../game/firstPixel";
import { levelById } from "../game/levels";
import { inputActionAt, inputSelectionModifier, type InputAction } from "../render/inputControls";
import { connectionCompatibility } from "../model/connection";
import { previewWire, type WireHandle } from "../model/wireEdit";
import { WirePreview } from "../ui/WirePreview";
import { connectionTone } from "../ui/connectionCopy";
import { SelectionBoundsReporter, type SelectionBounds } from "../render/selectionBounds";
import { selectionBounds2D } from "./selectionBounds2D";
import { applySelectionMove, captureSelectionMove, draggedSegmentVia } from "../model/editingGestures";
import { acquirePort, PORT_ACQUISITION_PX } from "../render/portAcquisition";
import { wireDraftPoints } from "../model/wireDraftRoute";
import { busAppearance, schematicWireWidth } from "../render/busAppearance";
import { boardText, platformCostText } from "./boardCopy";
import { partArea } from "../sim/area";
import { circuitGates, timingColor } from "./partDelay";
import { circuitTiming } from "../sim/timing";
import { CircuitPhysics2D } from "./CircuitPhysics2D";
import { BuildMotion2D } from "./BuildMotion2D";
import { insertWidthAdapter, type AdapterPin } from "./widthAdapter";
import { snapStraight, straightAnchors, type SmartGuide, type StraightAnchor } from "./wireGuides";
import { wireTagEdit, startWireTagEdit, stopWireTagEdit } from "../state/wireTagEdit";
import { TagSwatches, WireTagFields } from "../ui/WireTagFields";
import { copyToClipboard, cutToClipboard, pasteFromSystem } from "../ui/systemClipboard";
import { boardRename, renamesOnDoubleClick, startBoardRename, stopBoardRename } from "./boardRename";

/** Zoom tiers keep every word on the board at 10 px or more on screen (DESIGN-SYSTEM.md). */
export function zoomTier(zoom: number): "near" | "mid" | "far" | "overview" {
  return zoom >= 1.45 ? "near" : zoom >= 1.25 ? "mid" : zoom >= 0.9 ? "far" : "overview";
}

/** Levels and the Workshop: the board pans when dragged empty (there is no tool rail to pick "Hand"). */
export function gameBoard(project: { levelId?: string; workshop?: boolean; sandbox?: boolean }) {
  return !!(project.levelId || project.workshop) && !project.sandbox;
}

/** Room for a part's name beside it when fitting the view (grid units, generous for counter-scaled labels). */
export function labelRoom(label: string | undefined) {
  return label ? Math.min(14, label.length * 0.8 + 2) : 0;
}

/** A rejected width: offered as a one-click splitter or merger until the next press. */
interface FitOffer {
  sx: number;
  sy: number;
  a: AdapterPin;
  b: AdapterPin;
  kind: "split" | "merge";
}

type Drag =
  | { type: "pan"; sx: number; sy: number; cam: Camera }
  | { type: "marquee"; x0: number; y0: number; x1: number; y1: number; base: string[]; originalSelection: string[]; project: string; active: string }
  | {
      type: "move";
      gx: number;
      gy: number;
      origin: Map<string, Vec>;
      /** Manual routes of wires with both ends in the moving set: they travel along. */
      vias: Map<string, Vec[]>;
      /** Wires leaving the moving set, for the straight-wire smart guide. */
      anchors: StraightAnchor[];
      attachmentScene: Scene;
      originalRotation: Part["rot"];
      attachment?: IndicatorAttachment | null;
      moved: boolean;
      clicked?: string;
      shiftToggle?: string;
      inputAction: InputAction | null;
      bankBit?: string;
      /** Selection before the press: operating an input is not a request to inspect it. */
      before: string[];
      sx: number;
      sy: number;
    }
  | {
      type: "wire";
      origin: Circuit;
      from: { part: string; pin: string; dir: "in" | "out" };
      pin: PinInfo;
      cur: Vec;
      target: { part: string; pin: string; dir: "in" | "out"; pos: Vec } | null;
      departed?: boolean;
      /** An explicit tap on a terminal keeps the draft alive until the second tap. */
      tap?: Vec | "waiting" | "finish";
      branch?: { wire: string; point: Vec; via: Vec[]; leg: Vec[] };
      originBranch?: NonNullable<ReturnType<typeof wireBranchAt>> & { wire: string };
      /** Dragging the loose end of an existing wire (the `from` above is its fixed end). */
      reattach?: WireHandle;
    }
  | {
      /** Dragging the middle of a wire: segment k moves perpendicular to itself. */
      type: "seg";
      wire: string;
      k: number;
      horiz: boolean;
      pts: Vec[];
      a: PinInfo;
      b: PinInfo;
      /** Pointer at the start, grid units. */
      g0: Vec;
      /** Pointer now, grid units. */
      cur: Vec;
      sx: number;
      sy: number;
      moved: boolean;
      last: number;
      origVia: Vec[] | undefined;
    }
  | { type: "press"; key: string };

type Hover = HoverRef;

/** Far enough out to see a whole CPU; level of detail keeps it fast and readable. */
export const MIN_ZOOM = 0.04;
/** Workshop: below this zoom machine text is illegible, so machines draw icon + lamp only. */
const FACTORY_LITE_ZOOM = 0.75;
export const MAX_ZOOM = 6;

export function screenToWorld(cam: Camera, sx: number, sy: number): Vec {
  return { x: sx / cam.zoom + cam.x, y: sy / cam.zoom + cam.y };
}

export function zoomAt(cam: Camera, sx: number, sy: number, factor: number): Camera {
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, cam.zoom * factor));
  const w = screenToWorld(cam, sx, sy);
  return { zoom, x: w.x - sx / zoom, y: w.y - sy / zoom };
}

const netVal = (net: number, width: number) => engine.value(net, width);
// Requests start at zero; this module may load after the first project already requested its Fit.
const requestedFit = createFitRequestTracker();
const framedLayouts = createLayoutMemory();
/** Up to this many parts, the board draws full detail at whatever zoom Fit chose. */
const FULL_DETAIL_PARTS = 400;

export function Canvas2D({ explainedParts, onSelectionBoundsChange }: { explainedParts?: readonly string[]; onSelectionBoundsChange?: (bounds: SelectionBounds | null) => void } = {}) {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const levelPanel = useStore(editor, (s) => s.levelPanel);
  const machine = useStore(editor, (s) => s.machineMode === "level");
  const reuse = machine && levelPanel && hasGateClue(project.levelId ?? "") && !project.sandbox && active === project.main;
  const introductory = machine && levelPanel && (project.levelId === "wire" || project.levelId === "not") && !project.sandbox && active === project.main;
  const selection = useStore(editor, (s) => s.selection);
  const cam = useStore(editor, (s) => s.camera);
  const tool = useStore(editor, (s) => s.tool);
  const placing = useStore(editor, (s) => s.placing);
  const locale = useStore(editor, (s) => s.locale);
  const fit = useStore(editor, () => fitSignal.get());
  const renaming = useStore(boardRename, (s) => s.id);
  const tagEditing = useStore(wireTagEdit, (s) => s.id);
  const simVersion = useSyncExternalStore(engine.subscribe, engine.getVersion);
  const circuit = project.circuits[active]!;
  /** Workshop floor: machines, belts and buildings instead of the clean schematic look. */
  const factory = !!project.workshop && active === project.main;

  const svgRef = useRef<SVGSVGElement>(null);
  const wireCv = useRef<HTMLCanvasElement>(null);
  const fxCv = useRef<HTMLCanvasElement>(null);
  const layer = useRef<FlowLayer | null>(null);
  const drag = useRef<Drag | null>(null);
  const activePointer = useRef<number | null>(null);
  const [dragView, setDragView] = useState<Drag | null>(null);
  const [hover, setHover] = useState<Hover | null>(null);
  const [hoverPin, setHoverPin] = useState<string | null>(null);
  const [hoverWire, setHoverWire] = useState<string | null>(null);
  /** Segment of the hovered wire under the pointer (index into its route), or -1. */
  const [hoverSeg, setHoverSeg] = useState(-1);
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });
  const [panning, setPanning] = useState(false);
  const [menu, setMenu] = useState<BoardMenu | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  const [fitOffer, setFitOffer] = useState<FitOffer | null>(null);
  const [guide, setGuide] = useState<SmartGuide | null>(null);
  useEffect(() => {
    if (!fitOffer) return;
    const timer = setTimeout(() => setFitOffer(null), 6000);
    return () => clearTimeout(timer);
  }, [fitOffer]);
  // A name being typed belongs to this circuit; leaving it (or the editor) ends the edit.
  useEffect(() => () => stopBoardRename(), [active]);
  useEffect(() => () => stopWireTagEdit(), [active]);
  const selSet = useMemo(() => new Set(selection), [selection]);
  const showCritical = useStore(editor, (s) => s.showCritical);
  const timingView = useStore(editor, (s) => s.timingView);
  const slowmo = useStore(editor, (s) => s.slowmo);
  const explaining = useStore(signalView, (s) => s.enabled);
  const critical = useMemo(() => {
    if (!showCritical) return null;
    return new Set(engine.stats().path.flatMap((key) => {
      const id = engine.visiblePartId(key);
      return id ? [id] : [];
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showCritical, circuit, project]);

  // Timing info view: when each part's output settles, from the same delay rule as the critical path.
  // The same picosecond model as the 3D skyline and the cost readout.
  const timing = useMemo(() => {
    if (!timingView) return null;
    const t = circuitTiming(circuit, project);
    return { steps: new Map([...t.parts].map(([id, part]) => [id, part.readyPs])), max: t.slowestPs };
  }, [timingView, circuit, project]);

  /* ---------- Scene: geometry, routes and nets, rebuilt only when the document changes ---------- */
  const prevScene = useRef<Scene | null>(null);
  // An edit re-plans within a frame's budget; once the board is idle, one settle pass finishes any
  // detour that budget left undone, so two signals never stay drawn on one line.
  const [settled, setSettled] = useState<{ circuit: Circuit; project: Project } | null>(null);
  const settle = settled?.circuit === circuit && settled.project === project;
  const {guide:pathGuide, path:activePath, visible, repair, choose}=usePathFocus();
  const cables=useCableView(project,active,zoomTier(cam.zoom)!=="near" && !visible && !activePath && !explainedParts?.length && (!dragView||dragView.type==="pan"));
  const drawn = visible?.circuits[active] ?? cables.project.circuits[active]!;
  const cableLayer=useRef<HTMLDivElement>(null);

  // Keep the view steady while stepping. Reframe just the endpoints when a
  // different connection is isolated, and the whole machine on return.
  const isolated = visible && machineKind(project) ? drawn : undefined;
  const isolatedParts = isolated?.parts.map(part=>part.id).join("/");
  const priorParts = useRef<string | undefined>(undefined);
  useEffect(()=>{
    if (priorParts.current !== isolatedParts) requestFit();
    priorParts.current = isolatedParts;
  },[isolatedParts]);
  const scene = useMemo(() => buildScene(drawn, project, prevScene.current, settle), [drawn, project, settle]);
  const preview = useStore(partPreview, (s) => s.part);
  const bounds = preview ? scene.partById.get(preview.id) : undefined;
  const focusId=explainedParts?.length===1?explainedParts[0]:undefined;
  const focusPart=focusId?scene.partById.get(focusId)?.part:undefined;
  const choice=focusPart?.kind==="mux"?engine.value(engine.netAt(focusPart.id,"s","in"),Number(focusPart.props.sel??1)):null;
  const selectedInput=choice&&!choice.u?choice.v:undefined;
  const traced=useMemo(()=>focusId?traceOutput(circuit,focusId,selectedInput):null,[circuit,focusId,selectedInput]);
  const outputs=pathGuide && "outputs" in pathGuide ? pathGuide.outputs:undefined;
  const showGuide = pathGuide && (pathGuide.paths.length || outputs?.length) && !traced && !renaming && !tagEditing && (!dragView || dragView.type==="pan");
  const path = showGuide ? activePath : undefined;
  const buses=useMemo(()=>boardSignals(cables.project,active),[cables.project,active]);
  const labels=path?.readings??(!path&&!traced&&!explaining&&!placing&&!selection.length&&!hoverWire&&!dragView?buses:undefined);
  const readings = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const reserved=cableLayer.current?placeCables(cableLayer.current,cables.groups,p=>({x:(p.x*G-cam.x)*cam.zoom,y:(p.y*G-cam.y)*cam.zoom})):undefined;
    if (!readings.current) return;
    const routes = new Map(scene.wires.map(w => [w.wire.id, w.pts.map(p => ({
      x: (p.x * G - cam.x) * cam.zoom, y: (p.y * G - cam.y) * cam.zoom,
    }))]));
    placeReadings(readings.current, routes, undefined, reserved);
    if (repair) placeRepair(readings.current,repair,p=>({x:(p.x*G-cam.x)*cam.zoom, y:(p.y*G-cam.y)*cam.zoom}));
  }, [scene, cam, labels, repair,cables.groups,cables.open]);
  const focus = useMemo(()=>{
    if(!path)return null;
    const part = bounds && bounds.part===preview ? preview : null;

    const wires=new Set(path.wires), parts=new Set(path.parts), pins=new Set<string>();
    const pin=hoverPin?scene.pinByKey.get(hoverPin):undefined;
    for(const w of circuit.wires){
      if(wires.has(w.id) || w.id===hoverWire || [w.from,w.to].some(p=>p.part===part?.id || (pin && p.part===pin.part && p.pin===pin.spec.id))){
        wires.add(w.id);
        pins.add(w.from.part+":"+w.from.pin);
        pins.add(w.to.part+":"+w.to.pin);
        parts.add(w.from.part);
        parts.add(w.to.part);
      }
    }
    return {parts,wires,pins};
  },[path,bounds,preview,hoverPin,hoverWire,scene,circuit]);
  const busLesson = machine && levelPanel && !factory && scene.pins.some((pin) => pin.spec.width > 1);
  const pinFocus = useMemo(() => {
    if (!busLesson) return;
    const fans = scene.parts.filter(({ part }) => isBitFan(part.kind));
    return fans.find(({ part }) => selection.includes(part.id)) ?? fans.at(-1);
  }, [busLesson, scene, selection]);
  useLayoutEffect(() => {
    prevScene.current = scene;
  }, [scene]);
  useEffect(() => {
    if (settle || !scene.plan?.pending) return;
    const timer = window.setTimeout(() => setSettled({ circuit, project }), 160);
    return () => window.clearTimeout(timer);
  }, [scene, settle, circuit, project]);
  // engine.nodes is replaced on every compile, which is when net numbers change.
  const compiled = engine.nodes;
  // A move or a re-route keeps every net (same compile): only changed pins ask the engine again.
  // (The same chip opened through another instance resolves to other nets: the instance path is part of it.)
  const instancePath = useStore(editor, (s) => s.instanceTrail);
  const netsBefore = useRef<{ scene: Scene; nets: ReturnType<typeof computeNets>; compiled: unknown; path: unknown } | null>(null);
  const nets = useMemo(() => {
    const before = netsBefore.current;
    return computeNets(scene, engine, before && before.compiled === compiled && before.path === instancePath ? before : null);
  }, [scene, compiled, instancePath]);
  useLayoutEffect(() => {
    netsBefore.current = { scene, nets, compiled, path: instancePath };
  }, [scene, nets, compiled, instancePath]);
  const boundsReporter = useRef(new SelectionBoundsReporter());
  useLayoutEffect(() => {
    boundsReporter.current.publish(selectionBounds2D(scene, selection, cam, explaining), onSelectionBoundsChange);
  }, [scene, selection, cam, size, explaining, onSelectionBoundsChange]);

  /* ---------- Canvas layers (wires under the SVG, packets over it) ---------- */
  useLayoutEffect(() => {
    const l = new FlowLayer(wireCv.current!, fxCv.current!, engine);
    if (svgRef.current) l.readPalette(svgRef.current);
    layer.current = l;
    // Light and Night bench swap tokens on <html data-theme>: the canvas layers re-read them and repaint.
    const theme = new MutationObserver(() => {
      if (svgRef.current) l.readPalette(svgRef.current);
      l.flush();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
    return () => {
      theme.disconnect();
      l.dispose();
      layer.current = null;
    };
  }, []);
  useLayoutEffect(() => {
    const l = layer.current;
    if (!l) return;
    l.setScene(scene, nets);
    l.setView(cam, size.w, size.h);
    l.setSelection(selSet);
    l.setFocusWires(focus?.wires??null, path?.id==="flow" && isPipelineCpu(project));
    l.setHiddenWire(dragView?.type === "wire" ? dragView.reattach?.wire ?? null : null);
    l.setCritical(critical);
    l.setSlowmo(slowmo);
    l.setFactory(factory);
    l.setExplaining(explaining);
    l.flush();
  }, [scene, nets, cam, size, selSet, focus, critical, slowmo, factory, explaining, dragView?.type === "wire" ? dragView.reattach?.wire : null]);

  /* ---------- Workshop floor layout (rebuilt only when the hub terminals move) ---------- */
  const dieRects = useStore(dies, (s) => s.rects);
  const hk = useMemo(() => (factory ? hubKey(scene) : ""), [scene, factory]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const layout = useMemo(() => (factory ? hubLayout(scene) : null), [hk, factory]);
  const liveOrder = useStore(hubLive, (s) => s.orderId);
  const orderSymbol = useMemo(() => {
    if (!factory || !hk) return undefined;
    try {
      return (liveOrder ? orderById(liveOrder)?.symbol : undefined) ?? currentOrder()?.symbol;
    } catch {
      return undefined;
    }
  }, [hk, factory, liveOrder]);

  /* ---------- "+N" pops at the delivery building for every real (correct) hub delivery ---------- */
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  useEffect(() => {
    if (!factory) return;
    const pending = new Map<number, number>();
    const last = new Map<number, number>();
    let seq = hubLive.get().seq;
    return hubLive.subscribe(() => {
      const h = hubLive.get();
      if (h.seq === seq) return;
      seq = h.seq;
      const now = performance.now();
      for (const lane of h.lanesDelivered) {
        const n = (pending.get(lane) ?? 0) + 1;
        pending.set(lane, n);
        // fast lanes deliver every tick: batch them into one "+N" so the numbers stay readable
        if (now - (last.get(lane) ?? -1e9) < 650) continue;
        pending.set(lane, 0);
        last.set(lane, now);
        // rise from the building's right margin (past the terminal labels), mid-lane
        let x1 = -Infinity,
          y0 = Infinity,
          y1 = -Infinity;
        for (const p of sceneRef.current.parts)
          if (p.part.id.startsWith(`hub_o${lane}_`)) {
            x1 = Math.max(x1, p.x1);
            y0 = Math.min(y0, p.y0);
            y1 = Math.max(y1, p.y1);
          }
        if (x1 > -Infinity) layer.current?.float(x1 * G + 40, ((y0 + y1) / 2) * G + 12, `+${n}`);
      }
    });
  }, [factory]);
  // Pointing at a wire or a pin highlights its whole signal (every branch of the net).
  const hoverNet = hoverPin ? nets.pin[scene.pinByKey.get(hoverPin)?.idx ?? -1] ?? null
    : hoverWire ? nets.wire[scene.wireById.get(hoverWire)?.idx ?? -1] ?? null : null;
  useEffect(() => {
    layer.current?.setHover(hoverWire, hoverNet !== null && hoverNet >= 0 ? hoverNet : null);
  }, [hoverWire, hoverNet]);

  /* ---------- Resize & fit ---------- */
  useLayoutEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const update = () => {
      viewport.w = el.clientWidth;
      viewport.h = el.clientHeight;
      setSize({ w: el.clientWidth, h: el.clientHeight });
    };
    const ro = new ResizeObserver(() => {
      update();
      const s = editor.get();
      if ((introductory || reuse) && el.clientWidth && el.clientHeight && framedLayouts.changed(`${s.project.id}:${s.active}`, el.clientWidth, el.clientHeight)) requestFit();
    });
    ro.observe(el);
    update();
    return () => ro.disconnect();
  }, [introductory, reuse]);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const targetProject = editor.get().project.id;
    // Let the new lesson card finish its state reset before measuring its real occupied space.
    const frame = requestAnimationFrame(() => {
      if (!el.isConnected || editor.get().project.id !== targetProject || editor.get().active !== active || fitSignal.get() !== fit || !requestedFit(fit)) return;
      const c = isolated ?? activeCircuit();
      const s = editor.get();
      const W = el.clientWidth || 800;
      const H = el.clientHeight || 600;
      // A puzzle is staged: its gap was sized for the solution, so framing the pins frames the build room.
      const staged = !!s.project.levelId && s.levelPanel && s.active === s.project.main;
      // On a phone a puzzle's names sit above its switches and lights, so the width goes to the parts.
      const above = staged && W < 600;
      if (!c.parts.length && !c.notes.length) {
        editor.set({ camera: { zoom: 1.6, x: -W / 2 / 1.6, y: -H / 2 / 1.6 } });
        return;
      }
      let x0 = Infinity,
        y0 = Infinity,
        x1 = -Infinity,
        y1 = -Infinity;
      // A picture hint is part of what the player is reading, so frame it with the board.
      const drawn = staged ? withGhostChips(s.project) : s.project;
      for (const p of staged ? [...c.parts, ...ghost.get().parts] : c.parts) {
        const g = partGeom(p, drawn);
        const bw = p.rot % 2 ? g.h : g.w;
        const bh = p.rot % 2 ? g.w : g.h;
        // workshop: hub terminals sit inside buildings (and the delivery one carries the order sign)
        const hub = s.project.workshop && p.id.startsWith("hub_");
        // Names sit outside the body: inputs on the left, outputs on the right, others above.
        const def = LIBRARY[p.kind];
        const side = hub ? null : labelSideOf(p, above);
        x0 = Math.min(x0, p.x - (hub ? 6 : side === "left" ? labelRoom(p.label) : 0));
        y0 = Math.min(y0, p.y - (hub ? 8 : side === "top" && p.label ? 3 : 2));
        x1 = Math.max(x1, p.x + bw + (hub ? 7 : side === "right" ? labelRoom(p.label) : 0));
        // Gates and chips carry a caption under the body ("both", "5 gates · 69 ps"): keep it in frame.
        y1 = Math.max(y1, p.y + bh + (hub ? 4 : def?.boundary ? 0.6 : 1.2));
      }
      for (const n of c.notes) {
        x0 = Math.min(x0, n.x);
        y0 = Math.min(y0, n.y);
        x1 = Math.max(x1, n.x + 14);
        y1 = Math.max(y1, n.y + 6);
      }
      // Include manual feedback routes in Fit, even when every chip is on a single row.
      for(const wire of c.wires)for(const point of wire.via??[]){
        x0=Math.min(x0,point.x);y0=Math.min(y0,point.y);
        x1=Math.max(x1,point.x);y1=Math.max(y1,point.y);
      }
      const pad = 80;
      let padL = pad,
        padR = pad,
        padT = pad,
        padB = pad;
      if (isFirstPixelProject(s.project)) {
        const card = canvasControlBox(el, ".cs-first-pixel");
        if (card && card.w < W * 0.7) { padL = card.x + card.w + 32; padR = 56; padT = 72; padB = 96; }
        else if (card) { padT = card.y + card.h + 24; padB = 96; padL = padR = W < 600 ? 12 : 32; }
      } else if (s.project.levelId && s.levelPanel) {
        // Inside a chip during a puzzle the goal card and hotbar still cover the board: frame around them.
        const insets = busLesson ? busLessonInsets(el).insets : lessonFitInsets(W, H, canvasControlBox(el, ".lv-card"), canvasControlBox(el, ".gm-hotbar-wrap"));
        padL = insets.left;
        padR = insets.right;
        padT = insets.top;
        padB = insets.bottom;
        // Below the side-by-side breakpoint the clue can expand over the board.
        // Reserve its capped height once so opening it never moves a pin under a finger.
        if (reuse && W < 900) padT = Math.max(padT, Math.min(H * 0.44 + 30, H - padB - 120));
      } else if (s.project.workshop && s.active === s.project.main) {
        // Workshop HUD: order card on top (~90px), hotbar at the bottom (~120px), tool rail on the left (~64px).
        const phone = W < 640;
        const order = canvasControlBox(el, ".gm-order");
        const dock = canvasControlBox(el, ".gm-hotbar-wrap");
        padT = Math.max(phone ? 96 : 108, order ? order.y + order.h + 20 : 0);
        // Keep the factory above the hotbar and its family tabs, whatever their height.
        padB = Math.max(phone ? 132 : 144, dock ? H - dock.y + 20 : 0);
        padL = phone ? 16 : 96;
        padR = phone ? 16 : 40;
        // Centre the lanes below the order card. Only a short window has to frame them beside it.
        if (order && !phone && W >= 900 && H - padT - padB < 260 && order.x < W * 0.2 && order.x + order.w < W * 0.45) {
          padL = Math.max(padL, order.x + order.w + 28);
          padT = 72;
        } else if (!phone) padL = padR = 72;
        // the hub panel may be open at the top-left: keep the factory clear of it on wide screens
        const hub = document.querySelector<HTMLElement>(".hub");
        if (hub && !phone) {
          const hr = hub.getBoundingClientRect();
          const er = el.getBoundingClientRect();
          if (hr.width > 0 && hr.right > er.left && hr.right - er.left < W * 0.45) padL = Math.max(padL, hr.right - er.left + 20);
        }
        // never squeeze the free area to nothing on tiny screens
        if (W - padL - padR < 160) padL = padR = 12;
        if (H - padT - padB < 160) padT = padB = 24;
      } else if (!s.project.levelId) {
        // Free build: frame the circuit in the board space above the dock (tools, parts bar, cost, zoom).
        const dock = canvasControlBox(el, ".cs-editor-dock");
        if (dock) padB = Math.max(padB, H - dock.y + 24);
        const scope=canvasControlBox(el, "[data-scope]");
        if(scope && scope.h>0)padB=Math.max(padB,H-scope.y+24);
        padT = (isMips(s.project)||isPipelineCpu(s.project)) && H>420 ? (W <= 600 ? 156 : 98) : 56;
        const navigator = canvasControlBox(el, "[data-duo-nav], [data-computer-summary]");
        if (navigator?.h) padT = navigator.y + navigator.h + 12;
        // A phone has no width to spare: an 80 px margin each side left examples at 60% of the screen.
        if (W < 600) padL = padR = 16;
        else if (c.parts.some(p=>p.kind==="chip")) padL=padR=40;
        if (H - padT - padB < 160) padT = padB = 24;
        const debuggerBox = canvasControlBox(el, '[data-machine-popup="duo"][data-open="true"],[data-machine-popup="computer"][data-open="true"],[data-machine-popup="pipeline"][data-open="true"],[data-machine-popup="mips"][data-open="true"],[data-machine-popup="inside"][data-open="true"]');
        if (debuggerBox) {
          if (debuggerBox.w < W * .46) padR = W - debuggerBox.x + 16;
          else if (H - padB - debuggerBox.y - debuggerBox.h > 140) padT = debuggerBox.y + debuggerBox.h + 8;
        }
        // Reserve the heading plus a two-line explanation and the value
        // above the return bus. Stepping never moves the board to make room.
        const tasks = el.parentElement?.querySelector<HTMLElement>("[data-path-picker][data-datapath]");
        if (tasks && getComputedStyle(tasks).visibility !== "hidden") {
          const origin = el.getBoundingClientRect().top;
          const bottom = tasks.getBoundingClientRect().bottom;
          const tabs = tasks.querySelector('[role="group"]')?.getBoundingClientRect().bottom ?? bottom;
          padT = Math.max(padT, Math.min(Math.max(bottom+32, tabs+108)-origin, H-padB-110));
        }
        // Keep the goal beside the pins, or above them on a narrow board.
        // Reserve room for the expanded truth table so toggling it never moves a pin.
        const goal = canvasControlBox(el, ".cs-share-goal");
        if (goal && goal.w < W * .42 && W >= 700) {
          const left = goal.x < W / 2;
          padL = left ? goal.x + goal.w + 24 : 32;
          padR = left ? 32 : W - goal.x + 24;
        } else if (goal) {
          const height = canvasControlBox(el, "[data-art-goal]") ? goal.h : Math.min(H / 2, 400);
          padT = Math.min(goal.y + height + 18, Math.max(0, H - padB - 120));
          padL = padR = 16;
        }
      }
      framedLayouts.remember(`${s.project.id}:${s.active}`, W, H);
      // A puzzle is staged: the circuit and its solution room fill a calm share of the free space beside the goal card.
      const camera = fitViewport({ x0: x0 * G, y0: y0 * G, x1: x1 * G, y1: y1 * G }, W, H, { left: padL, right: padR, top: padT, bottom: padB }, introductory || reuse ? { maxZoom: reuse ? 3 : 4.7, fill: W < 600 ? STAGED_FILL_PHONE : .88 } : staged ? { fill: W < 600 ? STAGED_FILL_PHONE : busLesson ? .84 : ghost.get().parts.length ? .94 : x1 - x0 > WIDE_BOARD ? .8 : STAGED_FILL } : undefined);
      // A tall bank of outputs on a short phone can leave room beside each LED but
      // less than one line above it. Use that spare width before shrinking the names.
      const beside = busLesson && camera.zoom < .68 && (x1 - x0) * G * camera.zoom < W - padL - padR - 108;
      if (boardLabels.get().above !== (above && !beside)) boardLabels.set({ above: above && !beside });
      // Small circuits keep full detail at the zoom Fit chose; big ones (a CPU) still simplify for speed.
      setFittedZoom(c.parts.length <= FULL_DETAIL_PARTS ? camera.zoom : Infinity);
      editor.set({ camera });
    });
    return () => cancelAnimationFrame(frame);
  }, [fit, active, introductory, reuse, busLesson, isolated]);

  // Opening a board in a different layout than it was framed for (a phone, then a laptop; a window
  // resized while on Home) frames it again instead of keeping a camera that leaves it tiny or cut off.
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const frame = requestAnimationFrame(() => {
      const s = editor.get();
      if (!el.isConnected || (!s.project.workshop && !s.project.levelId)) return;
      if (framedLayouts.changed(`${s.project.id}:${s.active}`, el.clientWidth, el.clientHeight)) requestFit();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  /* ---------- Wheel: Figma-style. Scroll pans (Shift = horizontal); ⌘/Ctrl + wheel or pinch zooms at the cursor ---------- */
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const c = editor.get().camera;
      const act = wheelAction(e);
      if (act.kind === "zoom") editor.set({ camera: zoomAt(c, e.clientX - r.left, e.clientY - r.top, act.factor) });
      else editor.set({ camera: { ...c, x: c.x + act.dx / c.zoom, y: c.y + act.dy / c.zoom } });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  /** Losing the pointer or pressing Escape abandons a draft, rather than leaving a button or drag stuck. */
  const cancelPointerGesture = (preserveTouches = false) => {
    const d = drag.current;
    const pointer = activePointer.current;
    drag.current = null;
    activePointer.current = null;
    if (!preserveTouches) {
      touches.current.clear();
      pinch.current = null;
      if (pointer !== null && svgRef.current?.hasPointerCapture(pointer)) svgRef.current.releasePointerCapture(pointer);
    }
    setDragView(null);
    setPanning(false);
    setGuide(null);
    if (d?.type === "press") setUserInput(d.key, 0);
    else if (d?.type === "move" || (d?.type === "seg" && d.moved)) cancelGesture();
    else if (d?.type === "marquee" && editor.get().project.id === d.project && editor.get().active === d.active) editor.set({ selection: d.originalSelection });
    else if (d?.type === "pan" && !preserveTouches) editor.set({ camera: d.cam });
    return !!d;
  };
  useEffect(() => {
    const cancel = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !cancelPointerGesture()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    const outside = (event: PointerEvent) => {
      const d = drag.current;
      if (d?.type === "wire" && d.tap === "waiting" &&
          (event.button !== 0 || !svgRef.current?.contains(event.target as Node))) cancelPointerGesture();
    };
    window.addEventListener("pointerdown", outside, true);
    const blur = () => cancelPointerGesture();
    window.addEventListener("keydown", cancel, { capture: true });
    window.addEventListener("blur", blur);
    return () => {
      cancelPointerGesture();
      window.removeEventListener("keydown", cancel, { capture: true });
      window.removeEventListener("blur", blur);
      window.removeEventListener("pointerdown", outside, true);
    };
  }, []);
  useEffect(() => {
    const d = drag.current;
    if (d?.type === "wire" && d.tap === "waiting") cancelPointerGesture();
  }, [project, active, tool, placing, selection]);

  /* ---------- Pointer helpers ---------- */
  const local = (e: { clientX: number; clientY: number }) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { sx: e.clientX - r.left, sy: e.clientY - r.top };
  };
  const toWorld = (e: { clientX: number; clientY: number }) => {
    const { sx, sy } = local(e);
    return screenToWorld(editor.get().camera, sx, sy);
  };
  const pinOf = (part: string, pin: string) => scene.pinByKey.get(`${part}:${pin}`);
  const partOf = (id: string | null | undefined) => (id ? scene.partById.get(id)?.part : undefined);

  /** Wires live on a canvas: hit-test them geometrically, but only where no part / note / pin is on top. */
  const wireAt = (target: Element, w: Vec): WireInfo | null => {
    if (target.closest?.("[data-part],[data-note],[data-pin],[data-wire-end]")) return null;
    const tol = Math.max(0.6, 5 / (editor.get().camera.zoom * G));
    return pickWire(scene, { x: w.x / G, y: w.y / G }, tol);
  };

  const nearestPin = (w: Vec, exclude?: { part: string; pin: string }, radius = PORT_ACQUISITION_PX) => {
    const zoom = editor.get().camera.zoom;
    const cursor = { x: w.x * zoom, y: w.y * zoom };
    const eligible = (pin: PinInfo) => !cables.pins.has(pin.key) && (!exclude || pin.part !== exclude.part || pin.spec.id !== exclude.pin);
    const nearest = acquirePort(scene.pins, cursor,
      (pin) => ({ x: pin.pos.x * G * zoom, y: pin.pos.y * G * zoom }), radius, eligible);
    // A numbered row is also a target, including the staggered column just beyond
    // the ordinary snap radius. Never steal a nearby pad or a part's own control.
    if (nearest || !pinFocus || radius < PORT_ACQUISITION_PX || !showBitNumbers(zoom)) return nearest;
    return acquirePort(scene.pins, cursor, (pin) => {
      if (!/^\d+$/.test(pin.spec.label ?? "") || !isBitFan(scene.partById.get(pin.part)!.part.kind)) return null;
      if (scene.connectedIn.has(pin.key) || scene.connectedOut.has(pin.key)) return null;
      const offset = bitNumberOffset(pin, zoom);
      return { x: pin.pos.x * G * zoom + pin.dir.x * offset, y: pin.pos.y * G * zoom + pin.dir.y * offset };
    }, 8, eligible);
  };

  /* ---------- Touch: two fingers pinch-zoom and pan; one finger on empty canvas pans (like a map) ---------- */
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ cam: Camera; dist: number; world: { x: number; y: number } } | null>(null);
  const pinchState = () => {
    const pts = [...touches.current.values()];
    const a = pts[0]!;
    const b = pts[1]!;
    return { mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, dist: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)) };
  };

  /* ---------- Touch: press and hold opens the same menu as a right-click (delete, rotate, duplicate…) ---------- */
  const longPress = useRef<{ id: number; sx: number; sy: number; timer: number } | null>(null);
  const clearLongPress = () => {
    if (!longPress.current) return;
    window.clearTimeout(longPress.current.timer);
    longPress.current = null;
  };
  useEffect(() => clearLongPress, []);
  const openMenuAt = (target: Element, sx: number, sy: number, fingerPart: string | null = null) => {
    const w = screenToWorld(editor.get().camera, sx, sy);
    const id = target.closest("[data-part]")?.getAttribute("data-part") ?? target.closest("[data-note]")?.getAttribute("data-note") ?? fingerPart ?? undefined;
    const sel = editor.get().selection;
    if (id && !sel.includes(id)) editor.set({ selection: [id] });
    const wire = id ? null : wireAt(target, w);
    // Right-clicking a wire selects it (keeping a multi-wire selection it belongs to), like a part.
    if (wire && !sel.includes(wire.wire.id)) editor.set({ selection: [wire.wire.id] });
    if (!id && !wire) editor.set({ selection: [] });
    setMenu({ sx, sy, wx: w.x / G, wy: w.y / G, part: id, wire: wire?.wire.id });
  };
  const startLongPress = (e: React.PointerEvent, target: Element, sx: number, sy: number) => {
    clearLongPress();
    const fingerPart = touchPartAt(scene.parts, { x: toWorld(e).x / G, y: toWorld(e).y / G }, editor.get().camera.zoom * G);
    const id = e.pointerId;
    const timer = window.setTimeout(() => {
      longPress.current = null;
      const d = drag.current;
      // Only a finger that stayed put on a part, a wire or the board; never mid-wire or mid-move.
      if (activePointer.current !== id || touches.current.size > 1) return;
      if (d && !(d.type === "pan" || ((d.type === "move" || d.type === "seg") && !d.moved))) return;
      cancelPointerGesture(true);
      if (navigator.vibrate) navigator.vibrate(8);
      openMenuAt(target, sx, sy, fingerPart);
    }, LONG_PRESS_MS);
    longPress.current = { id, sx, sy, timer };
  };

  const updateWire = (d: Extract<Drag, { type: "wire" }>, w: Vec, pointerType: string) => {
    d.cur = w;
    if (Math.hypot(w.x - d.pin.pos.x * G, w.y - d.pin.pos.y * G) * editor.get().camera.zoom > 16) d.departed = true;
    const point = { x: w.x / G, y: w.y / G };
    // A direct pad or branch always wins over a forgiving drop on the part body.
    const near = nearestPin(w, d.departed ? undefined : d.from);
    d.branch = undefined;
    if (!near && d.from.dir === "in" && !d.reattach) {
      const wire = pickWire(scene, point, Math.max(0.25, 10 / (editor.get().camera.zoom * G)));
      const branch = wire && wireBranchAt(wire, point);
      if (wire && branch) {
        d.branch = { wire: wire.wire.id, point: branch.point, via: wireBranchVia(branch, d.pin), leg: wireBranchLeg(branch, d.pin) };
        d.target = { ...wire.wire.from, dir: "out", pos: branch.point };
      }
    }
    if (!d.branch) {
      const halo = d.reattach ? 0 : (PORT_ACQUISITION_PX + (pointerType === "touch" ? 14 : 8)) / (editor.get().camera.zoom * G);
      const port = near ?? (d.departed && !lod ? freePortOnBody(scene, d.pin, point, halo) : null);
      d.target = port ? { part: port.part, pin: port.spec.id, dir: port.spec.dir, pos: port.pos } : null;
    }
    setDragView({ ...d });
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") {
      const { sx, sy } = local(e);
      touches.current.set(e.pointerId, { x: sx, y: sy });
      if (touches.current.size === 2) {
        clearLongPress();
        // a second finger turns whatever the first one started into a pinch
        cancelPointerGesture(true);
        const { mid, dist } = pinchState();
        const cam = editor.get().camera;
        pinch.current = { cam, dist, world: { x: cam.x + mid.x / cam.zoom, y: cam.y + mid.y / cam.zoom } };
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
        return;
      }
      if (pinch.current) return;
    }
    if (activePointer.current !== null && activePointer.current !== e.pointerId) return;
    if (editingNote) setEditingNote(null);
    if (menu) setMenu(null);
    if (fitOffer) setFitOffer(null);
    // A right-click (or a Mac Control-click) only opens the menu. Capturing the pointer here would retarget
    // the contextmenu event to the canvas root, losing the part under the pointer (and its selection).
    if (e.button === 2 || (e.button === 0 && e.ctrlKey && e.pointerType === "mouse" && IS_MAC)) return;
    const target = e.target as Element;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    activePointer.current = e.pointerId;
    const { sx, sy } = local(e);
    const w = toWorld(e);
    const s = editor.get();
    editor.set({ quickAdd: null });
    if (e.pointerType === "touch" && tool !== "hand") startLongPress(e, target, sx, sy);

    const pending = drag.current;
    if (pending?.type === "wire" && pending.tap === "waiting" && !keyState.space) {
      // Touch produces no hover event. Acquire the same target as a drag at the tap position.
      pending.tap = "finish";
      updateWire(pending, w, e.pointerType);
      return;
    }
    if (e.button === 1 || tool === "hand" || keyState.space) {
      setDragView(null);
      drag.current = { type: "pan", sx, sy, cam: s.camera };
      setPanning(true);
      return;
    }

    // A selected wire's end handle: pick that end up and drop it on another pin.
    const endEl = target.closest("[data-wire-end]");
    if (endEl) {
      const wid = endEl.getAttribute("data-wire")!;
      const end = endEl.getAttribute("data-wire-end") === "from" ? "from" : "to";
      const wi = scene.wireById.get(wid);
      const fixedRef = wi ? (end === "to" ? wi.wire.from : wi.wire.to) : null;
      const fixed = fixedRef ? pinOf(fixedRef.part, fixedRef.pin) : undefined;
      if (fixed) {
        drag.current = { type: "wire", origin: circuit, from: { part: fixed.part, pin: fixed.spec.id, dir: fixed.spec.dir }, pin: fixed, cur: w, target: null, reattach: { wire: wid, end } };
        setDragView({ ...drag.current });
        sfx("pick");
        return;
      }
    }

    const pinEl = target.closest("[data-pin]");
    // A fingertip that lands just outside a small part (a switch drawn 20 px tall) still means that part:
    // every part is at least 44 × 44 screen pixels to a finger.
    const fingerPart = e.pointerType === "touch" && !lod && !pinEl && !target.closest("[data-part],[data-note],[data-wire-end]")
      ? touchPartAt(scene.parts, { x: w.x / G, y: w.y / G }, s.camera.zoom * G) : null;
    // A direct hit on the conductor beats magnetic snap. Otherwise the
    // acquisition zones at both ends can swallow the entire wire at Fit.
    const wire = wireAt(target, w);
    const pp = pinEl ? pinOf(pinEl.getAttribute("data-part-of")!, pinEl.getAttribute("data-pin")!)
      : lod || wire || target.closest("[data-note]") ? null : nearestPin(w, undefined, target.closest("[data-part]") || fingerPart ? 8 : PORT_ACQUISITION_PX);
    if (pp && pp.spec.dir === "in" && tool !== "wire") {
      const existing = circuit.wires.find(wire => wire.to.part === pp.part && wire.to.pin === pp.spec.id);
      const fixed = existing && pinOf(existing.from.part, existing.from.pin);
      if (existing && fixed) {
        drag.current = { type: "wire", origin: circuit, from: { part: fixed.part, pin: fixed.spec.id, dir: "out" }, pin: fixed, cur: w, target: null, reattach: { wire: existing.id, end: "to" } };
        setDragView({ ...drag.current });
        sfx("pick");
        return;
      }
    }
    if (pp) {
        drag.current = { type: "wire", origin: circuit, from: { part: pp.part, pin: pp.spec.id, dir: pp.spec.dir }, pin: pp, cur: w, target: null,
          tap: pinEl && !project.levelId && !project.workshop ? { x: sx, y: sy } : undefined };
        setDragView({ ...drag.current });
        sfx("pick");
        return;
    }

    const partEl = target.closest("[data-part]");
    const noteEl = target.closest("[data-note]");
    const id = partEl?.getAttribute("data-part") ?? noteEl?.getAttribute("data-note") ?? fingerPart;
    if (id) {
      const part = partOf(id);
      const inputAction = part ? inputActionAt(part, s.project, { x: w.x / G, y: w.y / G }, e) : null;
      if (part && !engine.inputIsDriven(part.id) && inputAction === "press") {
        setUserInput(part.id, 1);
        drag.current = { type: "press", key: part.id };
        sfx("click");
        return;
      }
      const bankBit =
        part?.kind === "const" &&
        !part.locked &&
        s.selection.length === 1 &&
        selSet.has(id) &&
        !inputSelectionModifier(e)
          ? (target.closest("[data-bank-bit]")?.getAttribute("data-bank-bit") ?? undefined)
          : undefined;
      let sel = s.selection;
      let shiftToggle: string | undefined;
      if (e.shiftKey) {
        if (selSet.has(id)) shiftToggle = id;
        else sel = [...sel, id];
      } else if (!selSet.has(id)) sel = [id];
      if (e.altKey && !part?.locked) {
        editor.set({ selection: sel });
        duplicateSelection(0);
        sel = editor.get().selection;
      }
      if (!inputAction || (part && engine.inputIsDriven(part.id))) editor.set({ selection: sel });
      const cur = activeCircuit();
      const { origin, vias } = captureSelectionMove(cur, sel);
      beginGesture();
      const anchors = origin.size <= 40 ? straightAnchors(scene, new Set(origin.keys())) : [];
      drag.current = { type: "move", gx: w.x / G, gy: w.y / G, origin, vias, anchors, attachmentScene: scene, originalRotation: cur.parts.find((p) => p.id === id)?.rot ?? 0, moved: false, clicked: id, shiftToggle, inputAction, bankBit, before: s.selection, sx, sy };
      return;
    }

    if (wire) {
      const wid = wire.wire.id;
      if (tool === "wire") {
        const branch = wireBranchAt(wire, { x: w.x / G, y: w.y / G });
        const source = pinOf(wire.wire.from.part, wire.wire.from.pin);
        if (branch && source) {
          const pin = { ...source, pos: branch.point, dir: branch.horizontal ? { x: 0, y: -1 } : { x: 1, y: 0 } };
          drag.current = { type: "wire", origin: circuit, from: { ...wire.wire.from, dir: "out" }, pin, cur: w, target: null, originBranch: { ...branch, wire: wid } };
          setDragView({ ...drag.current });
        }
        return;
      }
      if (e.shiftKey) {
        editor.set({ selection: s.selection.includes(wid) ? s.selection.filter((x) => x !== wid) : [...s.selection, wid] });
        return;
      }
      editor.set({ selection: [wid] });
      // Grab the segment under the pointer: dragging moves it perpendicular to itself (FigJam connectors).
      const g = { x: w.x / G, y: w.y / G };
      const k = pickSegment(wire, g);
      const a = pinOf(wire.wire.from.part, wire.wire.from.pin);
      const b = pinOf(wire.wire.to.part, wire.wire.to.pin);
      if (k >= 0 && a && b) {
        drag.current = { type: "seg", wire: wid, k, horiz: segmentIsHorizontal(wire.pts, k), pts: wire.pts, a, b, g0: g, cur: g, sx, sy, moved: false, last: 0, origVia: wire.wire.via };
      }
      return;
    }

    if (tool === "wire") return;
    // In levels and the Workshop there is no tool rail: dragging the empty board moves the view, like a map.
    // Shift-drag still draws a selection box.
    if (e.pointerType === "touch" || (gameBoard(s.project) && !e.shiftKey)) {
      // on a phone, one finger on empty canvas moves the view; selecting is a tap
      editor.set({ selection: [] });
      drag.current = { type: "pan", sx, sy, cam: s.camera };
      setPanning(true);
      return;
    }
    drag.current = { type: "marquee", x0: w.x, y0: w.y, x1: w.x, y1: w.y, base: e.shiftKey ? s.selection : [], originalSelection: s.selection, project: s.project.id, active: s.active };
    if (!e.shiftKey) editor.set({ selection: [] });
    setDragView({ ...drag.current });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const held = longPress.current;
    if (held && held.id === e.pointerId) {
      const p = local(e);
      if (Math.hypot(p.sx - held.sx, p.sy - held.sy) > TOUCH_SLOP_PX) clearLongPress();
    }
    if (e.pointerType === "touch" && touches.current.has(e.pointerId)) {
      const p = local(e);
      touches.current.set(e.pointerId, { x: p.sx, y: p.sy });
      const pz = pinch.current;
      if (pz && touches.current.size >= 2) {
        const { mid, dist } = pinchState();
        const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, pz.cam.zoom * (dist / pz.dist)));
        // the world point that started between the fingers stays between the fingers
        editor.set({ camera: { zoom, x: pz.world.x - mid.x / zoom, y: pz.world.y - mid.y / zoom } });
        return;
      }
      if (pz) return;
    }
    const d = drag.current;
    const { sx, sy } = local(e);
    const w = toWorld(e);
    if (!d) {
      updateHover(e, sx, sy, w);
      return;
    }
    if (d.type === "pan") {
      editor.set({ camera: { ...d.cam, x: d.cam.x - (sx - d.sx) / d.cam.zoom, y: d.cam.y - (sy - d.sy) / d.cam.zoom } });
    } else if (d.type === "marquee") {
      d.x1 = w.x;
      d.y1 = w.y;
      const x0 = Math.min(d.x0, d.x1) / G;
      const x1 = Math.max(d.x0, d.x1) / G;
      const y0 = Math.min(d.y0, d.y1) / G;
      const y1 = Math.max(d.y0, d.y1) / G;
      const hit: string[] = [];
      for (const p of scene.parts) if (p.x0 < x1 && p.x1 > x0 && p.y0 < y1 && p.y1 > y0) hit.push(p.part.id);
      const notes = circuit.notes.filter((n) => n.x < x1 && n.x + 14 > x0 && n.y < y1 && n.y + 5 > y0).map((n) => n.id);
      editor.set({ selection: [...new Set([...d.base, ...hit, ...notes])] });
      setDragView({ ...d });
    } else if (d.type === "move") {
      // A fingertip wobbles while tapping: a tap on a switch must flip it, not nudge the part.
      if (!d.moved && Math.hypot(sx - d.sx, sy - d.sy) < (e.pointerType === "touch" ? TOUCH_SLOP_PX : 4)) return;
      const dx = Math.round(w.x / G - d.gx);
      // A pin one cell off its partner's row takes that row, so the wire runs straight (⌘/Ctrl: no snapping).
      const snap = e.metaKey || e.ctrlKey ? { dy: Math.round(w.y / G - d.gy), guide: null } : snapStraight(d.anchors, dx, Math.round(w.y / G - d.gy));
      const dy = snap.dy;
      if (!d.moved) {
        d.moved = true;
        if (d.inputAction && d.clicked && !d.before.includes(d.clicked)) editor.set({ selection: [d.clicked] });
      }
      setGuide((previous) => previous?.x0 === snap.guide?.x0 && previous?.x1 === snap.guide?.x1 && previous?.y === snap.guide?.y ? previous : snap.guide);
      live((c) => {
        let moved = applySelectionMove(c, d, dx, dy);
        d.attachment = null;
        if (d.origin.size === 1 && d.clicked) {
          moved = { ...moved, parts: moved.parts.map((p) => p.id === d.clicked ? { ...p, rot: d.originalRotation } : p) };
          const part = moved.parts.find((p) => p.id === d.clicked);
          if (part && !e.metaKey && !e.ctrlKey) {
            d.attachment = planIndicatorAttachment(moved, project, part, { x: w.x / G, y: w.y / G }, 10 / (z * G), d.attachmentScene);
            const plan = d.attachment;
            if (plan) moved = { ...moved, parts: moved.parts.map((p) => p.id === part.id ? plan.part : p) };
          }
        }
        return moved;
      });
      setDragView({ ...d });
    } else if (d.type === "seg") {
      d.cur = { x: w.x / G, y: w.y / G };
      if (!d.moved && Math.hypot(sx - d.sx, sy - d.sy) < (e.pointerType === "touch" ? TOUCH_SLOP_PX : 4)) return;
      if (!d.moved) {
        d.moved = true;
        beginGesture();
      }
      const requested = d.horiz ? d.cur.y - d.g0.y : d.cur.x - d.g0.x;
      const { delta, via } = draggedSegmentVia(d, requested);
      if (delta !== d.last) {
        d.last = delta;
        setWireViaLive(d.wire, via);
      }
      setDragView({ ...d });
    } else if (d.type === "wire") {
      updateWire(d, w, e.pointerType);
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (longPress.current?.id === e.pointerId) clearLongPress();
    if (e.pointerType === "touch") {
      touches.current.delete(e.pointerId);
      if (pinch.current) {
        if (touches.current.size < 2) pinch.current = null;
        return;
      }
    }
    if (activePointer.current !== e.pointerId) return;
    const d = drag.current;
    activePointer.current = null;
    const release = local(e);
    if (d?.type === "wire" && typeof d.tap === "object" && !d.departed &&
        Math.hypot(release.sx - d.tap.x, release.sy - d.tap.y) <= (e.pointerType === "touch" ? TOUCH_SLOP_PX : 4)) {
      d.tap = "waiting";
      d.target = null;
      d.branch = undefined;
      setDragView({ ...d });
      return;
    }
    drag.current = null;
    setDragView(null);
    setPanning(false);
    setGuide(null);
    if (!d) return;
    if (d.type === "move") {
      if (d.moved && d.attachment) live((c) => applyIndicatorAttachment(c, d.attachment!, uid("w_")));
      endGesture();
      if (!d.moved && d.clicked) {
        const part = partOf(d.clicked);
        if (part?.kind === "screen" && part.id === "display" && Number(part.props.res??4)===4 && active === project.main && isPixelComputer(project) && !inputSelectionModifier(e)) {
          const hit=toWorld(e);
          const {w,h} = partGeom(part,project);
          const pixel = screenPixel(hit.x-part.x*G,hit.y-part.y*G,w*G,h*G,16,part.rot);
          if (pixel !== undefined) pickPixel(project,pixel);
        }
        if (d.shiftToggle) editor.set((s) => ({ selection: s.selection.filter((x) => x !== d.shiftToggle) }));
        if (
          part?.kind === "const" &&
          !part.locked &&
          d.bankBit !== undefined &&
          !inputSelectionModifier(e)
        ) {
          const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-bank-bit]");
          if (
            hit?.getAttribute("data-bank-bit") === d.bankBit &&
            hit.closest("[data-part]")?.getAttribute("data-part") === part.id
          ) {
            setProp(
              part.id,
              "value",
              (Number(part.props.value ?? 1) ^ (1 << Number(d.bankBit))) >>> 0,
            );
            sfx("click");
          }
        } else if (part?.kind === "switch" && !engine.inputIsDriven(part.id) && d.inputAction === "toggle" && !inputSelectionModifier(e)) {
          setUserInput(part.id, engine.getInput(part.id) ^ 1);
          sfx(engine.getInput(part.id) ? "on" : "off");
          editor.set({ selection: d.before });
        } else if (part?.kind === "number" && !engine.inputIsDriven(part.id) && (d.inputAction === 1 || d.inputAction === -1)) {
          const w = toWorld(e);
          const step = inputActionAt(part, editor.get().project, { x: w.x / G, y: w.y / G }, e);
          if (step !== d.inputAction) return;
          const bits = Number(propsOf(part).bits ?? 4);
          if (bits>32) engine.setWord(part.id,(BigInt(Number(engine.nodeAt(part.id)?.state.high??0))<<32n)+BigInt(engine.getInput(part.id)+step));
          else setUserInput(part.id, (engine.getInput(part.id) + step + 2 ** bits) % 2 ** bits);
          sfx("click");
          editor.set({ selection: d.before });
        }
      } else if (d.moved) {
        sfx("drop");
      }
    } else if (d.type === "press") {
      setUserInput(d.key, 0);
    } else if (d.type === "seg") {
      if (d.moved) {
        endGesture();
        sfx("drop");
      }
    } else if (d.type === "wire") {
      if (d.origin !== activeCircuit()) return;
      if (d.tap === "finish" && (!d.target || (d.target.part === d.from.part && d.target.pin === d.from.pin))) return;
      if (d.target) {
        const targetPin = pinOf(d.target.part, d.target.pin);
        const via = d.branch?.via ?? (d.originBranch && targetPin ? wireBranchVia(d.originBranch, targetPin) : undefined);
        if (dropWire(d, via)) sfx("connect");
        else if (!d.reattach) {
          const a: AdapterPin = { part: d.from.part, pin: d.from.pin, dir: d.from.dir };
          const b: AdapterPin = { part: d.target.part, pin: d.target.pin, dir: d.target.dir };
          const plan = insertWidthAdapter(activeCircuit(), editor.get().project, a, b);
          if (plan) {
            const { sx, sy } = local(e);
            setFitOffer({ sx, sy, a, b, kind: plan.kind });
          }
        }
      } else if (!d.reattach) {
        const { sx, sy } = local(e);
        const dist = Math.hypot(d.cur.x - d.pin.pos.x * G, d.cur.y - d.pin.pos.y * G);
        if (dist > 12) editor.set({ quickAdd: { sx, sy, wx: d.cur.x / G, wy: d.cur.y / G, from: d.from } });
      }
    }
  };

  const updateHover = (e: React.PointerEvent, sx: number, sy: number, w: Vec) => {
    const target = e.target as Element;
    const pinEl = target.closest?.("[data-pin]");
    const wire = wireAt(target, w);
    const pp = pinEl ? pinOf(pinEl.getAttribute("data-part-of")!, pinEl.getAttribute("data-pin")!)
      : lod || wire || target.closest?.("[data-note],[data-wire-end]") ? null : nearestPin(w, undefined, target.closest?.("[data-part]") ? 8 : PORT_ACQUISITION_PX);
    if (pp) {
      setHoverPin(pp.key);
      setHoverWire(null);
      setHover({ sx, sy, kind: "pin", id: pp.key });
      return;
    }
    setHoverPin(null);
    setHoverWire(wire ? wire.wire.id : null);
    setHoverSeg(wire ? pickSegment(wire, { x: w.x / G, y: w.y / G }) : -1);
    if (wire) {
      setHover({ sx, sy, kind: "wire", id: wire.wire.id });
      return;
    }
    const partId = target.closest?.("[data-part]")?.getAttribute("data-part");
    if (partId && scene.partById.has(partId) && !target.closest?.("[data-open-package], [data-chip-package]:has([data-stage-art])")) {
      setHover({ sx, sy, kind: "part", id: partId });
      return;
    }
    if (hover) setHover(null);
  };

  const onDoubleClick = (e: React.MouseEvent) => {
    const eventTarget = e.target as Element;
    // Pointer capture retargets compatibility double-clicks to the SVG, after capture has ended.
    // Resolve the visible hit again so chip entry and note editing use the part under the pointer.
    const hit = eventTarget === e.currentTarget ? document.elementFromPoint(e.clientX, e.clientY) : null;
    const target = hit && e.currentTarget.contains(hit) ? hit : eventTarget;
    // Two quick taps on a pin cancel or restart wiring. Never open the blank-canvas picker there.
    if (target.closest("[data-pin],[data-wire-end]")) return;
    const partEl = target.closest("[data-part]");
    if (partEl) {
      const id = partEl.getAttribute("data-part")!;
      const part = partOf(id);
      // Double-click a name to type a new one, like a layer in Figma; double-click a body to look inside.
      if (part && !part.locked && target.closest(".part-label")) startBoardRename(id);
      else if (part?.kind === "chip") enterChip(id);
      else if (part && canOpenGateCircuit(part)) openGateCircuit(id);
      else if (part && renamesOnDoubleClick(part)) startBoardRename(id);
      return;
    }
    const noteEl = target.closest("[data-note]");
    if (noteEl) {
      setEditingNote(noteEl.getAttribute("data-note"));
      return;
    }
    const w = toWorld(e);
    if (target.closest("[data-wire-end]")) return;
    const wire = wireAt(target, w);
    if (wire) {
      // Double-click a wire: forget its manual route and auto-route it again.
      if (wire.wire.via) {
        setWireVia(wire.wire.id, undefined);
        sfx("click");
      }
      return;
    }
    const { sx, sy } = local(e);
    editor.set({ quickAdd: { sx, sy, wx: w.x / G, wy: w.y / G } });
  };

  /* ---------- Signals ---------- */
  const sigFor = (info: PartInfo): { sig: Record<string, Sig>; key: string } => {
    const sig: Record<string, Sig> = {};
    let key = "";
    for (const pin of info.pins) {
      const net = nets.pin[pin.idx] ?? -1;
      if (net < 0) continue;
      const val = netVal(net, pin.spec.width);
      const wide=pin.spec.width>32;
      const z=engine.z[net];
      sig[pin.spec.id] = { ...val, w: pin.spec.width };
      if(wide||z)key += [engine.high[net],engine.highUnknown[net],z].join(".")+"|";
      key += `${pin.spec.id}${val.v}.${val.u};`;
    }
    return { sig, key };
  };
  const litFor = (info: PartInfo) => {
    const kind = info.part.kind;
    if ((kind === "switch" || kind === "button") && !engine.inputIsDriven(info.part.id)) return engine.getInput(info.part.id) === 1;
    const pin = kind === "led" ? info.pins.find((p) => p.spec.dir === "in") : info.pins.find((p) => p.spec.dir === "out");
    if (!pin) return false;
    const net = nets.pin[pin.idx] ?? -1;
    if (net < 0) return false;
    const val = netVal(net, pin.spec.width);
    return !val.u && val.v !== 0;
  };

  const z = cam.zoom;
  const lod = isLod(z);
  const detail = z >= DETAIL_ZOOM;
  const peek=z>=2.8&&!factory;
  const gridStep = G * 2 ** Math.max(0, Math.ceil(Math.log2(18 / (G * z))));
  const view = { x: cam.x, y: cam.y, w: size.w / z, h: size.h / z };
  // Parts live in square tiles (bigger when zoomed out). The board draws the tiles the view touches:
  // a pan only mounts and unmounts tiles at the edge, and an edit only re-renders the tile it touched.
  const vr = viewRect(cam, size.w, size.h, 80);
  const tile = Math.max(PART_TILE, PART_TILE / 2 ** Math.floor(Math.log2(z)));
  const tiles = useMemo(() => partTiles(scene, tile), [scene, tile]);
  const tx0 = Math.floor((vr.x0 - PART_REACH) / tile),
    ty0 = Math.floor((vr.y0 - PART_REACH) / tile),
    tx1 = Math.floor(vr.x1 / tile),
    ty1 = Math.floor(vr.y1 / tile);
  const shown = useMemo(() => {
    const out: { key: string; infos: PartInfo[] }[] = [];
    for (let ty = ty0; ty <= ty1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        const infos = tiles.get(`${tx},${ty}`);
        if (infos) out.push({ key: `${tx},${ty}`, infos });
      }
    return out;
  }, [tiles, tx0, ty0, tx1, ty1]);
  const visParts = useMemo(() => shown.flatMap((t) => t.infos), [shown]);
  /** Zoom in quarter-octave steps for zoom-dependent drawing, so a smooth zoom re-renders a few times, not every frame. */
  const glyphZoom = 2 ** (Math.round(Math.log2(z) * 4) / 4);
  const lite = factory && z < FACTORY_LITE_ZOOM;


  const wireDraft = dragView?.type === "wire" ? dragView : null;
  const wirePreview = useMemo(() => wireDraft ? {
    ...previewWire(project, circuit, wireDraft.from, wireDraft.target, wireDraft.reattach),
    waiting: wireDraft.tap === "waiting",
  } : null, [project, circuit, wireDraft?.from, wireDraft?.target, wireDraft?.reattach, wireDraft?.tap]);
  const wireAssessment = wirePreview?.assessment ?? null;
  const wireTone = connectionTone(wireAssessment);
  const draftPath = useMemo(() => {
    if (!wireDraft) return null;
    const a = wireDraft.pin;
    const target = wireDraft.target && !wireDraft.branch ? scene.pinByKey.get(`${wireDraft.target.part}:${wireDraft.target.pin}`) : undefined;
    if (wireDraft.target && !target && !wireDraft.branch) return null;
    const owner = target?.part === wireDraft.from.part ? circuit.parts.find(part => part.id === wireDraft.from.part) : undefined;
    const pts = wireDraft.branch?.leg ?? (wireDraft.originBranch && target ? wireBranchLeg(wireDraft.originBranch, target) : null) ?? wireDraftPoints(a, { x: wireDraft.cur.x / G, y: wireDraft.cur.y / G }, target, owner ? partBounds(owner, project) : undefined);
    return roundedPath(pts.map((p) => ({ x: p.x * G, y: p.y * G })), 6);
  }, [wireDraft, scene, circuit, project]);

  // The parts and pins only change with the document, the signals, the selection and the zoom tier:
  // panning reuses them as they are (only the world transform moves).
  // Parts render in chunks that only re-render when one of their parts, its signals, or the drawing
  // style changed: dragging one part of a 4,000-part CPU re-renders one chunk, not the whole board.
  const coreReference = active === project.main && isCoreArray(project)
    ? circuit.parts.find(part => part.kind === "chip" && part.props.circuit === "main")?.id : undefined;
  const renderPart = (info: PartInfo) => {
            const part = info.part;
            const sel = selSet.has(part.id);
            const chipC = part.kind === "chip" ? project.circuits[String(part.props.circuit)] : undefined;
            if (lod) {
              const W = (info.x1 - info.x0) * G;
              const H = (info.y1 - info.y0) * G;
              return (
                <g key={part.id} data-part={part.id} className={`part kind-${part.kind} cv-lod-part${sel ? " selected" : ""}${part.locked ? " locked" : ""}`} transform={`translate(${part.x * G} ${part.y * G})`}>
                  <PartLod kind={part.kind} W={W} H={H} hue={partHue(part.kind, part.props, chipC?.color)} lit={litFor(info)} selected={sel} glyph={chipC ? chipC.glyph || chipC.name.slice(0, 4).toUpperCase() : undefined} showGlyph={!!chipC && W * glyphZoom >= 26 && H * glyphZoom >= 12} factory={factory} />
                </g>
              );
            }
            const { sig, key } = sigFor(info);
            const isInput = part.kind === "switch" || part.kind === "number" || part.kind === "button";
            const st = part.kind === "screen" ? engine.nodeAt(part.id)?.state : undefined;
            return (
              <PartView
                key={part.id}
                info={info}
                sig={sig}
                sigKey={key}
                selected={sel}
                critical={!!critical?.has(part.id)}
                locale={locale}
                input={isInput ? engine.getInput(part.id) : undefined}
                inputDriven={isInput && engine.inputIsDriven(part.id)}
                fb={st?.fb}
                fbVer={st ? (st.ver ?? 0) + (st.fb?.length ?? 0) * 1e6 : undefined}
                peek={peek&&chipC?.parts.length&&chipC.parts.length<=256&&!part.rot&&info.geom.w>=8&&info.geom.h>=7?project:undefined}
                chipDesign={chipC?.design}
                chipFace={chipC?.face}
                chipName={chipC?.name}
                chipColor={chipC ? (chipC.color ?? "#7c5cff") : undefined}
                chipGlyph={chipC?.glyph}
                duo={active==="duo"&&isDuo(project)&&["A","B","L1A","L1B","ram"].includes(part.id)&&!part.rot}
                coreReference={chipC?.id === "main" && !part.rot ? coreReference : undefined}
                chipCost={chipC ? platformCostText(locale, circuitGates(chipC, project), circuitTiming(chipC, project).slowestPs, partArea(part, project)) : undefined}
                detail={detail}
                lite={lite}
              />
            );
          };
  const chunks = shown;
  const chunkSignals = useMemo(
    () =>
      chunks.map(({ infos }) => {
        let sig = "";
        for (const info of infos) {
          const kind = info.part.kind;
          if (lod) sig += litFor(info) ? "1" : "0";
          else {
            sig += sigFor(info).key;
            if (kind === "switch" || kind === "number" || kind === "button") sig += `|${engine.getInput(info.part.id)}${engine.inputIsDriven(info.part.id) ? "d" : ""}`;
            if (kind === "screen") {
              const st = engine.nodeAt(info.part.id)?.state;
              sig += `|${st ? (st.ver ?? 0) + (st.fb?.length ?? 0) * 1e6 : ""}`;
            }
          }
          sig += ",";
        }
        return sig;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chunks, lod, nets, simVersion],
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const chunkStyle = useMemo(() => ({}), [peek, focus, lod, glyphZoom, detail, selSet, critical, locale, factory, lite]);
  // A chunk re-renders only when these change, so the element list itself is kept too (a pan builds nothing).
  const partsLayer = useMemo(
    () =>
      chunks.map(({ key, infos }, i) => (
        <PartChunk key={key} infos={infos} signals={chunkSignals[i]!} look={chunkStyle} circuits={infos.some((info) => info.part.kind === "chip") ? project.circuits : null} render={focus ? info=><g key={info.part.id} data-path-muted={focus.parts.has(info.part.id)?undefined:""}>{renderPart(info)}</g> : renderPart} />
      )),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chunks, chunkSignals, chunkStyle, project.circuits],
  );
  const draftFrom = wireDraft?.from;
  const draftPin = wireDraft?.pin;
  const draftTarget = wireDraft?.target && !wireDraft.branch ? `${wireDraft.target.part}:${wireDraft.target.pin}` : null;
  const draftMisfit = wireAssessment?.status === "width-mismatch";
  /** Pins at either end of a wire whose widths disagree: their pads show the error red, like the wire. */
  const wrongWidth = useMemo(() => {
    const out = new Set<string>();
    for (const w of scene.wires) if (w.mismatch) out.add(`${w.wire.from.part}:${w.wire.from.pin}`).add(`${w.wire.to.part}:${w.wire.to.pin}`);
    return out;
  }, [scene]);
  const pinsLayer = useMemo(
    () => !lod && (
            <g data-pins="">
              {visParts.map((info) =>
                info.pins.map((p) => {
                  if(cables.pins.has(p.key))return null;
                  if((path?.id==="flow" || (visible && !wireDraft)) && !focus?.pins.has(p.key))return null;
                  const connected = p.spec.dir === "in" ? scene.connectedIn.has(p.key) : scene.connectedOut.has(p.key);
                  const compatible = !!draftFrom && !!draftPin && connectionCompatibility({ ...draftFrom, dir: draftPin.spec.dir, width: draftPin.spec.width }, { part: p.part, pin: p.spec.id, dir: p.spec.dir, width: p.spec.width }) === "connect";
                  const isTarget = draftTarget === p.key;
                  const misfit = isTarget && draftMisfit;
                  const offPath = focus && !focus.pins.has(p.key);
                  const unavailable = draftFrom && !compatible && !isTarget && draftPin?.key !== p.key;
                  const dimmed = !!(offPath || unavailable) && !wrongWidth.has(p.key);
                  // A wired pad is filled with the live colour of the wire seated in it.
                  const net = connected ? (nets.pin[p.idx] ?? -1) : -1;
                  const color = !connected ? "" : wrongWidth.has(p.key) ? "var(--sig-err)" : net >= 0 ? sigColor({ ...netVal(net, p.spec.width), w: p.spec.width }) : p.spec.width > 1 ? "var(--sig-bus)" : "var(--sig-low)";
                  return <PinView key={p.key} fan={isBitFan(info.part.kind)} gate={!factory && !wrongWidth.has(p.key) && LIBRARY[info.part.kind]?.isGate} showIndex={busLesson} indicator={info.part.kind === "led"} constant={info.part.kind === "const"} pin={p} connected={connected} color={color} compatible={compatible} dimmed={dimmed} isTarget={isTarget} misfit={misfit} tone={isTarget ? wireTone : "ready"} hovered={(net >= 0 && net === hoverNet) || hoverPin === p.key || draftPin?.key === p.key} zoom={z} />;
                }),
              )}
            </g>
          ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visParts, lod, scene, nets, simVersion, focus, cables.pins, factory, busLesson, draftFrom, draftPin, draftTarget, draftMisfit, wireTone, hoverPin, hoverNet, z, wrongWidth],
  );

  /* ---------- Wire segment affordance: highlight the grabbable run, resize cursor along its normal ---------- */
  const segDrag = dragView?.type === "seg" ? dragView : null;
  const segHi = (() => {
    if (lod || (dragView && !segDrag)) return null;
    const id = segDrag ? segDrag.wire : hoverWire;
    const wi = id ? scene.wireById.get(id) : undefined;
    if (!wi) return null;
    const k = segDrag ? pickSegment(wi, segDrag.cur) : hoverSeg;
    if (k < 0 || k >= wi.px.length - 1) return null;
    return { a: wi.px[k]!, b: wi.px[k + 1]!, horiz: segmentIsHorizontal(wi.pts, k) };
  })();
  const segCursor = segDrag ? (segDrag.horiz ? "ns-resize" : "ew-resize") : segHi ? (segHi.horiz ? "ns-resize" : "ew-resize") : null;
  const cursor = panning ? "grabbing" : tool === "hand" || keyState.space ? "grab" : wireDraft || tool === "wire" ? "crosshair" : (segCursor ?? (gameBoard(project) ? "grab" : "default"));
  const directions = useMemo(() => {
    if (dragView || placing || explaining) return [];
    const inspected = hoverWire ? [hoverWire] : selection.length === 1 ? selection : [];
    const guide = path?.wires ?? traced?.wires.map(w => w.id);
    if (!inspected.length && !guide) return [];
    return wireDirections(scene, z, inspected, guide);
  }, [scene, z, path, traced, hoverWire, selection, dragView, placing, explaining]);

  // Keep the board and the instruction debugger on the same live frame.
  const stageView = useMemo(() => {
    if(active!==project.main || !isMips(project)) return null;
    const frame=sampleMips(engine);
    const {stages,explain}=mipsDetails(frame);
    return {
      readouts:{execute:stages.execute!,data:stages.data!,bank:stages.bank!},
      drawings:explain.error ? null : stageDrawings(frame,stages),
      effect:explain.text,
      frame,
    };
  }, [active, project, simVersion]);
  const openPackage=useCallback((id:string)=>{
    if(drag.current||keyState.space)return;
    setHover(null);
    editor.set({running:false,slowmo:false});
    enterChip(id);
  },[]);
  const followedStage=useFollowedStage(active===project.main && isPipelineCpu(project)?project:null, Math.ceil(engine.ticks/2));
  const chipDisplay = useMemo(() => {
    if(isPipelineCpu(project))return {
      miniature:z*200<78,
      followedStage,
      compact: 200*z<128,
      pipeline:active===project.main && path?.id==="flow"?samplePipeline(engine):undefined,
      open: tool==="select" && !placing && !wireDraft ? openPackage : undefined,
      pins:focus?.pins
    };
    if (!isMips(project)) return {};
    const group = active==="slice" ? engine.value(engine.netAt("ID","o","out"),2) : null;
    return {
      ...stageView,
      open: tool==="select" && !placing && !wireDraft ? openPackage : undefined,
      pins: focus?.pins,
      bankRow: active === "bank" && path ? path.register ?? null : undefined,
      compact: 200*z < 116,
      registerGroup: group && !group.u ? group.v : undefined,
    };
  }, [active, project, instancePath, simVersion, stageView, tool, placing, wireDraft, openPackage, focus, path, z, followedStage]);
  const worldTransform = `scale(${z}) translate(${-cam.x} ${-cam.y})`;
  const tip = hoverTip(hover, scene, nets, project, locale, netVal, explainedParts);

  return (
    <div className={`canvas-wrap cs-clear-board${factory ? " cv-factory" : ""}`}>
      {!visible&&isDuo(project)&&active===project.main&&<><DuoNavigator project={project}/><DuoScope project={project}/></>}
      {!visible&&isPixelComputer(project) && (active===project.main ? <VectorScope project={project}/> : <ReturnToPixel project={project}/>)}
      {!visible&&!!showGuide && active===project.main && isPipelineCpu(project) && <HardwareScope project={project}/>}
      <CableControls view={cables} layer={cableLayer}/>
      {labels && <InstructionReadings signals={labels===buses} repair={repair} values={labels} ref={readings} />}
      {!!showGuide && <PathPicker hardware={active===project.main && isPipelineCpu(project)?samplePipeline(engine):undefined} outputs={outputs} paths={pathGuide.paths} current={path} frame={stageView?.frame} effect={stageView?.effect} onChange={choose} />}
      {/* Background: grid (or the factory floor), hub buildings, dies (never interactive) */}
      <svg className="cv-bg" aria-hidden>
        {factory && <FloorDefs />}
        <defs>
          <pattern id="grid-dots" x={-gridStep / 2} y={-gridStep / 2} width={gridStep} height={gridStep} patternUnits="userSpaceOnUse">
            <circle cx={gridStep / 2} cy={gridStep / 2} r={0.83 / z} fill="var(--grid-dot)" />
          </pattern>
        </defs>
        <g transform={worldTransform}>
          <rect x={view.x - gridStep} y={view.y - gridStep} width={view.w + gridStep * 2} height={view.h + gridStep * 2} fill="url(#grid-dots)" />
          {factory ? (
            <>
              {layout && <LaneTracks layout={layout} symbol={orderSymbol} locale={locale} />}
              <DiePlatforms rects={dieRects} locale={locale} />
            </>
          ) : (
            <>
              {project.workshop && <HubZones scene={scene} />}
              {project.workshop && <DieLayer />}
            </>
          )}
        </g>
      </svg>
      <canvas ref={wireCv} className="cv-wires" aria-hidden />
      <svg
        ref={svgRef}
        data-readable-bits={z >= 0.78 || undefined}
        data-fit-gate-names={z >= 0.65 || undefined}
        data-tracing={focus && path?.id !== "flow" ? "" : undefined}
        data-tight-rows={isMips(project) && z * G * 2 < 14 ? "" : undefined}
        className={`canvas cv-top${lod ? " cv-lod" : ""} cs-zoom-${zoomTier(z)}`}
        style={{
          "--canvas-cursor": cursor,
          "--canvas-zoom": z,
          "--gate-lead-2": schematicWireWidth(2, z),
          "--gate-lead-3": schematicWireWidth(3, z),
          "--gate-lead-4": schematicWireWidth(4, z),
          "--gate-lead-5": schematicWireWidth(5, z),
          "--gate-lead-6": schematicWireWidth(6, z),
          "--gate-lead-7": schematicWireWidth(7, z),
          "--gate-lead-8": schematicWireWidth(8, z),
          "--gate-lead-16": schematicWireWidth(16, z),
          "--gate-lead-32": schematicWireWidth(32, z),
        } as CSSProperties}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={(e) => {
          // the system took the gesture (a phone's back swipe, a call): forget that finger
          if (longPress.current?.id === e.pointerId) clearLongPress();
          touches.current.delete(e.pointerId);
          if (touches.current.size < 2) pinch.current = null;
          if (activePointer.current === e.pointerId) cancelPointerGesture();
        }}
        onLostPointerCapture={(e) => {
          touches.current.delete(e.pointerId);
          if (touches.current.size < 2) pinch.current = null;
          if (activePointer.current === e.pointerId) cancelPointerGesture();
        }}
        onPointerLeave={() => {
          setHover(null);
          setHoverPin(null);
          setHoverWire(null);
          setHoverSeg(-1);
        }}
        onDoubleClick={onDoubleClick}
        onContextMenu={(e) => {
          e.preventDefault();
          // A touch long-press is handled by our own timer (iOS never sends contextmenu); ignore the
          // browser's copy of it so the menu doesn't open twice.
          if (longPress.current || (activePointer.current === null && touches.current.size > 0)) return;
          const { sx, sy } = local(e);
          openMenuAt(e.target as Element, sx, sy);
        }}
      >
        <SvgDefs />
        <g transform={worldTransform}>
          {chipDisplay.pipeline?.native && !dragView && <ForwardingPath project={project} frame={chipDisplay.pipeline} zoom={z}/>}
          <CableRuns closed={cables.closed} scale={G} zoom={z}/>
          {bounds && bounds.part === preview && !dragView &&
            <g pointerEvents="none">
              <g opacity={0.18} fill="none" stroke="var(--accent)" strokeWidth={9/z} strokeLinecap="round">
                {circuit.wires.filter(w => w.from.part === preview.id || w.to.part === preview.id).map(w =>
                  <path key={w.id} d={scene.wireById.get(w.id)?.d} />)}
              </g>
            <rect data-part-preview={preview.id} pointerEvents="none"
              x={bounds.x0*G-5/z} y={bounds.y0*G-5/z}
              width={(bounds.x1-bounds.x0)*G+10/z} height={(bounds.y1-bounds.y0)*G+10/z}
              stroke="var(--accent)" strokeWidth={1.5/z} fill="var(--accent)" fillOpacity={0.08} rx={10/z} /></g>}
          {traced && !dragView && <g data-output-path="" pointerEvents="none" fill="none" stroke="var(--accent)" strokeWidth={11/z} strokeLinecap="round" opacity={0.19}>
            {traced.wires.map(wire => <path key={wire.id} d={scene.wireById.get(wire.id)?.d}/>)}
          </g>}
          {!visible&&active==="duo"&&isDuo(project)&&!dragView&&!explaining&&z>=0.42&&<DuoFlow scene={scene} zoom={z}/>}
          {directions.length > 0 && (
            <g pointerEvents="none" fill="none" strokeLinejoin="round" strokeLinecap="round">
              {directions.map(({ wire, x, y, angle, active: inspecting }, i) => {
                const w = scene.wireById.get(wire)!;
                const color = sigColor({ ...netVal(nets.wire[w.idx] ?? -1, w.width), w: w.width });
                return (
                  <g
                    key={i}
                    data-flow-direction={wire}
                    transform={`translate(${x * G} ${y * G}) rotate(${angle}) scale(${(inspecting ? 1 : Math.min(1, Math.max(0.72, z * 2))) / z})`}
                  >
                    <path d="M-3 -3.5 1 0 -3 3.5" stroke="var(--canvas)" strokeWidth={4.5} />
                    <path d="M-3 -3.5 1 0 -3 3.5" stroke={color} strokeWidth={2} />
                    {inspecting && (
                      <path
                        d="M-8 -3.5 -4 0 -8 3.5"
                        stroke={color}
                        strokeWidth={1.6}
                        opacity={0.58}
                      />
                    )}
                  </g>
                );
              })}
            </g>
          )}
          {/* Wires are painted on the canvas below; hovered/selected ones keep an SVG hit path for [data-wire] lookups. */}
          {[...new Set([hoverWire, ...selection])].map((id) => {
            const w = id ? scene.wireById.get(id) : undefined;
            return w ? (
              <g key={w.wire.id} data-wire={w.wire.id}>
                <path d={w.d} className="wire-hit cs-canvas-wire-hit" />
              </g>
            ) : null;
          })}
          {(wireDraft?.branch || wireDraft?.originBranch) && <circle data-wire-branch-preview="" cx={(wireDraft.branch ?? wireDraft.originBranch)!.point.x * G} cy={(wireDraft.branch ?? wireDraft.originBranch)!.point.y * G} r={5 / z} fill={wireAssessment?.ok ? "var(--sig-high)" : "var(--sig-x)"} stroke="var(--panel)" strokeWidth={2 / z} pointerEvents="none" />}
          {segHi && (segDrag || (hoverWire && selection.includes(hoverWire))) && <line className="ix-seg-hover" x1={segHi.a.x} y1={segHi.a.y} x2={segHi.b.x} y2={segHi.b.y} pointerEvents="none" />}

          {/* Notes */}
          {circuit.notes.map((n) => (
            <NoteView key={n.id} note={n} selected={selSet.has(n.id)} editing={editingNote === n.id} onDone={() => setEditingNote(null)} />
          ))}

          {project.levelId && levelPanel && active === project.main && !lod && !!levelById(project.levelId)?.allowed.length && <BuildZone2D circuit={circuit} project={project} />}
          {timingView && <TimingLayer parts={visParts} timing={timing} />}
          {!factory && !lod && <CircuitPhysics2D circuit={circuit} project={project} parts={visParts} />}

          {/* Parts (culled to the viewport; simplified blocks when zoomed far out) */}
          <ChipDisplay.Provider value={chipDisplay}>{partsLayer}</ChipDisplay.Provider>

          <SignalFlow2D scene={scene} nets={nets} camera={cam} width={size.w} height={size.h} selection={selection} explainedParts={explainedParts} />

          {/* Pins on top so they are always grabbable (hidden when zoomed far out) */}
          {pinsLayer}
          {!visible && ((machine && !introductory && active === project.main && !project.sandbox) || (!machine && scene.pins.length <= 28 && z >= 0.7)) && !lod && !wireDraft && (
            <OpenInputCues scene={scene} zoom={z} locale={locale} />
          )}
          {/* End handles of selected wires: drag one onto another pin to re-attach it */}
          {!lod &&
            selection.map((id) => {
              const wi = scene.wireById.get(id);
              if (!wi || wi.px.length < 2) return null;
              const ends = [
                ["from", wi.px[0]!],
                ["to", wi.px[wi.px.length - 1]!],
              ] as const;
              return (
                <g key={`end-${id}`} className="ix-wire-ends">
                  {ends.map(([end, p]) => (
                    <g key={end} transform={`translate(${p.x} ${p.y})`}>
                      <circle r={Math.max(7, 8/z)} className="ix-wire-end-hit" data-wire={id} data-wire-end={end} />
                      <rect x={-3.25/z} y={-3.25/z} width={6.5/z} height={6.5/z} rx={1.4/z} vectorEffect="non-scaling-stroke" className="ix-wire-end" pointerEvents="none" />
                    </g>
                  ))}
                </g>
              );
            })}

          <GhostLayer circuit={circuit} project={project} />
          <BuildMotion2D scene={scene} factory={factory} />
          {wireDraft && draftPath && <path d={draftPath} className="wire-draft" data-wire-tone={wireTone} data-wire-width={wireDraft.pin.spec.width > 1 ? "bus" : undefined} />}
          {wireDraft?.target && wireAssessment?.status === "width-mismatch" && (
            <WidthMisfit
              x={wireDraft.target.pos.x * G}
              y={wireDraft.target.pos.y * G}
              zoom={z}
              text={boardText(locale, "wontFit", { a: wireDraft.pin.spec.dir === "out" ? wireDraft.pin.spec.width : (scene.pinByKey.get(`${wireDraft.target.part}:${wireDraft.target.pin}`)?.spec.width ?? 1), b: wireDraft.pin.spec.dir === "out" ? (scene.pinByKey.get(`${wireDraft.target.part}:${wireDraft.target.pin}`)?.spec.width ?? 1) : wireDraft.pin.spec.width })}
            />
          )}
          {introductory && !lod && <MachineGuide scene={scene} camera={cam} width={size.w} wiring={!!wireDraft} />}
          {project.levelId === "wire" && !project.sandbox && active === project.main && <WireGuide2D scene={scene} camera={cam} width={size.w} height={size.h} />}

          {dragView?.type === "move" && dragView.attachment && <path data-indicator-attachment-preview="" d={roundedPath(dragView.attachment.leg.map((p) => ({ x: p.x * G, y: p.y * G })), 8)} fill="none" stroke="var(--sig-high)" strokeWidth={3 / z} strokeDasharray={`${5 / z} ${4 / z}`} pointerEvents="none" />}
          {guide && <line className="cs-smart-guide" x1={(guide.x0 - 3) * G} y1={guide.y * G} x2={(guide.x1 + 3) * G} y2={guide.y * G} pointerEvents="none" />}
          {dragView?.type === "marquee" && (
            <rect
              className="marquee"
              x={Math.min(dragView.x0, dragView.x1)}
              y={Math.min(dragView.y0, dragView.y1)}
              width={Math.abs(dragView.x1 - dragView.x0)}
              height={Math.abs(dragView.y1 - dragView.y0)}
            />
          )}
        </g>
      </svg>
      <canvas ref={fxCv} className="cv-fx" aria-hidden />
      {busLesson && <LessonZoom focus={pinFocus} zoom={z} min={MIN_ZOOM} max={MAX_ZOOM} onZoom={(x, y, factor) => editor.set({ camera: zoomAt(cam, x, y, factor) })} />}
      {wirePreview && <WirePreview state={wirePreview} />}
      {renaming && scene.partById.get(renaming) && <BoardRename key={renaming} info={scene.partById.get(renaming)!} cam={cam} />}
      {!factory && <WireProbes2D scene={scene} nets={nets} cam={cam} />}
      {tip && hover && !dragView && !renaming && !(hover.kind !== "pin" && selection.includes(hover.id)) && (
        <div className="hover-tip cs-canvas-overlay cs-board-tip" data-kind={hover.kind} aria-label={tip.text}
          style={{
            "--canvas-overlay-x": Math.max(6, Math.min(size.w - 6, hover.sx)) + "px",
            "--canvas-overlay-y": (hover.sy < 145 ? hover.sy + 18 : hover.sy - 16) + "px",
            "--tip-align": Math.min(1, Math.max(0, (hover.sx - 6) / Math.max(1, size.w - 12))) * -100 + "%",
            "--tip-above": hover.sy < 145 ? "0%" : "-100%",
          } as CSSProperties}>
          {tip.route && <b data-wire-route="">{tip.route}</b>}
          <span className="cs-board-tip-row">
            {(hover.kind !== "wire" || !tip.value || scene.wireById.get(hover.id)?.wire.label) && <b>{tip.text}</b>}
            {tip.value && <em className="cs-board-tip-value" data-tone={tip.tone}>{tip.value}</em>}
          </span>
          {tip.bases && <span className="cs-board-tip-bases" data-tone={tip.tone}>{tip.bases.map((base) => <code key={base}>{base}</code>)}</span>}
          {tip.sub && <span className="cs-board-tip-word">{tip.sub}</span>}
          {tip.cost && (timingView || showCritical) && <span className="cs-board-tip-cost">{tip.cost}</span>}
        </div>
      )}
      {fitOffer && (
        <button
          className="cs-fit-offer cs-canvas-overlay"
          style={{ "--canvas-overlay-x": `${fitOffer.sx + 12}px`, "--canvas-overlay-y": `${fitOffer.sy - 16}px` } as CSSProperties}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => {
            const offer = fitOffer;
            setFitOffer(null);
            const plan = insertWidthAdapter(activeCircuit(), editor.get().project, offer.a, offer.b);
            if (!plan) return;
            commit(() => plan.circuit, { selection: [plan.part] });
            sfx("connect");
          }}
        >
          {boardText(locale, fitOffer.kind === "split" ? "insertSplitter" : "insertMerger")}
        </button>
      )}
      {engine.oscillating && <div className="osc-banner" role="alert">⚠ {t(engine.settleFailure === "budget" ? "diag.budget" : "sim.oscillating")}</div>}
      {slowmo && (
        <div className="slowmo-badge">
          <I.snail size={14} /> {t("sim.slowmoBadge")} · <b className={engine.busy ? "busy" : ""}>{engine.busy ? t("sim.propagating") : t("sim.settled")}</b>
        </div>
      )}
      {menu && <ContextMenu menu={menu} onClose={closeMenu} />}
      {tagEditing && scene.wireById.get(tagEditing) && <WireTagPopover key={tagEditing} info={scene.wireById.get(tagEditing)!} cam={cam} size={size} />}
    </div>
  );
}

/** Side of a render tile in grid units at 100 % (tiles double in size with every halving of the zoom). */
const PART_TILE = 24;
/** How far a part may reach left of or above its tile's corner (labels included). */
const PART_REACH = 16;

/** Parts by tile, keyed "tx,ty" from their top-left corner. The lists are stable for a scene. */
function partTiles(scene: Scene, tile: number) {
  const tiles = new Map<string, PartInfo[]>();
  for (const info of scene.parts) {
    const key = `${Math.floor(info.x0 / tile)},${Math.floor(info.y0 / tile)}`;
    const list = tiles.get(key);
    if (list) list.push(info);
    else tiles.set(key, [info]);
  }
  return tiles;
}

interface PartChunkProps {
  infos: PartInfo[];
  /** Every signal the chunk's parts show, as one string. */
  signals: string;
  /** Changes whenever the drawing style (zoom tier, selection, timing, locale …) does. */
  look: object;
  /** Chip definitions, for chunks holding chips (their names and costs). */
  circuits: Record<string, unknown> | null;
  render: (info: PartInfo) => React.ReactNode;
}

const PartChunk = memo(
  function PartChunk({ infos, render }: PartChunkProps) {
    return <>{infos.map(render)}</>;
  },
  (a, b) => a.signals === b.signals && a.look === b.look && a.circuits === b.circuits && a.infos.length === b.infos.length && a.infos.every((info, i) => info === b.infos[i]),
);

/* ---------- Part & pin views (memoised: a tick only re-renders what changed) ---------- */

interface PartViewProps {
  info: PartInfo;
  sig: Record<string, Sig>;
  sigKey: string;
  selected: boolean;
  critical: boolean;
  locale: string;
  input?: number;
  inputDriven?: boolean;
  fb?: Uint8Array;
  fbVer?: number;
  peek?:Project;
  chipName?: string;
  chipDesign?: Circuit["design"];
  chipFace?: Circuit["face"];
  chipColor?: string;
  chipGlyph?: string;
  duo?:boolean;
  coreReference?: string;
  chipCost?: string;
  detail: boolean;
  factory?: boolean;
  lite?: boolean;
}

const PartView = memo(
  function PartView({ info, sig, sigKey, selected, critical, locale, input, inputDriven, fb, fbVer, peek, chipDesign, chipFace, chipName, chipColor, chipGlyph, duo,coreReference, chipCost, detail, factory, lite }: PartViewProps) {
    const { part, geom: g } = info;
    const bw = info.x1 - info.x0;
    const bh = info.y1 - info.y0;
    const chip = chipName !== undefined ? { name: chipName, design:chipDesign, face:chipFace, color: chipColor ?? "#7c5cff", glyph: chipGlyph, cost: chipCost } : undefined;
    const round = factory && !part.id.startsWith("hub_") ? machineRound(part.kind, bw * G, bh * G) : null;
    return (
      <g data-part={part.id} data-critical={critical || undefined} className={`part kind-${part.kind}${selected ? " selected" : ""}${part.locked ? " locked" : ""}`} transform={`translate(${part.x * G} ${part.y * G})`}>
        {critical && <rect className="crit-ring" x={-5} y={-5} width={bw * G + 10} height={bh * G + 10} rx={8} />}
        {selected && <SelectionFrame w={bw * G} h={bh * G + (round !== null ? 3 : 0)} />}
        {round !== null && <MachineBase W={bw * G} H={bh * G} round={round} hue={partHue(part.kind, part.props, chip?.color)} />}
        <g className="cv-lift">
          <g transform={rotTransform(part.rot, g.w, g.h)}>
            {peek ? <ChipInset circuit={peek.circuits[String(part.props.circuit)]!} project={peek} w={g.w*G} h={g.h*G}/> : duo ? <DuoFace id={part.id} w={g.w*G} h={g.h*G}/> : coreReference ? <CoreReadout id={part.id} reference={coreReference} width={g.w*G} height={g.h*G}/> : part.id.startsWith("hub_") ? <HubTerminal value={Object.values(sig)[0]} bits={Number(part.props.bits ?? 1)} w={g.w} h={g.h} output={part.id.startsWith("hub_o")} /> : <PartBody part={part} props={propsOf(part)} w={g.w} h={g.h} pins={g.pins} sig={sig} sigKey={sigKey} locale={locale} input={input} inputDriven={inputDriven} fb={fb} fbVer={fbVer} selected={selected} chip={chip} detail={detail} factory={factory} lite={lite} />}
          </g>
        </g>
        {(part.label || chip) && !part.kind.startsWith("tag-") && <PartLabel part={part} w={bw} h={bh} text={part.label || ""} />}
        {part.locked && !part.id.startsWith("hub_") && (
          <g transform={`translate(${bw * G - 2} ${-2})`} className="lock-badge">
            <circle r={5} />
            <path d="M-2 0 h4 v2.6 h-4 z M-1.3 0 v-1.2 a1.3 1.3 0 0 1 2.6 0 v1.2" />
          </g>
        )}
      </g>
    );
  },
  (a, b) =>
    a.info === b.info &&
    a.sigKey === b.sigKey &&
    a.selected === b.selected &&
    a.critical === b.critical &&
    a.locale === b.locale &&
    a.input === b.input &&
    a.inputDriven === b.inputDriven &&
    a.fbVer === b.fbVer &&
    a.fb === b.fb &&
    a.peek===b.peek && a.chipDesign===b.chipDesign && a.chipFace===b.chipFace &&
    a.chipName === b.chipName &&
    a.chipColor === b.chipColor &&
    a.chipGlyph === b.chipGlyph &&
    a.duo === b.duo && a.coreReference === b.coreReference &&
    a.chipCost === b.chipCost &&
    a.detail === b.detail &&
    a.factory === b.factory &&
    a.lite === b.lite,
);

/** A pin's pad at working scale (world px): this long along the pin, this wide across it (wider for a bus). */
export const PIN_PAD = { along: 7, across: 4 };

function showBitNumbers(zoom: number) {
  return zoom >= .54 && zoom < 1.45;
}

function bitNumberOffset(pin: PinInfo, zoom: number) {
  return (zoom < 1.1 || pin.dir.y !== 0) && Number(pin.spec.label) % 2 ? 28 : 12;
}

/**
 * A pin is a contact pad on the part's edge, like a real board: a small rectangle straddling the
 * outline, never round (round is a junction on a wire, or an inversion bubble). Open: a hollow pad.
 * Wired: the pad is filled with the wire's live colour and the wire runs flush into it, so the two
 * read as one conductor that ends in the part. When a wire lands, the pad fills with a one-step seat.
 */
const PinView = memo(function PinView({
  fan,
  showIndex,
  indicator = false,
  gate = false,
  constant = false,
  pin: p,
  connected,
  color,
  compatible,
  dimmed,
  isTarget,
  misfit,
  tone,
  hovered,
  zoom,
}: {
  pin: PinInfo;
  fan: boolean;
  showIndex: boolean;
  indicator?: boolean;
  gate?: boolean;
  constant?: boolean;
  connected: boolean;
  color: string;
  compatible: boolean;
  dimmed: boolean;
  isTarget: boolean;
  misfit?: boolean;
  tone: string;
  hovered: boolean;
  zoom: number;
}) {
  const width = p.spec.width;
  // Off-path connections meet the outline directly. The separate hit area
  // remains live, so pointing at a pin brings back the full contact.
  const lit = hovered || isTarget;
  // Pads grow with the board up to the working zoom, then hold their screen size like the wires.
  const k = Math.min(1, 1.6 / zoom);
  const scale = (lit ? 1.25 : 1) * k;
  const sink = p.spec.dir === "in";
  const along = (connected ? (constant ? 2 : sink ? 3 : width > 1 ? 6 : 4) : PIN_PAD.along) * scale;
  const across = (connected ? Math.max(constant ? 8 : indicator ? 5 : sink ? 7 : 4, busAppearance(width).stroke + (sink ? 2 : 0)) : width > 1 ? 9 : 6) * scale;
  const horizontal = p.dir.y === 0;
  const w = horizontal ? along : across, h = horizontal ? across : along;
  // Seat only when a wire lands while the pad is on screen, never on first paint.
  const [was, setWas] = useState(connected);
  const [seat, setSeat] = useState(false);
  if (was !== connected) {
    setWas(connected);
    setSeat(connected);
  }
  // Keep free destinations prominent. Occupied inputs still light up when directly targeted.
  const ring = isTarget || (compatible && !(connected && p.spec.dir === "in"));
  // Bit pads are a grid step apart. A full 9px hit circle can swallow its neighbor's
  // exact center at overview zoom. Retain the reach along the wire but split the rows.
  const numbered = fan && /^\d+$/.test(p.spec.label ?? "");
  const radius = fan ? Math.min(G, 9 / zoom) : 9 / zoom;
  // Keep the magnetic target outside the literal, even when zoomed out.
  const outset = constant ? Math.max(0, radius - 5) : 0;
  const lane = Math.min(G / 2, radius);
  const index = numbered && showIndex && showBitNumbers(zoom) && (!connected || lit);
  const distance = index ? bitNumberOffset(p, zoom) : 0;
  return (
    <g transform={`translate(${p.pos.x * G} ${p.pos.y * G})`} data-pin-width={width > 1 ? width : undefined} className={dimmed ? "cs-pin-dim" : undefined}>
      {numbered && lane < radius
        ? <ellipse rx={horizontal ? radius : lane} ry={horizontal ? lane : radius} className="pin-hit" data-pin={p.spec.id} data-part-of={p.part} />
        : <circle cx={p.dir.x * outset} cy={p.dir.y * outset} r={radius} className="pin-hit" data-pin={p.spec.id} data-part-of={p.part} />}
      {index && <g data-bit-number="" transform={`scale(${1 / zoom})`} pointerEvents="none">
        {distance > 12 && <line x1={p.dir.x * 4} y1={p.dir.y * 4} x2={p.dir.x * 19} y2={p.dir.y * 19} stroke="var(--line-2)" />}
        <text x={p.dir.x * distance} y={p.dir.y * distance} textAnchor="middle" dominantBaseline="central"
          fontSize={11} fontFamily="var(--mono)" fontWeight={600} fill={lit ? "var(--accent)" : "var(--text-2)"}
          stroke="var(--canvas)" strokeWidth={2} paintOrder="stroke">{p.spec.label}</text>
      </g>}
      {ring && <rect x={-w / 2 - 2} y={-h / 2 - 2} width={w + 4} height={h + 4} rx={2} className={`pin-halo${isTarget ? " target" : ""}${misfit ? " cs-pin-misfit" : ""}`} data-wire-tone={tone} />}
      <rect
        key={connected ? "wired" : "open"}
        visibility={(gate || dimmed) && connected && !lit && !ring && !misfit ? "hidden" : undefined}
        x={-w / 2} y={-h / 2} width={w} height={h} rx={1.25 * k}
        pointerEvents="none"
        className={`pin ${p.spec.dir}${lit ? " cs-pin-lit" : ""}${seat ? " cs-pad-seat" : ""}`}
        data-connected={connected || undefined}
        fill={connected ? color : "var(--part-bg)"}
        stroke={misfit ? "var(--sig-x)" : lit ? "var(--accent)" : connected ? color : "var(--pin-idle)"}
        strokeWidth={lit ? 1.6 : connected ? 0 : 1.35}
      />
      {width > 1 && !connected && (
        <text x={horizontal ? p.dir.x * (along / 2 + 3) : across / 2 + 3} y={horizontal ? -across / 2 - 4 : p.dir.y * (along / 2 + 3)} className="cs-port-count" textAnchor={horizontal ? (p.dir.x > 0 ? "start" : "end") : "start"} dominantBaseline="central">
          {width}
        </text>
      )}
    </g>
  );
});

/** "8 → 1 won't fit": a calm amber card beside the pin the wire cannot plug into. */
function WidthMisfit({ x, y, zoom, text }: { x: number; y: number; zoom: number; text: string }) {
  const size = 12 / zoom;
  const width = text.length * size * 0.56 + size * 1.6;
  return (
    <g className="cs-width-misfit" transform={`translate(${x + 10 / zoom} ${y - 26 / zoom})`} pointerEvents="none">
      <rect x={0} y={0} width={width} height={size * 1.9} rx={size * 0.95} strokeWidth={1 / zoom} />
      <text x={size * 0.8} y={size * 0.98} className="forge-layout-font-size" style={{ "--forge-layout-font-size": `${size}px` } as CSSProperties} dominantBaseline="central">
        {text}
      </text>
    </g>
  );
}

/**
 * The Timing info view (Cities: Skylines style): every part sits on a soft patch coloured by the step at
 * which its output settles, cool for early, warm for the slowest path. Nothing to click.
 */
const TimingLayer = memo(function TimingLayer({ parts, timing }: { parts: PartInfo[]; timing: { steps: Map<string, number>; max: number } | null }) {
  if (!timing) return null;
  return (
    <g className="cs-timing-layer" pointerEvents="none">
      {parts.map((info) => {
        const step = timing.steps.get(info.part.id) ?? 0;
        return (
          <rect
            key={info.part.id}
            x={info.x0 * G - 5}
            y={info.y0 * G - 5}
            width={(info.x1 - info.x0) * G + 10}
            height={(info.y1 - info.y0) * G + 10}
            rx={8}
            fill={timingColor(timing.max ? step / timing.max : 0)}
            data-settle-step={step}
          />
        );
      })}
    </g>
  );
});

/** Selection: a crisp accent frame with four small square handles, like a design tool. */
function SelectionFrame({ w, h }: { w: number; h: number }) {
  const p = 4;
  const x0 = -p, y0 = -p, x1 = w + p, y1 = h + p;
  const s = 3.6;
  return (
    <g className="cs-sel-frame" pointerEvents="none">
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={5} className="cs-sel-outline" />
      {[[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([cx, cy], i) => (
        <rect key={i} x={cx! - s / 2} y={cy! - s / 2} width={s} height={s} rx={0.8} className="cs-sel-handle" />
      ))}
    </g>
  );
}

/**
 * A part's name sits where no wire can reach it: inputs on their left (their wire leaves right),
 * outputs on their right (their wire arrives left), anything else above.
 */
/**
 * Where a part's name sits: inputs (and clocks, constants) at the left, outputs at the right, everything
 * else above. On a phone, a staged puzzle puts every name above, so the width goes to the parts.
 */
function labelSideOf(part: Part, above: boolean): "left" | "right" | "top" {
  return above ? "top" : labelSide(part);
}

/** Names above the parts (a staged puzzle on a phone) or beside them (everywhere else). */
export const boardLabels = createStore<{ above: boolean }>({ above: false });

function PartLabel({ part, w, h, text }: { part: Part; w: number; h: number; text: string }) {
  const above = useStore(boardLabels, (s) => s.above);
  const {registerGroup} = useContext(ChipDisplay);
  if (!text) return null;
  if (registerGroup !== undefined && part.kind === "reg" && /^R[0-7]$/.test(text))
    text += " · " + registerName(registerGroup*8 + Number(text[1]));
  const side = labelSideOf(part, above);
  if (side === "left") {
    return (
      <text x={-6} y={(h * G) / 2} className="part-label" textAnchor="end" dominantBaseline="central">
        {text}
      </text>
    );
  }
  if (side === "right") {
    return (
      <text x={w * G + 6} y={(h * G) / 2} className="part-label" textAnchor="start" dominantBaseline="central">
        {text}
      </text>
    );
  }
  return (
    <text x={(w * G) / 2} y={-6} className="part-label" textAnchor="middle">
      {text}
    </text>
  );
}

/** Type a part's name where the board shows it. Enter or clicking away keeps it, Esc puts the old one back. */
function BoardRename({ info, cam }: { info: PartInfo; cam: Camera }) {
  const part = info.part;
  const side = labelSideOf(part, boardLabels.get().above);
  const cancelled = useRef(false);
  const gx = side === "left" ? info.x0 : side === "right" ? info.x1 : (info.x0 + info.x1) / 2;
  const gy = side === "top" ? info.y0 : (info.y0 + info.y1) / 2;
  const sx = (gx * G - cam.x) * cam.zoom + (side === "left" ? -6 : side === "right" ? 6 : 0);
  const sy = (gy * G - cam.y) * cam.zoom - (side === "top" ? 6 : 0);
  const finish = (input: HTMLInputElement) => {
    const next = input.value.trim();
    if (!cancelled.current && next !== (part.label ?? "")) setLabel(part.id, next);
    stopBoardRename();
  };
  return (
    <input
      className="cs-board-rename cs-canvas-overlay"
      data-side={side}
      style={{ "--canvas-overlay-x": `${sx}px`, "--canvas-overlay-y": `${sy}px` } as CSSProperties}
      defaultValue={part.label ?? ""}
      aria-label={part.label || part.kind}
      spellCheck={false}
      autoFocus
      onFocus={(event) => event.currentTarget.select()}
      onPointerDown={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") {
          cancelled.current = true;
          event.currentTarget.blur();
        }
      }}
      onBlur={(event) => finish(event.currentTarget)}
    />
  );
}

function NoteView({ note, selected, editing, onDone }: { note: Note; selected: boolean; editing: boolean; onDone: () => void }) {
  const [draft, setDraft] = useState(note.text);
  useEffect(() => setDraft(note.text), [note.text, editing]);
  return (
    <foreignObject x={note.x * G} y={note.y * G} width={14 * G} height={10 * G} data-note={note.id} className="note-fo">
      <div className={`note${selected ? " selected" : ""}`} data-note={note.id} data-annotation={note.compact && !editing || undefined}>
        {editing ? (
          <textarea
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => {
              if (draft !== note.text) setNoteText(note.id, draft);
              onDone();
            }}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Escape") (e.target as HTMLTextAreaElement).blur();
            }}
            onPointerDown={(e) => e.stopPropagation()}
          />
        ) : (
          <div className="note-text">{note.text || "Double-click to write…"}</div>
        )}
      </div>
    </foreignObject>
  );
}

/** What the board menu was opened on: a screen point, its world point, and the part or wire under it. */
export interface BoardMenu {
  sx: number;
  sy: number;
  wx: number;
  wy: number;
  part?: string;
  wire?: string;
}

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** Which menu a right-click shows: parts and notes, wires only, or the empty board. */
export function boardMenuKind(selection: readonly string[], circuit: { parts: { id: string }[]; notes: { id: string }[]; wires: { id: string }[] }): "parts" | "wires" | "board" {
  const ids = new Set(selection);
  if (circuit.parts.some((p) => ids.has(p.id)) || circuit.notes.some((n) => ids.has(n.id))) return "parts";
  if (circuit.wires.some((w) => ids.has(w.id))) return "wires";
  return "board";
}

/** Arrow keys walk the menu items (wrapping), Home/End jump, like a native menu. */
export function nextMenuIndex(key: string, index: number, count: number): number | null {
  if (!count) return null;
  if (key === "ArrowDown" || key === "ArrowRight") return (index + 1 + count) % count;
  if (key === "ArrowUp" || key === "ArrowLeft") return (index - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

export function ContextMenu({ menu, onClose }: { menu: BoardMenu; onClose: () => void }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const sel = editor.get().selection;
  const c = activeCircuit();
  const kind = boardMenuKind(sel, c);
  const part = menu.part ? c.parts.find((p) => p.id === menu.part) : undefined;
  const selWires = c.wires.filter((w) => sel.includes(w.id));
  const run = (fn: () => void) => () => {
    onClose();
    fn();
  };
  const items = () => [...(ref.current?.querySelectorAll<HTMLElement>("[role^='menuitem']") ?? [])];
  // Open where it fits, then put the keyboard on the first item (the opener gets focus back on close).
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const x = Math.max(8, Math.min(menu.sx, viewport.w - w - 8));
    const y = menu.sy + h + 8 > viewport.h ? Math.max(8, menu.sy - h) : menu.sy;
    setPos({ x, y });
    const opener = document.activeElement as HTMLElement | null;
    const list = items();
    (list.find((x) => x.getAttribute("aria-checked") === "true") ?? list[0])?.focus({ preventScroll: true });
    return () => {
      if (opener?.isConnected && el.contains(document.activeElement)) opener.focus({ preventScroll: true });
    };
  }, [menu.sx, menu.sy]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const outside = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    window.addEventListener("keydown", close);
    window.addEventListener("pointerdown", outside, true);
    window.addEventListener("resize", onClose);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose]);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    const list = items();
    const next = nextMenuIndex(e.key, list.indexOf(document.activeElement as HTMLElement), list.length);
    if (next === null) return;
    e.preventDefault();
    e.stopPropagation();
    list[next]!.focus();
  };
  const item = (icon: React.ReactNode, label: string, keys: string, fn: () => void, id?: string) => (
    <button type="button" role="menuitem" tabIndex={-1} className="cs-ctx-item" data-menu-item={id} onClick={run(fn)}>
      {icon}
      <span className="cs-ctx-label">{label}</span>
      {keys && <kbd>{keys}</kbd>}
    </button>
  );
  const wireIds = selWires.map((w) => w.id);
  const nameTarget = menu.wire && wireIds.includes(menu.wire) ? menu.wire : wireIds[0];
  return (
    <div
      ref={ref}
      role="menu"
      aria-label={t("menu.label")}
      data-kind={kind}
      className="ctx cs-canvas-overlay"
      data-placed={pos ? "" : undefined}
      style={{ "--canvas-overlay-x": `${pos?.x ?? menu.sx}px`, "--canvas-overlay-y": `${pos?.y ?? menu.sy}px` } as CSSProperties}
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={onKeyDown}
    >
      {kind === "parts" ? (
        <>
          {part?.kind === "chip" && item(<I.chip size={15} />, t("inspector.openChip"), "↵", () => enterChip(part.id), "open")}
          {item(<I.rotate size={15} />, t("inspector.rotate"), "R", () => rotateSelection(1), "rotate")}
          <hr />
          {item(<I.copy size={15} />, t("menu.copy"), "⌘C", () => void copyToClipboard(), "copy")}
          {item(<I.cut size={15} />, t("menu.cut"), "⌘X", () => void cutToClipboard(), "cut")}
          {item(<I.layers size={15} />, t("menu.duplicate"), "⌘D", () => duplicateSelection(), "duplicate")}
          {item(<I.sparkle size={15} />, t("inspector.makeChip"), "⌘G", () => openChipDialog("selection"), "chip")}
          <hr />
          {item(<I.trash size={15} />, t("inspector.delete"), "⌫", deleteSelection, "delete")}
        </>
      ) : kind === "wires" ? (
        <>
          <div className="cs-ctx-title" aria-hidden>{t("wire.color")}</div>
          <TagSwatches menu value={selWires.every((w) => w.tag === selWires[0]?.tag) ? selWires[0]?.tag : undefined} onPick={(tag) => run(() => setWireTags(wireIds, { tag }))()} />
          {nameTarget && item(<I.tag size={15} />, t("wire.nameAction"), "L", () => startWireTagEdit(nameTarget), "name")}
          {item(<I.eye size={15} />, probeText(editor.get().locale, wireIds.every((id) => isProbed(id)) ? "unpin" : "pin"), "P", () => toggleWireProbe(wireIds), "probe")}
          <hr />
          {item(<I.trash size={15} />, t("inspector.delete"), "⌫", deleteSelection, "delete")}
        </>
      ) : (
        <>
          {item(<I.plus size={15} />, t("tool.add"), "/", () => editor.set({ quickAdd: { sx: menu.sx, sy: menu.sy, wx: menu.wx, wy: menu.wy } }), "add")}
          {item(<I.note size={15} />, t("tool.note"), "N", () => addNote(menu.wx, menu.wy), "note")}
          {item(<I.paste size={15} />, t("menu.paste"), "⌘V", () => void pasteFromSystem(), "paste")}
          <hr />
          {item(<I.select size={15} />, t("menu.selectAll"), "⌘A", selectAll, "selectAll")}
          {item(<I.fit size={15} />, t("menu.zoomFit"), "⇧1", requestFit, "fit")}
        </>
      )}
    </div>
  );
}

/** Name and colour a wire right where it runs: a small card under the wire (L, Enter, or the menu). */
function WireTagPopover({ info, cam, size }: { info: WireInfo; cam: Camera; size: { w: number; h: number } }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const p = pointAtLength(info, info.len / 2);
  const sx = (p.x - cam.x) * cam.zoom;
  const sy = (p.y - cam.y) * cam.zoom;
  const W = Math.min(260, size.w - 16);
  const H = 190;
  const x = Math.max(8, Math.min(sx - W / 2, size.w - W - 8));
  const y = sy + 16 + H > size.h - 8 ? Math.max(8, sy - 16 - H) : sy + 16;
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) stopWireTagEdit();
    };
    window.addEventListener("pointerdown", outside, true);
    return () => window.removeEventListener("pointerdown", outside, true);
  }, []);
  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={t("wire.nameAction")}
      className="cs-wire-pop cs-canvas-overlay"
      style={{ "--canvas-overlay-x": `${x}px`, "--canvas-overlay-y": `${y}px` } as CSSProperties}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") stopWireTagEdit();
      }}
    >
      <WireTagFields wireId={info.wire.id} autoFocus onDone={stopWireTagEdit} />
    </div>
  );
}

/** The hub drawn as a building: a framed column of supply terminals and one of delivery terminals. */
const HubZones = memo(function HubZones({ scene }: { scene: Scene }) {
  const zones = useMemo(() => {
    const zone = (prefix: string) => {
      const ps = scene.parts.filter((p) => p.part.id.startsWith(prefix));
      if (!ps.length) return null;
      let x0 = Infinity,
        x1 = -Infinity,
        y0 = Infinity,
        y1 = -Infinity;
      for (const b of ps) {
        x0 = Math.min(x0, b.x0);
        x1 = Math.max(x1, b.x1);
        y0 = Math.min(y0, b.y0);
        y1 = Math.max(y1, b.y1);
      }
      return { x0: x0 - 5, x1: x1 + 5, y0: y0 - 4, y1: y1 + 2 };
    };
    return { zi: zone("hub_i"), zo: zone("hub_o") };
  }, [scene]);
  const { zi, zo } = zones;
  return (
    <g className="hub-zone" pointerEvents="none">
      {zi && (
        <g>
          <rect x={zi.x0 * G} y={zi.y0 * G} width={(zi.x1 - zi.x0) * G} height={(zi.y1 - zi.y0) * G} rx={14} />
          <text x={zi.x0 * G + 10} y={zi.y0 * G + 16}>
            HUB ▸ SUPPLY
          </text>
        </g>
      )}
      {zo && (
        <g className="cv-hub-out">
          <rect x={zo.x0 * G} y={zo.y0 * G} width={(zo.x1 - zo.x0) * G} height={(zo.y1 - zo.y0) * G} rx={14} />
          <text x={zo.x0 * G + 10} y={zo.y0 * G + 16}>
            DELIVER ▸ HUB
          </text>
        </g>
      )}
    </g>
  );
});

/** Boards wider than this were sized for a big solution, so they may use more of the screen. */
const WIDE_BOARD = 40;

/** Translucent preview of a blueprint: what "Build it" would add. */
function GhostLayer({ circuit, project: board }: { circuit: import("../model/types").Circuit; project: import("../model/types").Project }) {
  const g = useStore(ghost, (s) => s);
  if (!g.parts.length && !g.wires.length) return null;
  const project = withGhostChips(board);
  const all = new Map<string, Part>([...circuit.parts, ...g.parts].map((p) => [p.id, p]));
  const pinAt = (partId: string, pin: string) => {
    const part = all.get(partId);
    if (!part) return null;
    return placedPins(part, project).find((x) => x.spec.id === pin) ?? null;
  };
  // A picture hint is a circuit to read, so its wires take the same lanes around parts as real ones.
  const lanes = project.levelId ? routeCircuit({ ...circuit, parts: [...circuit.parts, ...g.parts], wires: [...circuit.wires, ...g.wires] }, project) : null;
  // One move at a time: its part or its wire stands out, the other wires into the same part stay thin,
  // the parts still to come are pale shapes, and every other wire waits its turn.
  const step = g.step;
  const target = step?.kind === "part" ? step.part.id : step?.wire.to.part;
  const ends = step?.kind === "wire" ? [pinAt(step.wire.from.part, step.wire.from.pin), pinAt(step.wire.to.part, step.wire.to.pin)] : [];
  return (
    <g data-ghost-layer="" data-hint={project.levelId ? "" : undefined} data-one-move={step ? "" : undefined} pointerEvents="none">
      {g.wires.map((w) => {
        if (step && w.to.part !== target) return null;
        const a = pinAt(w.from.part, w.from.pin);
        const b = pinAt(w.to.part, w.to.pin);
        if (!a || !b) return null;
        const d = roundedPath((lanes?.get(w.id) ?? routeWire(a.pos, a.dir, b.pos, b.dir)).map((p) => ({ x: p.x * G, y: p.y * G })), 6);
        return <path key={w.id} d={d} className="ghost-wire" data-now={step?.kind === "wire" && step.wire.id === w.id ? "" : undefined} />;
      })}
      {g.parts.map((part) => {
        const geo = partGeom(part, project);
        const chipC = part.kind === "chip" ? project.circuits[String(part.props.circuit)] : undefined;
        return (
          <g key={part.id} transform={`translate(${part.x * G} ${part.y * G})`} className="ghost-part" data-now={part.id === target ? "" : undefined}>
            <g transform={rotTransform(part.rot, geo.w, geo.h)}>
              <PartBody part={part} props={propsOf(part)} w={geo.w} h={geo.h} pins={geo.pins} sig={{}} sigKey="ghost" chip={chipC ? { name: chipC.name, color: chipC.color ?? "#7c8cff", glyph: chipC.glyph } : undefined} />
            </g>
          </g>
        );
      })}
      {ends.map((end, i) => end && <circle key={i} cx={end.pos.x * G} cy={end.pos.y * G} r={7} className="ghost-pin" />)}
    </g>
  );
}

/** Space platforms: each lane's die outline. Builds must stay inside. */
function DieLayer() {
  const { rects } = useStore(dies, (s) => s);
  if (!rects.length) return null;
  return (
    <g className="die-layer" pointerEvents="none">
      {rects.map((r) => (
        <g key={r.lane} className={r.fits ? "" : "forge-overflow"}>
          <rect x={r.x * G} y={r.y * G} width={r.w * G} height={r.h * G} rx={6} />
          <text x={r.x * G + 6} y={r.y * G - 4}>
            DIE {r.lane + 1} · {r.w}×{r.h}
          </text>
        </g>
      ))}
    </g>
  );
}
