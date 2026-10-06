import type { Point } from "@signal-foundry/core";
import type { Camera, LogicValue, RenderComponent, RenderPin, Scene } from "./types";
import { createSceneGraph, type SceneGraph } from "./sceneGraph";
import { SceneSpatialIndex, viewportWorldBounds } from "./spatialIndex";
import { FramePerformanceWindow, type FramePerformanceSnapshot } from "./framePerformance";
import { canvasGridPlan, type CanvasGridLevel } from "./canvasGrid";
import { fitCanvasText, packedWireValueLabel, wireLabelSegment } from "./canvasText";
import { drawLogicGlyph } from "./logicGlyph";
import { WireCrossingCache, wirePathsWithoutCrossings, type WireCrossings } from "./wireCrossings";
import {
  labelFontWorldPx,
  portRadiusWorldPx,
  renderDetailForZoom,
  renderLabelsAt,
  renderPinNamesAt,
} from "./lod";
import {
  canvasThemeColors,
  componentFillColor,
  portColor,
  signalColor,
  type CanvasThemeColors,
  type CanvasThemeName,
} from "./canvasTheme";

export class CanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private graph: SceneGraph;
  private spatialIndex: SceneSpatialIndex;
  private raf = 0;
  private dirty = true;
  private theme: CanvasThemeName = "dark";
  private colors: CanvasThemeColors = canvasThemeColors("dark");
  private flowPhase = 0;
  private lastTs = 0;
  private readonly framePerformance = new FramePerformanceWindow();
  private readonly wireCrossings = new WireCrossingCache();
  private crossingGaps: WireCrossings["gaps"];
  private readonly crossingPaths = new Map<string, Point[][]>();
  private crossingPathZoom = NaN;

  constructor(canvas: HTMLCanvasElement, camera: Camera, scene: Scene) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2d context unavailable");
    this.canvas = canvas;
    this.ctx = ctx;
    this.graph = createSceneGraph(camera, scene, window.devicePixelRatio || 1);
    this.spatialIndex = new SceneSpatialIndex(scene);
    this.crossingGaps = this.wireCrossings.update(scene.wires, scene.junctions).gaps;
    this.resize();
  }

  setScene(scene: Scene): void {
    this.graph.scene = scene;
    this.spatialIndex = new SceneSpatialIndex(scene);
    const crossings = this.wireCrossings.update(scene.wires, scene.junctions).gaps;
    if (crossings !== this.crossingGaps) this.crossingPaths.clear();
    this.crossingGaps = crossings;
    this.dirty = true;
  }

  getScene(): Scene {
    return this.graph.scene;
  }

  setCamera(camera: Camera): void {
    this.graph.camera = camera;
    this.dirty = true;
  }

  getCamera(): Camera {
    return this.graph.camera;
  }

  getFramePerformance(): FramePerformanceSnapshot {
    return this.framePerformance.snapshot();
  }

  setTheme(theme: "light" | "dark" | string): void {
    this.theme = theme === "light" ? "light" : "dark";
    this.colors = canvasThemeColors(this.theme);
    this.dirty = true;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.graph.dpr = dpr;
    this.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.dirty = true;
  }

  start(): void {
    const loop = (ts: number) => {
      if (!this.lastTs) this.lastTs = ts;
      const dt = Math.min(48, ts - this.lastTs);
      this.lastTs = ts;
      if (this.graph.scene.animateFlow) {
        this.flowPhase = (this.flowPhase + dt * 0.06) % 24;
        this.dirty = true;
      }
      if (this.dirty) {
        this.draw();
        this.dirty = false;
      }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop(): void {
    cancelAnimationFrame(this.raf);
  }

  clientToScreen(clientX: number, clientY: number): Point {
    const rect = this.canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  private draw(): void {
    const frameStarted = performance.now();
    const { ctx, canvas, graph, colors } = this;
    const { camera, scene, dpr } = graph;
    const detail = renderDetailForZoom(camera.zoom);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    // Re-assert DPR transform every frame (some browsers reset it)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, w, h);
    this.drawGrid(w, h, camera, scene.gridSize || 20);
    const visible = this.spatialIndex.query(viewportWorldBounds(camera, w, h));
    const crossingGaps = this.crossingGaps;
    if (this.crossingPathZoom !== camera.zoom) {
      this.crossingPaths.clear();
      this.crossingPathZoom = camera.zoom;
    }

    ctx.save();
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camera.x, -camera.y);

    // groups under components
    for (const g of visible.groups) {
      ctx.save();
      ctx.fillStyle = colors.group;
      ctx.strokeStyle = g.selected ? colors.componentSel : colors.groupStroke;
      ctx.lineWidth = (g.selected ? 1.5 : 0.75) / camera.zoom;
      ctx.setLineDash(
        g.selected ? [5 / camera.zoom, 4 / camera.zoom] : [4 / camera.zoom, 6 / camera.zoom],
      );
      roundRect(ctx, g.x, g.y, g.w, g.h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      if (g.name && renderLabelsAt(detail, scene.showLabels !== false)) {
        ctx.fillStyle = colors.textMuted;
        if (!g.selected) ctx.globalAlpha *= 0.72;
        ctx.font = "600 10px IBM Plex Sans, Inter, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";
        ctx.fillText(g.name, g.x + 6, g.y - 4);
      }
      ctx.restore();
    }

    for (const wire of visible.wires) {
      const col = wire.selected ? colors.wireSel : signalColor(colors, wire.value, colors.wire);
      const zoom = camera.zoom;
      const wireWidth =
        (wire.selected ? 2.25 : (wire.bitWidth ?? 1) > 1 ? 2.5 : wire.value === "1" ? 1.8 : 1.5) /
        zoom;
      const animate =
        !wire.layerDim &&
        ((!!scene.animateFlow && wire.value === "1") || (wire.flowT != null && wire.flowT >= 0));
      const gaps = crossingGaps.get(wire.id);
      let paths = gaps ? this.crossingPaths.get(wire.id) : [wire.points];
      if (!paths) {
        paths = wirePathsWithoutCrossings(wire.points, gaps ?? [], 4.5 / zoom);
        this.crossingPaths.set(wire.id, paths);
      }
      ctx.save();
      if (wire.layerHidden) ctx.globalAlpha = 0.18;
      else if (wire.layerDim && !wire.selected) ctx.globalAlpha = 0.82;
      if (wire.selected) {
        for (const path of paths) this.drawWire(path, colors.wireSelectionHalo, 5 / zoom, false);
      }
      for (const path of paths) this.drawWire(path, col, wireWidth, false);
      if (animate)
        this.drawWireFlowPulse(wire.points, col, wireWidth, wire.flowT, crossingGaps.get(wire.id));
      if (
        (wire.label || (wire.bitWidth ?? 1) > 1) &&
        renderLabelsAt(detail, scene.showLabels !== false) &&
        !wire.layerHidden
      ) {
        this.drawWireLabel(wire.points, wire.label ?? "", wire.bitWidth, wire.value);
      }
      ctx.restore();
    }

    for (const junction of scene.junctions ?? []) {
      ctx.save();
      if (junction.layerHidden) ctx.globalAlpha = 0.18;
      else if (junction.layerDim) ctx.globalAlpha = 0.82;
      ctx.fillStyle = junction.selected
        ? colors.componentSel
        : signalColor(colors, junction.value, colors.wire);
      ctx.strokeStyle = junction.selected ? colors.componentSel : colors.wire;
      ctx.lineWidth = (junction.selected ? 1.6 : 1.15) / camera.zoom;
      ctx.beginPath();
      ctx.arc(junction.x, junction.y, (junction.selected ? 4 : 3.1) / camera.zoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (scene.preview?.kind === "wire") {
      ctx.save();
      if (scene.preview.valid === false) ctx.setLineDash([5 / camera.zoom, 4 / camera.zoom]);
      this.drawWire(
        scene.preview.points,
        scene.preview.valid === true
          ? colors.previewValid
          : scene.preview.valid === false
            ? colors.previewInvalid
            : colors.preview,
        2 / camera.zoom,
        false,
      );
      ctx.restore();
    }

    for (const c of visible.components) {
      try {
        this.drawComponent(c, scene, detail);
      } catch (err) {
        console.error("drawComponent failed", c?.typeId, c?.id, err);
      }
    }

    if (scene.preview?.kind === "component") {
      ctx.globalAlpha = 0.55;
      this.drawComponent(
        {
          id: "preview",
          typeId: scene.preview.typeId,
          x: scene.preview.x,
          y: scene.preview.y,
          width: scene.preview.width,
          height: scene.preview.height,
          label: scene.preview.label ?? scene.preview.typeId.replace(/^C-/, ""),
          pins: scene.preview.pins ?? [],
        },
        scene,
        detail,
      );
      ctx.globalAlpha = 1;
    }

    const selectedParts = scene.components.filter((part) => part.selected);
    const singleSignalSelection =
      selectedParts.length === 1 &&
      ["C-INPUT", "C-OUTPUT", "C-LED"].includes(selectedParts[0]!.typeId);
    if (scene.selectionBounds && !singleSignalSelection) {
      const b = scene.selectionBounds;
      ctx.save();
      const zoom = camera.zoom;
      const inset = 3 / zoom;
      ctx.strokeStyle = colors.componentSel;
      ctx.lineWidth = 1.5 / zoom;
      roundRect(ctx, b.x - inset, b.y - inset, b.w + inset * 2, b.h + inset * 2, 5 / zoom);
      ctx.stroke();
      // Circuit parts have fixed geometry. Do not draw inert resize handles.
      ctx.restore();
    }

    for (const handle of scene.wireHandles ?? []) {
      ctx.save();
      const size = 7 / camera.zoom;
      ctx.fillStyle = colors.bg;
      ctx.strokeStyle = colors.componentSel;
      ctx.lineWidth = 1.5 / camera.zoom;
      roundRect(ctx, handle.x - size / 2, handle.y - size / 2, size, size, 2 / camera.zoom);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (scene.marquee) {
      const m = scene.marquee;
      ctx.save();
      ctx.fillStyle = colors.marquee;
      ctx.strokeStyle = colors.componentStroke;
      ctx.lineWidth = 1;
      ctx.fillRect(m.x, m.y, m.w, m.h);
      ctx.strokeRect(m.x, m.y, m.w, m.h);
      ctx.restore();
    }

    for (const g of scene.guides ?? []) {
      ctx.save();
      ctx.strokeStyle = colors.guide;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      if (g.kind === "x" && g.value != null) {
        ctx.moveTo(g.value, camera.y - 1e4);
        ctx.lineTo(g.value, camera.y + 1e4);
      } else if (g.kind === "y" && g.value != null) {
        ctx.moveTo(camera.x - 1e4, g.value);
        ctx.lineTo(camera.x + 1e4, g.value);
      } else if (g.x1 != null && g.y1 != null && g.x2 != null && g.y2 != null) {
        ctx.moveTo(g.x1, g.y1);
        ctx.lineTo(g.x2, g.y2);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (scene.magnet) {
      ctx.save();
      ctx.strokeStyle = colors.pin1;
      ctx.lineWidth = 1.5 / camera.zoom;
      ctx.beginPath();
      ctx.arc(scene.magnet.x, scene.magnet.y, 7 / camera.zoom, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    const frame = this.framePerformance.record(performance.now() - frameStarted);
    this.canvas.dataset.renderFrameSamples = String(frame.samples);
    this.canvas.dataset.renderFrameMedianMs = frame.medianMs.toFixed(3);
    this.canvas.dataset.renderFrameP95Ms = frame.p95Ms.toFixed(3);
    this.canvas.dataset.renderFrameMaxMs = frame.maxMs.toFixed(3);
    this.canvas.dataset.renderFrameJankRate = frame.jankRate.toFixed(4);
    this.canvas.dataset.renderVisibleObjects = String(
      visible.components.length + visible.wires.length,
    );
  }

  private drawGrid(w: number, h: number, camera: Camera, grid: number): void {
    const plan = canvasGridPlan(grid, camera.zoom);
    if (!plan) return;
    if (plan.minor) this.drawGridLevel(w, h, camera, plan.minor, this.colors.grid, 0.8);
    this.drawGridLevel(w, h, camera, plan.major, this.colors.gridMajor, 1.15);
  }

  private drawGridLevel(
    w: number,
    h: number,
    camera: Camera,
    level: CanvasGridLevel,
    color: string,
    dotSize: number,
  ): void {
    const { ctx } = this;
    const firstWorldX = Math.floor(camera.x / level.worldStep) * level.worldStep;
    const firstWorldY = Math.floor(camera.y / level.worldStep) * level.worldStep;
    const firstScreenX = (firstWorldX - camera.x) * camera.zoom;
    const firstScreenY = (firstWorldY - camera.y) * camera.zoom;

    ctx.save();
    ctx.globalAlpha = level.opacity;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let y = firstScreenY; y <= h; y += level.screenStep) {
      for (let x = firstScreenX; x <= w; x += level.screenStep) {
        ctx.moveTo(x + dotSize / 2, y);
        ctx.arc(x, y, dotSize / 2, 0, Math.PI * 2);
      }
    }
    ctx.fill();
    ctx.restore();
  }

  private drawWire(
    points: Point[] | number[],
    color: string,
    width: number,
    animate: boolean,
    flowT?: number,
  ): void {
    const pts: Point[] =
      Array.isArray(points) && points.length > 0 && typeof (points as number[])[0] === "number"
        ? (() => {
            const flat = points as number[];
            const out: Point[] = [];
            for (let i = 0; i + 1 < flat.length; i += 2) out.push({ x: flat[i]!, y: flat[i + 1]! });
            return out;
          })()
        : (points as Point[]);
    if (pts.length < 2) return;
    const { ctx } = this;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    // orthogonal rounded elbows
    ctx.beginPath();
    ctx.moveTo(pts[0]!.x, pts[0]!.y);
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1]!;
      const cur = pts[i]!;
      const next = pts[i + 1];
      if (!next) {
        ctx.lineTo(cur.x, cur.y);
        break;
      }
      const dx1 = cur.x - prev.x;
      const dy1 = cur.y - prev.y;
      const dx2 = next.x - cur.x;
      const dy2 = next.y - cur.y;
      const len1 = Math.hypot(dx1, dy1);
      const len2 = Math.hypot(dx2, dy2);
      const r = Math.min(6 / this.graph.camera.zoom, len1 / 2, len2 / 2);
      if (r > 0.5 && len1 > 0 && len2 > 0) {
        const ux1 = dx1 / len1;
        const uy1 = dy1 / len1;
        const ux2 = dx2 / len2;
        const uy2 = dy2 / len2;
        ctx.lineTo(cur.x - ux1 * r, cur.y - uy1 * r);
        ctx.quadraticCurveTo(cur.x, cur.y, cur.x + ux2 * r, cur.y + uy2 * r);
      } else {
        ctx.lineTo(cur.x, cur.y);
      }
    }
    ctx.stroke();
    if (animate) this.drawWireFlowPulse(pts, color, width, flowT);
    ctx.restore();
  }

  private drawWireFlowPulse(
    points: readonly Point[],
    color: string,
    wireWidth: number,
    flowT?: number,
    gaps: readonly { x: number; y: number }[] = [],
  ): void {
    const segments = points.slice(1).map((point, index) => {
      const start = points[index]!;
      return { start, end: point, length: Math.hypot(point.x - start.x, point.y - start.y) };
    });
    const totalLength = segments.reduce((sum, segment) => sum + segment.length, 0);
    if (totalLength <= 0) return;

    const progress = flowT != null && flowT >= 0 ? flowT % 1 : this.flowPhase / 24;
    let remaining = totalLength * progress;
    const segment =
      segments.find((candidate) => {
        if (remaining <= candidate.length) return true;
        remaining -= candidate.length;
        return false;
      }) ?? segments[segments.length - 1]!;
    if (segment.length <= 0) return;

    const zoom = this.graph.camera.zoom;
    const ratio = Math.min(1, remaining / segment.length);
    const x = segment.start.x + (segment.end.x - segment.start.x) * ratio;
    const y = segment.start.y + (segment.end.y - segment.start.y) * ratio;
    if (gaps.some((gap) => Math.hypot(gap.x - x, gap.y - y) < 8.5 / zoom)) return;
    const tangentX = (segment.end.x - segment.start.x) / segment.length;
    const tangentY = (segment.end.y - segment.start.y) / segment.length;
    const halfLength = 4 / zoom;
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.strokeStyle = color;
    ctx.lineWidth = wireWidth + 1.6 / zoom;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - tangentX * halfLength, y - tangentY * halfLength);
    ctx.lineTo(x + tangentX * halfLength, y + tangentY * halfLength);
    ctx.stroke();
    ctx.restore();
  }

  private drawComponent(
    c: RenderComponent,
    scene: Scene,
    detail = renderDetailForZoom(this.graph.camera.zoom),
  ): void {
    const { ctx, colors } = this;
    ctx.save();
    if (c.ghost) ctx.globalAlpha = 0.45;
    else if (c.layerHidden) ctx.globalAlpha = 0.22;
    else if (c.layerDim && !c.selected && !c.hovered) ctx.globalAlpha = 0.86;

    // Structural contract guide: reveal it only while explicitly selected.
    if (c.typeId === "C-CONTRACT") {
      if (!c.selected) {
        ctx.restore();
        return;
      }
      ctx.strokeStyle = colors.componentSel;
      ctx.lineWidth = 1.5 / this.graph.camera.zoom;
      ctx.fillStyle = colors.group;
      ctx.setLineDash([6 / this.graph.camera.zoom, 4 / this.graph.camera.zoom]);
      roundRect(ctx, c.x, c.y, c.width, c.height, 12);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = colors.text;
      ctx.font = "600 10px ui-sans-serif, system-ui, sans-serif";
      ctx.textBaseline = "top";
      const title = (c.label || "Contract").slice(0, 48);
      ctx.fillText(title, c.x + 12, c.y + 10);
      ctx.restore();
      return;
    }

    const stroke = colors.bodyStroke;

    const signalCard = ["C-INPUT", "C-OUTPUT", "C-LED"].includes(c.typeId);
    if (!signalCard && (c.selected || c.hovered) && !(c.selected && scene.selectionBounds)) {
      this.drawComponentInteraction(c);
    }

    const type = c.typeId;
    const upright =
      signalCard || ["C-NOT", "C-AND", "C-OR", "C-XOR", "C-XNOR", "C-NAND", "C-NOR"].includes(type);
    const worldComponent = c;
    ctx.save();
    if (c.rotation && !upright) {
      const quarterTurn = c.rotation === 90 || c.rotation === 270;
      const width = quarterTurn ? c.height : c.width;
      const height = quarterTurn ? c.width : c.height;
      const centerX = c.x + c.width / 2;
      const centerY = c.y + c.height / 2;
      const angle = (c.rotation * Math.PI) / 180;
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      ctx.translate(centerX, centerY);
      ctx.rotate(angle);
      ctx.translate(-width / 2, -height / 2);
      c = {
        ...c,
        x: 0,
        y: 0,
        width,
        height,
        // Internal CODE labels share the body's local coordinate system.
        // Keep the original world pins for connector drawing after restore.
        pins: (c.pins ?? []).map((pin) => ({
          ...pin,
          x: cosine * (pin.x - centerX) + sine * (pin.y - centerY) + width / 2,
          y: -sine * (pin.x - centerX) + cosine * (pin.y - centerY) + height / 2,
        })),
      };
    }
    if (detail === "overview") this.drawOverview(c, stroke);
    else if (type === "C-INPUT") this.drawInput(c, stroke);
    else if (type === "C-OUTPUT") this.drawOutput(c, stroke);
    else if (type === "C-LED") this.drawLed(c, stroke);
    else if (type === "C-VIA") this.drawVia(c, stroke);
    else if (type === "C-PROBE") this.drawProbe(c, stroke);
    else if (type === "C-BITBAR") this.drawBitBar(c, stroke);
    else if (type === "C-SCOPE") this.drawScope(c, stroke);
    else if (type === "C-ASSERT") this.drawAssert(c, stroke);
    else if (type === "C-LABEL") this.drawLabelPlate(c, stroke);
    else if (type === "C-CLOCK") this.drawClock(c, stroke);
    else if (["C-NOT", "C-AND", "C-OR", "C-XOR", "C-XNOR", "C-NAND", "C-NOR"].includes(type))
      this.drawLogicModule(c);
    else if (type === "C-REGISTER") this.drawRegister(c, stroke);
    else if (type === "C-DFF") this.drawFlipFlop(c, stroke, "D", 0.7);
    else if (type === "C-TFF") this.drawFlipFlop(c, stroke, "T", 0.7);
    else if (type === "C-JKFF") this.drawFlipFlop(c, stroke, "JK", 0.75);
    else if (type === "C-LATCH") this.drawLatch(c, stroke);
    else if (type === "C-HEXDIG") this.drawHex(c, stroke);
    else if (type === "C-SEVEN_SEG") this.drawSevenSeg(c, stroke);
    else if (type === "C-CODE") this.drawCodeBlock(c, stroke);
    else this.drawGeneric(c, stroke);

    ctx.restore();
    c = worldComponent;
    // Pins already arrive in world coordinates, including rotation. Never
    // rotate them a second time with the body drawing transform.
    const pins = c.pins ?? [];
    for (const p of pins) {
      const suppressInversionPin = false;
      this.drawPin(
        p,
        !!scene.highlightPorts,
        renderPinNamesAt(detail, scene.showPinNames !== false),
        detail === "detail" && !!scene.showValues,
        suppressInversionPin,
      );
    }

    // fail highlight ring
    if (scene.failHighlightIds?.includes(c.id)) {
      ctx.save();
      ctx.strokeStyle = "rgba(248,113,113,0.85)";
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 3]);
      roundRect(ctx, c.x - 4, c.y - 4, c.width + 8, c.height + 8, 8);
      ctx.stroke();
      ctx.restore();
    }

    // locked badge
    if (c.locked) {
      ctx.fillStyle = colors.textMuted;
      ctx.font = "900 9px IBM Plex Sans, system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText("🔒", c.x + c.width - 2, c.y + 2);
    }

    ctx.restore();
  }

  private drawOverview(c: RenderComponent, stroke: string): void {
    const { ctx, colors } = this;
    this.bodyStyle(stroke, c.typeId);
    roundRect(ctx, c.x, c.y, c.width, c.height, Math.min(8, c.height / 4));
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.textMuted;
    ctx.beginPath();
    ctx.arc(
      c.x + c.width / 2,
      c.y + c.height / 2,
      Math.max(2.5, Math.min(c.width, c.height) * 0.11),
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  private drawPin(
    p: RenderPin,
    highlight: boolean,
    showName: boolean,
    showValues = false,
    suppressBody = false,
  ): void {
    const { ctx, colors } = this;
    const zoom = this.graph.camera.zoom;
    const r = portRadiusWorldPx(zoom, p.magnet ? 4.5 : highlight ? 3.6 : 3.1);
    const hasSignal = p.value != null && p.value !== "";
    if (!suppressBody || highlight || p.magnet) {
      ctx.beginPath();
      ctx.fillStyle = hasSignal ? portColor(colors, p.value) : colors.bodyFill;
      ctx.strokeStyle = hasSignal ? colors.bg : colors.pin;
      ctx.lineWidth = 1.15 / zoom;
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (p.magnet || highlight) {
      ctx.beginPath();
      ctx.strokeStyle = colors.componentHover;
      ctx.lineWidth = 1 / zoom;
      ctx.arc(p.x, p.y, r + 2 / zoom, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (showValues && p.value != null && p.value !== "") {
      const v = String(p.value);
      ctx.font = `750 ${labelFontWorldPx(zoom, 9)}px IBM Plex Mono, ui-monospace, monospace`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      // chip behind value
      const tx = p.dir === "out" ? p.x + 11 : p.x - 11;
      const ty = p.y + (showName && p.name ? 10 : 0);
      ctx.fillStyle = colors.valueChip;
      const tw = Math.max(10, v.length * 6);
      roundRect(ctx, tx - tw / 2, ty - 6, tw, 12, 3);
      ctx.fill();
      ctx.fillStyle = portColor(colors, p.value);
      ctx.fillText(v, tx, ty + 0.5);
    } else if (showName && p.name) {
      ctx.fillStyle = colors.textMuted;
      ctx.font = `600 ${labelFontWorldPx(zoom, 9)}px IBM Plex Mono, ui-monospace, monospace`;
      ctx.textBaseline = "middle";
      if (p.dir === "out") {
        ctx.textAlign = "left";
        ctx.fillText(p.name, p.x + 6, p.y - 8);
      } else {
        ctx.textAlign = "right";
        ctx.fillText(p.name, p.x - 6, p.y - 8);
      }
    }
  }

  private bodyStyle(stroke: string, typeId?: string) {
    const { ctx } = this;
    ctx.fillStyle = this.componentFill(typeId);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.2 / this.graph.camera.zoom;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
  }

  private componentFill(typeId?: string): string {
    return componentFillColor(this.colors, typeId);
  }

  private drawComponentInteraction(c: RenderComponent): void {
    const { ctx, colors } = this;
    const zoom = this.graph.camera.zoom;
    const selected = c.selected === true;
    const inset = (selected ? 3 : 2) / zoom;
    ctx.save();
    ctx.strokeStyle = selected ? colors.componentSel : colors.componentHover;
    ctx.globalAlpha *= selected ? 1 : 0.7;
    ctx.lineWidth = (selected ? 1.5 : 1) / zoom;
    roundRect(ctx, c.x - inset, c.y - inset, c.width + inset * 2, c.height + inset * 2, 6 / zoom);
    ctx.stroke();
    ctx.restore();
  }

  /** Negation bubble drawn on a complementary gate's output pin (NAND/NOR/XNOR). */
  private outputBubble(cx: number, cy: number, stroke: string) {
    const { ctx, colors } = this;
    const zoom = this.graph.camera.zoom;
    ctx.beginPath();
    ctx.arc(cx, cy, 3.4 / zoom, 0, Math.PI * 2);
    ctx.fillStyle = colors.bg;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.2 / this.graph.camera.zoom;
    ctx.stroke();
  }

  private drawIntegratedInversionPort(c: RenderComponent, stroke: string): void {
    this.outputBubble(c.x + c.width - 3 / this.graph.camera.zoom, c.y + c.height / 2, stroke);
  }

  private labelOn(c: RenderComponent, x: number, y: number, color?: string) {
    const { ctx, colors } = this;
    const label = c.label || c.typeId.replace(/^C-/, "");
    ctx.fillStyle = color ?? colors.text;
    ctx.font = `600 ${labelFontWorldPx(this.graph.camera.zoom)}px IBM Plex Sans, Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      fitCanvasText(
        label,
        Math.max(
          label.length <= 4 ? ctx.measureText(label).width : 0,
          c.width - 10 / this.graph.camera.zoom,
        ),
        (text) => ctx.measureText(text).width,
      ),
      x,
      y,
    );
  }

  private drawInput(c: RenderComponent, stroke: string) {
    this.drawSignalCard(c, stroke, "input");
  }

  private drawOutput(c: RenderComponent, stroke: string) {
    this.drawSignalCard(c, stroke, "output");
  }

  private drawLed(c: RenderComponent, stroke: string) {
    this.drawSignalCard(c, stroke, "lamp");
  }

  /** Source, sink, and lamp share one quiet card grammar; signal state supplies the color. */
  private drawSignalCard(c: RenderComponent, stroke: string, kind: "input" | "output" | "lamp") {
    const { ctx, colors } = this;
    const on = c.value === "1";
    const zoom = this.graph.camera.zoom;
    const label = c.label || (kind === "input" ? "IN" : kind === "lamp" ? "OUT" : "OUT");
    const value = c.value ?? (kind === "input" ? "0" : "–");

    roundRect(ctx, c.x, c.y, c.width, c.height, 4 / zoom);
    ctx.fillStyle = on ? colors.ioActiveFill : colors.ioFill;
    ctx.strokeStyle = c.selected
      ? colors.componentSel
      : c.hovered
        ? colors.componentHover
        : on
          ? colors.wire1
          : stroke;
    ctx.lineWidth = (c.selected ? 1.5 : 1) / zoom;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = on ? colors.wire1 : colors.textMuted;
    ctx.font = `500 ${labelFontWorldPx(zoom, 7)}px IBM Plex Sans, Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(
      fitCanvasText(
        label,
        Math.max(label.length <= 8 ? ctx.measureText(label).width : 0, c.width - 10 / zoom),
        (text) => ctx.measureText(text).width,
      ),
      c.x + c.width / 2,
      c.y - 7 / zoom,
    );

    ctx.fillStyle =
      c.value === "X" || c.value === "Z"
        ? signalColor(colors, c.value)
        : on
          ? colors.wire1
          : colors.text;
    ctx.font = `500 ${labelFontWorldPx(zoom, 13)}px IBM Plex Mono, ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      fitCanvasText(value, Math.max(0, c.width - 8 / zoom), (text) => ctx.measureText(text).width),
      c.x + c.width / 2,
      c.y + c.height / 2,
    );
  }

  private drawWireLabel(
    points: Point[],
    label: string,
    bitWidth?: number,
    value?: LogicValue,
  ): void {
    const { ctx, colors } = this;
    if (points.length < 2) return;
    const mid = wireLabelSegment(points);
    const zoom = this.graph.camera.zoom;
    const bits = typeof value === "string" ? packedWireValueLabel(value) : "";
    const text =
      bitWidth && bitWidth > 1
        ? [label ? `${label}[${bitWidth}]` : `${bitWidth}b`, bits].filter(Boolean).join(" · ")
        : label;
    ctx.save();
    const fontSize = labelFontWorldPx(zoom, 10);
    ctx.font = `600 ${fontSize}px IBM Plex Mono, ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = colors.valueChip;
    const maxWidth = Math.min(
      180 / zoom,
      mid.width > 0 ? Math.max(0, mid.width - 16 / zoom) : 120 / zoom,
    );
    const fitted = fitCanvasText(text, maxWidth, (value) => ctx.measureText(value).width);
    if (!fitted) {
      ctx.restore();
      return;
    }
    const tw = ctx.measureText(fitted).width + 8 / zoom;
    const height = fontSize + 6 / zoom;
    roundRect(ctx, mid.x - tw / 2, mid.y - height - 3 / zoom, tw, height, 3 / zoom);
    ctx.fill();
    ctx.fillStyle = colors.textMuted;
    ctx.fillText(fitted, mid.x, mid.y - 6 / zoom);
    ctx.restore();
  }

  private drawVia(c: RenderComponent, stroke: string): void {
    const { ctx, colors } = this;
    const cx = c.x + c.width / 2;
    const cy = c.y + c.height / 2;
    const r = Math.min(c.width, c.height) * 0.38;
    ctx.beginPath();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle = this.componentFill(c.typeId);
    ctx.strokeStyle = colors.wire1;
    ctx.lineWidth = 1.4;
    ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = colors.textMuted;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r - 3);
    ctx.lineTo(cx, cy + r + 3);
    ctx.stroke();
    if (c.label) {
      ctx.fillStyle = colors.textMuted;
      ctx.font = "650 8px IBM Plex Sans, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(c.label, cx, c.y - 2);
    }
  }

  private drawProbe(c: RenderComponent, stroke: string): void {
    const { ctx, colors } = this;
    const cx = c.x + c.width * 0.58;
    const cy = c.y + c.height / 2;
    ctx.beginPath();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.moveTo(c.x, cy);
    ctx.lineTo(cx - 10, cy);
    ctx.stroke();
    const v = c.value ?? "X";
    const on = v === "1";
    ctx.beginPath();
    ctx.fillStyle = on ? "rgba(61,214,140,0.2)" : colors.bodyFill;
    ctx.strokeStyle = on ? colors.wire1 : stroke;
    ctx.lineWidth = 1.7;
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = on ? colors.wire1 : v === "0" ? colors.textMuted : colors.text;
    ctx.font = "750 11px IBM Plex Mono, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(v), cx, cy + 0.5);
    if (c.label) {
      ctx.fillStyle = colors.textMuted;
      ctx.font = "650 9px IBM Plex Sans, system-ui, sans-serif";
      ctx.fillText(c.label, cx, c.y - 2);
    }
  }

  private drawBitBar(c: RenderComponent, stroke: string): void {
    const { ctx, colors } = this;
    this.bodyStyle(stroke, c.typeId);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.fill();
    ctx.stroke();
    const bits = (c.bits ?? "0000").padEnd(4, "0").slice(0, 4);
    const n = bits.length;
    const pad = 10;
    const gap = (c.width - pad * 2) / n;
    for (let i = 0; i < n; i++) {
      const b = bits[i]!;
      const bx = c.x + pad + gap * i + gap / 2;
      const by = c.y + c.height / 2;
      ctx.beginPath();
      ctx.fillStyle = b === "1" ? colors.ledOn : b === "0" ? colors.ledOff : "rgba(250,204,21,0.5)";
      ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  private drawScope(c: RenderComponent, stroke: string): void {
    const { ctx, colors } = this;
    this.bodyStyle(stroke, c.typeId);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.fill();
    ctx.stroke();
    const samples = c.scope ?? [];
    const x0 = c.x + 6;
    const y0 = c.y + 6;
    const w = c.width - 12;
    const h = c.height - 12;
    ctx.strokeStyle = "rgba(100,116,139,0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x0, y0, w, h);
    if (samples.length >= 2) {
      ctx.beginPath();
      ctx.strokeStyle = colors.wire1;
      ctx.lineWidth = 1.5;
      samples.forEach((s, i) => {
        const x = x0 + (i / Math.max(1, samples.length - 1)) * w;
        const y = y0 + h - (s > 0.5 ? h * 0.78 : h * 0.22);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    } else {
      const on = c.value === "1";
      ctx.beginPath();
      ctx.strokeStyle = on ? colors.wire1 : colors.textMuted;
      ctx.lineWidth = 1.6;
      const y = y0 + (on ? h * 0.22 : h * 0.78);
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + w, y);
      ctx.stroke();
    }
  }

  private drawAssert(c: RenderComponent, _stroke: string): void {
    const { ctx, colors } = this;
    const ok = c.assertOk === true || c.value === "1";
    roundRect(ctx, c.x, c.y, c.width, c.height, 8);
    ctx.fillStyle = ok ? "rgba(52,211,153,0.18)" : "rgba(248,113,113,0.16)";
    ctx.strokeStyle = ok ? colors.wire1 : "rgba(248,113,113,0.9)";
    ctx.lineWidth = 1.8;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ok ? colors.wire1 : "#fca5a5";
    ctx.font = "750 11px IBM Plex Sans, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // MIT verification lamp: expect-high (A==1) — FAIL shows mismatch, not a broken part.
    ctx.fillText(ok ? "OK=1" : "≠1", c.x + c.width / 2, c.y + c.height / 2);
    const tag = c.label || "expect 1";
    ctx.fillStyle = colors.textMuted;
    ctx.font = "650 9px IBM Plex Sans, system-ui, sans-serif";
    ctx.fillText(tag, c.x + c.width / 2, c.y - 6);
  }

  private drawLabelPlate(c: RenderComponent, stroke: string): void {
    const { ctx, colors } = this;
    roundRect(ctx, c.x, c.y, c.width, c.height, 8);
    ctx.fillStyle = "rgba(15,23,42,0.92)";
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();
    const name = c.label || "net";
    ctx.fillStyle = colors.textMuted;
    ctx.font = "650 9px IBM Plex Sans, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(name, c.x + c.width / 2, c.y + 10);
    const v = c.value ?? "·";
    ctx.fillStyle = v === "1" ? colors.wire1 : v === "0" ? colors.text : "#fbbf24";
    ctx.font = "750 13px IBM Plex Mono, monospace";
    ctx.fillText(String(v), c.x + c.width / 2, c.y + c.height - 11);
  }

  private drawClock(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke, c.typeId);
    roundRect(ctx, c.x, c.y, c.width, c.height, 8);
    ctx.fill();
    ctx.stroke();
    // pulse glyph
    const x0 = c.x + 7;
    const x1 = c.x + c.width - 7;
    const mid = c.y + c.height / 2;
    const hi = mid - 7;
    const lo = mid + 7;
    ctx.beginPath();
    ctx.strokeStyle = c.value === "1" ? colors.wire1 : colors.bodyStroke;
    ctx.lineWidth = 1.7;
    ctx.moveTo(x0, lo);
    ctx.lineTo(x0 + 5, lo);
    ctx.lineTo(x0 + 5, hi);
    ctx.lineTo(x0 + 14, hi);
    ctx.lineTo(x0 + 14, lo);
    ctx.lineTo(x1, lo);
    ctx.stroke();
    if (c.label)
      this.labelOn({ ...c, label: c.label }, c.x + c.width / 2, c.y - 8, colors.textMuted);
  }

  /** One readable module grammar; the operation is the symbol. Pin positions
   * and hit targets remain unchanged, so existing documents stay compatible. */
  private drawLogicModule(c: RenderComponent): void {
    const { ctx, colors } = this;
    const zoom = this.graph.camera.zoom;
    roundRect(ctx, c.x, c.y, c.width, c.height, 4 / zoom);
    ctx.fillStyle = colors.logicFill;
    ctx.strokeStyle = colors.bodyStroke;
    ctx.lineWidth = 1 / zoom;
    ctx.fill();
    ctx.stroke();
    const glyphSize = Math.min(22 / zoom, c.width * 0.5, c.height * 0.48);
    ctx.strokeStyle = colors.textMuted;
    drawLogicGlyph(
      ctx,
      c.typeId,
      c.x + (c.width - glyphSize) / 2,
      c.y + c.height * 0.16,
      glyphSize,
    );
    ctx.fillStyle = colors.text;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `500 ${Math.min(12, (c.width * zoom) / 4.2) / zoom}px IBM Plex Sans, Inter, system-ui, sans-serif`;
    ctx.fillText(c.typeId.slice(2), c.x + c.width / 2, c.y + c.height * 0.74);
    if (c.label && c.label.toUpperCase() !== c.typeId.slice(2)) this.gateLabel(c);
  }

  /** Names belong above a symbol, never squeezed inside its geometry. */
  private gateLabel(c: RenderComponent): void {
    const { ctx, colors } = this;
    const zoom = this.graph.camera.zoom;
    ctx.fillStyle = colors.textMuted;
    ctx.font = `500 ${labelFontWorldPx(zoom, 8)}px IBM Plex Sans, Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(
      fitCanvasText(
        c.label || c.typeId.replace(/^C-/, ""),
        c.width,
        (text) => ctx.measureText(text).width,
      ),
      c.x + c.width / 2,
      c.y - 7 / zoom,
    );
  }

  private drawRegister(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke, c.typeId);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.fill();
    ctx.stroke();
    // clock edge mark
    ctx.beginPath();
    ctx.moveTo(c.x, c.y + c.height * 0.62);
    ctx.lineTo(c.x + 7, c.y + c.height * 0.72);
    ctx.lineTo(c.x, c.y + c.height * 0.82);
    ctx.strokeStyle = colors.bodyStroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    this.labelOn({ ...c, label: c.label || "REG" }, c.x + c.width / 2, c.y + c.height / 2 - 2);
    if (c.value === "0" || c.value === "1") {
      ctx.fillStyle = c.value === "1" ? colors.wire1 : colors.textMuted;
      ctx.font = "700 10px IBM Plex Mono, monospace";
      ctx.fillText(String(c.value), c.x + c.width / 2, c.y + c.height / 2 + 10);
    }
  }

  private drawFlipFlop(
    c: RenderComponent,
    stroke: string,
    kind: "D" | "T" | "JK",
    clkFrac: number,
  ) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke, c.typeId);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.fill();
    ctx.stroke();
    // edge-trigger wedge on the CLK input (level-sensitive parts draw none)
    const wedgeY = c.y + c.height * clkFrac;
    const half = c.height * 0.1;
    ctx.beginPath();
    ctx.moveTo(c.x, wedgeY - half);
    ctx.lineTo(c.x + 7, wedgeY);
    ctx.lineTo(c.x, wedgeY + half);
    ctx.strokeStyle = colors.bodyStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    this.labelOn({ ...c, label: c.label || kind }, c.x + c.width / 2, c.y + c.height / 2);
  }

  private drawLatch(c: RenderComponent, stroke: string) {
    const { ctx } = this;
    this.bodyStyle(stroke, c.typeId);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.setLineDash([5, 3]); // dashed body: level-sensitive, transparent when EN=1
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    this.labelOn({ ...c, label: c.label || "D" }, c.x + c.width / 2, c.y + c.height / 2);
  }

  private drawHex(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke, c.typeId);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.wire1;
    ctx.font = "750 14px IBM Plex Mono, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(c.hexDigit ?? "0", c.x + c.width / 2, c.y + c.height / 2);
  }

  private drawSevenSeg(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke, c.typeId);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.fill();
    ctx.stroke();
    const segs = (c.segments ?? "0000000").padEnd(7, "0").slice(0, 7);
    const on = (i: number) => segs[i] === "1";
    const x = c.x + 8;
    const y = c.y + 6;
    const w = c.width - 16;
    const h = c.height - 12;
    const t = 3;
    const drawSeg = (x1: number, y1: number, x2: number, y2: number, active: boolean) => {
      ctx.strokeStyle = active ? colors.ledOn : "rgba(100,110,130,0.25)";
      ctx.lineWidth = t;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };
    // a b c d e f g
    drawSeg(x + 3, y, x + w - 3, y, on(0));
    drawSeg(x + w, y + 3, x + w, y + h / 2 - 2, on(1));
    drawSeg(x + w, y + h / 2 + 2, x + w, y + h - 3, on(2));
    drawSeg(x + 3, y + h, x + w - 3, y + h, on(3));
    drawSeg(x, y + h / 2 + 2, x, y + h - 3, on(4));
    drawSeg(x, y + 3, x, y + h / 2 - 2, on(5));
    drawSeg(x + 3, y + h / 2, x + w - 3, y + h / 2, on(6));
  }

  private drawCodeBlock(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke, c.typeId);
    roundRect(ctx, c.x, c.y, c.width, c.height, 10);
    // soft code wash
    const g = ctx.createLinearGradient(c.x, c.y, c.x + c.width, c.y + c.height);
    g.addColorStop(0, "rgba(108, 140, 255, 0.14)");
    g.addColorStop(1, colors.bodyFill);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = c.selected ? 2.3 : 1.7;
    ctx.stroke();
    // title
    ctx.fillStyle = colors.text;
    ctx.font = "700 11px IBM Plex Sans, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const title = (c.label || "code").slice(0, 18);
    ctx.fillText(title, c.x + c.width / 2, c.y + 14);
    // faux code lines
    ctx.strokeStyle = colors.textMuted;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      const y = c.y + 28 + i * 8;
      ctx.beginPath();
      ctx.moveTo(c.x + 14, y);
      ctx.lineTo(c.x + c.width - 14 - (i === 2 ? 24 : 0), y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // braces
    ctx.fillStyle = colors.componentHover;
    ctx.font = "700 12px IBM Plex Mono, monospace";
    ctx.textAlign = "left";
    ctx.fillText("{ }", c.x + 10, c.y + c.height - 12);
    // pin names inside body (CODE blocks grow with ports)
    if (c.pins && c.pins.length) {
      ctx.font = "600 9px IBM Plex Mono, monospace";
      ctx.fillStyle = colors.textMuted;
      for (const p of c.pins) {
        const isIn = p.dir === "in";
        ctx.textAlign = isIn ? "left" : "right";
        ctx.fillText(
          (p.name || p.id || "?").slice(0, 6),
          isIn ? c.x + 8 : c.x + c.width - 8,
          p.y + 3,
        );
      }
    }
  }

  private drawGeneric(c: RenderComponent, stroke: string) {
    const { ctx } = this;
    this.bodyStyle(stroke, c.typeId);
    roundRect(ctx, c.x, c.y, c.width, c.height, 8);
    ctx.fillStyle = this.componentFill(c.typeId);
    ctx.fill();
    ctx.stroke();
    this.labelOn(c, c.x + c.width / 2, c.y + c.height / 2);
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
